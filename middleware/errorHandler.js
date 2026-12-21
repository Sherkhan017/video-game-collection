import { randomUUID } from 'node:crypto';

export function errorHandler(err, req, res, next) {
  const requestId = randomUUID();

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON body',
      requestId
    });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(`[${requestId}] Unhandled error:`, err);
  }

  const payload = {
    error: err.errorCode || (status >= 500 ? 'Internal Server Error' : 'Error'),
    message: status >= 500 ? 'Internal Server Error' : err.message,
    requestId
  };

  if (err.details) {
    payload.details = err.details;
  }

  res.status(status).json(payload);
}
