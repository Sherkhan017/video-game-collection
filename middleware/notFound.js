export function notFoundHandler(req, res, next) {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    const err = new Error(`Route ${req.originalUrl} does not exist`);
    err.status = 404;
    err.errorCode = 'Not Found';
    return next(err);
  }
  res.status(404).send('<h1>404 - Page Not Found</h1>');
}
