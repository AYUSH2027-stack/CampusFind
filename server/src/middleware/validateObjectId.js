import mongoose from 'mongoose';
import { sendError } from '../utils/apiResponse.js';

export function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, `Invalid ${paramName} format`, [
        { field: paramName, message: 'Must be a valid MongoDB ObjectId' },
      ]);
    }

    return next();
  };
}
