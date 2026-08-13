import * as consumerService from '../services/consumerService.js';

export const getConsumerDashboard = async (req, res, next) => {
  try {
    const stats = await consumerService.getConsumerDashboard(req.user.id);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getConsumerShipments = async (req, res, next) => {
  try {
    const result = await consumerService.getConsumerShipments(req.user.id, req.query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getConsumerShipmentTrack = async (req, res, next) => {
  try {
    const result = await consumerService.getConsumerShipmentTrack(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicTracking = async (req, res, next) => {
  try {
    const trackingData = await consumerService.getPublicTracking(req.params.trackingNumber);
    res.status(200).json({
      success: true,
      data: trackingData,
    });
  } catch (error) {
    next(error);
  }
};
