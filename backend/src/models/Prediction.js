import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
      index: true,
    },
    predictedDelayMinutes: {
      type: Number,
      default: 0,
    },
    predictedETA: {
      type: Date,
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    reasons: [
      {
        type: String,
      },
    ],
    confidence: {
      type: Number,
      default: 0.85,
    },
    model: {
      type: String,
      default: 'gemini',
    },
  },
  {
    timestamps: true,
  }
);

export const Prediction = mongoose.model('Prediction', predictionSchema);
