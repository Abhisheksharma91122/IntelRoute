import * as driverService from '../services/driverService.js';

export const getDriverProfile = async (req, res, next) => {
  try {
    const profile = await driverService.getOrCreateDriverProfile(req.user.id);
    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDriverProfile = async (req, res, next) => {
  try {
    const profile = await driverService.updateDriverProfile(req.user.id, req.body);
    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAvailability = async (req, res, next) => {
  try {
    const { status } = req.body;
    const profile = await driverService.updateAvailability(req.user.id, status);
    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const getAvailableDrivers = async (req, res, next) => {
  try {
    const drivers = await driverService.getAvailableDrivers();
    res.status(200).json({
      success: true,
      data: drivers,
    });
  } catch (error) {
    next(error);
  }
};

export const assignDriver = async (req, res, next) => {
  try {
    const { driverId } = req.body;
    const shipment = await driverService.assignDriverToShipment(
      req.params.id,
      driverId,
      req.user.id
    );
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const autoMatchDriver = async (req, res, next) => {
  try {
    const result = await driverService.autoMatchDriver(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDriverDashboard = async (req, res, next) => {
  try {
    const stats = await driverService.getDriverDashboardStats(req.user.id);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getDriverRequests = async (req, res, next) => {
  try {
    const requests = await driverService.getDriverRequests(req.user.id);
    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

export const acceptShipment = async (req, res, next) => {
  try {
    const shipment = await driverService.acceptShipment(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      data: shipment,
      message: 'Shipment request accepted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const rejectShipment = async (req, res, next) => {
  try {
    const result = await driverService.rejectShipment(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDriverShipments = async (req, res, next) => {
  try {
    const result = await driverService.getDriverShipments(req.user.id, req.query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
