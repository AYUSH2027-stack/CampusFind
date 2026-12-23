import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Malformed JSON request body', [
      { field: 'body', message: 'Invalid JSON syntax' },
    ]);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((fieldErr) => ({
      field: fieldErr.path,
      message: fieldErr.message,
    }));
    return sendError(res, 400, 'Validation failed', errors);
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid value for ${err.path}`, [
      { field: err.path, message: 'Invalid format' },
    ]);
  }

  console.error('Unhandled server error:', err);
  return sendError(res, err.statusCode || 500, 'Internal server error');
}
