export function notFoundHandler(req, res) {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.originalUrl} does not exist`
    });
  }
  res.status(404).send('<h1>404 - Page Not Found</h1>');
}
