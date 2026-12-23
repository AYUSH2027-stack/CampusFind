import { Router } from 'express';
import {
  deleteItemAsModerator,
  listModeratorClaims,
  updateClaimStatus,
  verifyModeratorKey,
} from '../controllers/moderatorController.js';
import { requireAdminKey } from '../middleware/requireAdminKey.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.use(requireAdminKey);

router.get('/verify', verifyModeratorKey);
router.get('/claims', listModeratorClaims);
router.patch('/claims/:claimId', validateObjectId('claimId'), updateClaimStatus);
router.delete('/items/:id', validateObjectId('id'), deleteItemAsModerator);

export default router;
