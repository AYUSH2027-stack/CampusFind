import { Router } from 'express';
import { createClaim } from '../controllers/claimController.js';
import {
  createItem,
  getItemById,
  listItems,
  updateItemStatus,
} from '../controllers/itemController.js';
import { writeActionLimiter } from '../middleware/rateLimiter.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.get('/', listItems);
router.post('/', writeActionLimiter, createItem);
router.get('/:id', validateObjectId('id'), getItemById);
router.patch('/:id/status', validateObjectId('id'), updateItemStatus);
router.post('/:id/claims', validateObjectId('id'), writeActionLimiter, createClaim);

export default router;
