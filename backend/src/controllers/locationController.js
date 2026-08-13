import * as gpsService from '../services/gpsService.js';

export const updateLocation = async (req, res, next) => {
  try {
    const result = await gpsService.processLocation(req.user.id, req.body);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getShipmentLocation = async (req, res, next) => {
  try {
    const location = await gpsService.getShipmentLocation(req.params.id);
    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    next(error);
  }
};

export const getLocationHistory = async (req, res, next) => {
  try {
    const history = await gpsService.getLocationHistory(req.params.id);
    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
