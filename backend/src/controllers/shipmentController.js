import * as shipmentService from '../services/shipmentService.js';
import { predictShipmentDelay } from '../services/geminiService.js';

export const createShipment = async (req, res, next) => {
  try {
    const shipment = await shipmentService.createShipment(req.user.id, req.body);
    res.status(201).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierShipments = async (req, res, next) => {
  try {
    const result = await shipmentService.getSupplierShipments(req.user.id, req.query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getShipmentById = async (req, res, next) => {
  try {
    const shipment = await shipmentService.getShipmentById(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const updateShipment = async (req, res, next) => {
  try {
    const shipment = await shipmentService.updateShipment(req.params.id, req.user.id, req.body);
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelShipment = async (req, res, next) => {
  try {
    await shipmentService.cancelShipment(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Shipment cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierDashboardStats = async (req, res, next) => {
  try {
    const stats = await shipmentService.getSupplierStats(req.user.id);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const triggerDelayPrediction = async (req, res, next) => {
  try {
    const prediction = await predictShipmentDelay(req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};
