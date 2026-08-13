import { Shipment } from '../models/Shipment.js';
import { Prediction } from '../models/Prediction.js';
import { config } from '../config/env.js';
import { emitDelayPredicted } from './socketService.js';
import { createNotification } from './notificationService.js';

// Helper function to invoke Gemini API with structured JSON response mode
const callGeminiApi = async (promptText) => {
  if (!config.geminiApiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${config.geminiApiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      console.warn(`Gemini API returned HTTP ${response.status}`);
      return null;
    }

    const data = await response.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) return null;

    const parsed = JSON.parse(candidateText);
    return parsed;
  } catch (err) {
    console.error('Gemini API call failed, falling back to rule engine:', err.message);
    return null;
  }
};

export const predictShipmentDelay = async (shipmentId, contextData = {}) => {
  const shipment = await Shipment.findById(shipmentId);
  if (!shipment) return null;

  const {
    remainingDistanceKm = 100,
    currentSpeedKmph = 35,
    normalSpeedKmph = 55,
    trafficLevel = 'high',
    checkpointDelayMinutes = 15,
  } = contextData;

  let riskLevel = 'low';
  let predictedDelayMinutes = 0;
  let reasons = [];
  let confidence = 0.9;
  let modelUsed = 'gemini-fallback';

  // Construct structured prompt for Gemini AI
  const prompt = `You are the AI delay prediction engine for IntelRoute real-time logistics platform.
Analyze the following live shipment telemetry and predict potential delivery delays:
- Tracking Number: ${shipment.trackingNumber}
- Origin: ${shipment.origin.city}
- Destination: ${shipment.destination.city}
- Remaining Route Distance: ${remainingDistanceKm} km
- Current Driver Speed: ${currentSpeedKmph} km/h (Normal target speed: ${normalSpeedKmph} km/h)
- Traffic Congestion: ${trafficLevel}
- Accumulated Checkpoint Processing Delay: ${checkpointDelayMinutes} minutes

Return ONLY a valid JSON object matching this schema:
{
  "riskLevel": "low" | "medium" | "high",
  "predictedDelayMinutes": number,
  "reasons": ["string reason 1", "string reason 2"],
  "confidence": number
}`;

  // Attempt Gemini API invocation
  const aiResult = await callGeminiApi(prompt);

  if (aiResult && aiResult.riskLevel && typeof aiResult.predictedDelayMinutes === 'number') {
    riskLevel = ['low', 'medium', 'high'].includes(aiResult.riskLevel) ? aiResult.riskLevel : 'low';
    predictedDelayMinutes = Math.max(0, Math.round(aiResult.predictedDelayMinutes));
    reasons = Array.isArray(aiResult.reasons) ? aiResult.reasons : [];
    confidence = aiResult.confidence || 0.92;
    modelUsed = 'gemini-1.5-flash';
  } else {
    // Math-Based Rule Engine Fallback
    const speedDeficit = normalSpeedKmph - currentSpeedKmph;

    if (speedDeficit > 15 || trafficLevel === 'high') {
      predictedDelayMinutes += Math.round((speedDeficit / normalSpeedKmph) * 45);
      reasons.push(
        `Vehicle speed (${currentSpeedKmph} km/h) is below normal route speed (${normalSpeedKmph} km/h) across remaining ${remainingDistanceKm} km`
      );
    }

    if (trafficLevel === 'high') {
      predictedDelayMinutes += 15;
      reasons.push('Heavy traffic congestion detected along route segment');
    }

    if (checkpointDelayMinutes > 10) {
      predictedDelayMinutes += checkpointDelayMinutes;
      reasons.push(`Accumulated checkpoint processing delay (+${checkpointDelayMinutes} mins)`);
    }

    if (predictedDelayMinutes >= 30) {
      riskLevel = 'high';
    } else if (predictedDelayMinutes >= 15) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
      if (reasons.length === 0) {
        reasons.push('Shipment is moving on schedule with smooth traffic flow');
      }
    }
  }

  const baseEta = shipment.estimatedDeliveryTime
    ? new Date(shipment.estimatedDeliveryTime)
    : new Date();
  const adjustedETA = new Date(baseEta.getTime() + predictedDelayMinutes * 60 * 1000);

  // Store AI prediction audit log
  const prediction = await Prediction.create({
    shipmentId: shipment._id,
    predictedDelayMinutes,
    predictedETA: adjustedETA,
    riskLevel,
    reasons,
    confidence,
    model: modelUsed,
  });

  // Update Shipment document
  shipment.delayRisk = riskLevel;
  shipment.predictedDelayMinutes = predictedDelayMinutes;
  await shipment.save();

  // Broadcast AI prediction via Socket.IO
  emitDelayPredicted(shipment._id, {
    shipmentId: shipment._id,
    riskLevel,
    predictedDelayMinutes,
    adjustedETA,
    reasons,
    modelUsed,
  });

  // Notify Supplier and Consumer if delay risk is Medium or High
  if (riskLevel === 'medium' || riskLevel === 'high') {
    const title = `Delay Warning: Shipment ${shipment.trackingNumber}`;
    const message = `Delay risk is ${riskLevel.toUpperCase()} (+${predictedDelayMinutes} min). Reason: ${reasons.join('; ')}`;

    if (shipment.supplierId) {
      await createNotification({
        userId: shipment.supplierId,
        type: 'delay_warning',
        title,
        message,
        shipmentId: shipment._id,
      });
    }

    if (shipment.consumerId) {
      await createNotification({
        userId: shipment.consumerId,
        type: 'delay_warning',
        title,
        message,
        shipmentId: shipment._id,
      });
    }
  }

  return prediction;
};
