import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { toPublicClaimAck } from '../utils/mappers.js';

export async function createClaim(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return sendError(res, 404, 'Item report not found');
    }

    if (item.status === 'recovered') {
      return sendError(
        res,
        409,
        'Cannot submit a claim for an item that is already recovered'
      );
    }

    const { claimantName, claimantEmail, message } = req.body ?? {};

    const claim = await Claim.create({
      item: item._id,
      claimantName,
      claimantEmail,
      message,
    });

    return sendSuccess(
      res,
      201,
      toPublicClaimAck(claim),
      'Claim request submitted successfully'
    );
  } catch (err) {
    return next(err);
  }
}
