import * as checkpointService from '../services/checkpointService.js';

export const getShipmentCheckpoints = async (req, res, next) => {
  try {
    const checkpoints = await checkpointService.getShipmentCheckpoints(req.params.id);
    res.status(200).json({
      success: true,
      data: checkpoints,
    });
  } catch (error) {
    next(error);
  }
};

export const arriveCheckpoint = async (req, res, next) => {
  try {
    const checkpoint = await checkpointService.arriveCheckpoint(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      data: checkpoint,
    });
  } catch (error) {
    next(error);
  }
};

export const completeCheckpoint = async (req, res, next) => {
  try {
    const checkpoint = await checkpointService.completeCheckpoint(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      data: checkpoint,
    });
  } catch (error) {
    next(error);
  }
};
