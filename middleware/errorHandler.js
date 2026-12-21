import { randomUUID } from 'node:crypto';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const requestId = randomUUID();

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON body',
      requestId
    });
  }

  const supportedStatuses = new Set([400, 404, 405, 409, 500]);
  const requestedStatus = err.status ?? err.statusCode;
  const status = supportedStatuses.has(requestedStatus) ? requestedStatus : 500;
  const isUnexpected = status === 500;

  if (isUnexpected) {
    console.error(`[${requestId}] Unhandled error:`, err);
  }

  const payload = {
    error: isUnexpected ? 'Internal Server Error' : (err.errorCode || 'Error'),
    message: isUnexpected ? 'Internal Server Error' : (err.message || 'Request failed'),
    requestId
  };

  if (status === 400 && err.errorCode === 'Validation failed' && Array.isArray(err.details)) {
    payload.details = err.details;
  }

  return res.status(status).json(payload);
}
