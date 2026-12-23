import crypto from 'crypto';
import { sendError } from '../utils/apiResponse.js';

export function requireAdminKey(req, res, next) {
  const configuredKey = (process.env.ADMIN_ACCESS_KEY || '').trim();

  if (!configuredKey) {
    return sendError(
      res,
      503,
      'Moderator access is not configured on the server (missing ADMIN_ACCESS_KEY).'
    );
  }

  const providedKey = (req.get('x-admin-key') || '').trim();
  const expectedBuffer = Buffer.from(configuredKey, 'utf8');
  const providedBuffer = Buffer.from(providedKey, 'utf8');

  const isMatch =
    expectedBuffer.length === providedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, providedBuffer);

  if (!isMatch) {
    return sendError(res, 401, 'Invalid or missing moderator access key.');
  }

  return next();
}
