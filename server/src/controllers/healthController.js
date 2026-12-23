import { getDbStatus } from '../config/db.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export function getHealth(req, res) {
  const database = getDbStatus();

  if (database !== 'connected') {
    return sendError(res, 503, 'Database is not connected', [
      { field: 'database', message: `Current database state: ${database}` },
    ]);
  }

  return sendSuccess(
    res,
    200,
    {
      status: 'ok',
      database,
    },
    'CampusFind API and database are healthy'
  );
}
