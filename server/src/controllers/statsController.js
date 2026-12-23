import Item from '../models/Item.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getStats(req, res, next) {
  try {
    const [totalReports, openLost, openFound, recovered] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost', status: 'open' }),
      Item.countDocuments({ type: 'found', status: 'open' }),
      Item.countDocuments({ status: 'recovered' }),
    ]);

    return sendSuccess(res, 200, {
      totalReports,
      openLost,
      openFound,
      recovered,
    });
  } catch (err) {
    return next(err);
  }
}
