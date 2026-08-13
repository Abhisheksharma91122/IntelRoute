import * as deliveryService from '../services/deliveryService.js';

export const submitDeliveryProof = async (req, res, next) => {
  try {
    const result = await deliveryService.submitDeliveryProof(req.user.id, req.params.id, req.body);
    res.status(200).json({
      success: true,
      ...result,
      message: 'Delivery proof submitted and shipment marked as DELIVERED!',
    });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryProof = async (req, res, next) => {
  try {
    const proof = await deliveryService.getDeliveryProof(req.params.id);
    res.status(200).json({
      success: true,
      data: proof,
    });
  } catch (error) {
    next(error);
  }
};
