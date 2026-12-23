import Claim, { CLAIM_STATUSES } from '../models/Claim.js';
import Item from '../models/Item.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export function verifyModeratorKey(req, res) {
  return sendSuccess(
    res,
    200,
    { role: 'moderator', verified: true },
    'Moderator access verified'
  );
}

function toModeratorClaim(claim) {
  const itemDoc = claim.item;
  return {
    id: claim._id.toString(),
    item: itemDoc
      ? {
          id: itemDoc._id.toString(),
          title: itemDoc.title,
          type: itemDoc.type,
          status: itemDoc.status,
          location: itemDoc.location,
        }
      : null,
    claimantName: claim.claimantName,
    claimantEmail: claim.claimantEmail,
    message: claim.message,
    status: claim.status,
    createdAt: claim.createdAt,
    updatedAt: claim.updatedAt,
  };
}

export async function listModeratorClaims(req, res, next) {
  try {
    const claims = await Claim.find()
      .select('+claimantEmail')
      .populate('item', 'title type status location')
      .sort({ createdAt: -1 })
      .limit(50);

    return sendSuccess(res, 200, {
      claims: claims.map(toModeratorClaim),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateClaimStatus(req, res, next) {
  try {
    const rawStatus = req.body?.status;
    const nextStatus =
      typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';

    if (!CLAIM_STATUSES.includes(nextStatus)) {
      return sendError(res, 400, 'Invalid claim status', [
        {
          field: 'status',
          message: `Status must be one of: ${CLAIM_STATUSES.join(', ')}`,
        },
      ]);
    }

    const claim = await Claim.findById(req.params.claimId)
      .select('+claimantEmail')
      .populate('item', 'title type status location');

    if (!claim) {
      return sendError(res, 404, 'Claim request not found');
    }

    if (claim.status === nextStatus) {
      return sendError(res, 409, `Claim is already marked as ${nextStatus}`);
    }

    claim.status = nextStatus;
    await claim.save();

    return sendSuccess(
      res,
      200,
      toModeratorClaim(claim),
      `Claim status updated to ${nextStatus}`
    );
  } catch (err) {
    return next(err);
  }
}

export async function deleteItemAsModerator(req, res, next) {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return sendError(res, 404, 'Item report not found');
    }

    await Claim.deleteMany({ item: item._id });

    return sendSuccess(
      res,
      200,
      { id: item._id.toString() },
      'Item report and related claims deleted'
    );
  } catch (err) {
    return next(err);
  }
}
