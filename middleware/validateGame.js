const MAX_YEAR = new Date().getFullYear() + 1;

export function validateGame(mode = 'create') {
  return (req, res, next) => {
    const body = req.body;
    const details = [];

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      const error = new Error('Invalid request data');
      error.status = 400;
      error.errorCode = 'Validation failed';
      error.details = [{ field: 'body', message: 'Request body must be a JSON object' }];
      return next(error);
    }

    if ('id' in body) {
      details.push({ field: 'id', message: 'Field "id" cannot be set or modified by client' });
    }

    const requireAll = mode === 'create' || mode === 'replace';
    const requiredStrings = ['title', 'genre', 'platform'];

    for (const field of requiredStrings) {
      const hasField = field in body;
      if (requireAll && !hasField) {
        details.push({ field, message: `${field} is required` });
      } else if (hasField) {
        if (typeof body[field] !== 'string' || body[field].trim() === '') {
          details.push({ field, message: `${field} must be a non-empty string` });
        }
      }
    }

    if (requireAll && !('releaseYear' in body)) {
      details.push({ field: 'releaseYear', message: 'releaseYear is required' });
    } else if ('releaseYear' in body) {
      const y = body.releaseYear;
      if (!Number.isInteger(y) || y < 1970 || y > MAX_YEAR) {
        details.push({
          field: 'releaseYear',
          message: `releaseYear must be an integer between 1970 and ${MAX_YEAR}`
        });
      }
    }

    if (requireAll && !('rating' in body)) {
      details.push({ field: 'rating', message: 'rating is required' });
    } else if ('rating' in body) {
      const r = body.rating;
      if (typeof r !== 'number' || Number.isNaN(r) || r < 0 || r > 10) {
        details.push({ field: 'rating', message: 'rating must be a number between 0 and 10' });
      }
    }

    if (requireAll && !('completed' in body)) {
      details.push({ field: 'completed', message: 'completed is required' });
    } else if ('completed' in body && typeof body.completed !== 'boolean') {
      details.push({ field: 'completed', message: 'completed must be a boolean' });
    }

    if ('tags' in body) {
      if (!Array.isArray(body.tags) || body.tags.some((t) => typeof t !== 'string' || t.trim() === '')) {
        details.push({ field: 'tags', message: 'tags must be an array of non-empty strings' });
      }
    }

    if (details.length > 0) {
      const error = new Error('Invalid request data');
      error.status = 400;
      error.errorCode = 'Validation failed';
      error.details = details;
      return next(error);
    }

    const sanitized = {};
    if ('title' in body) sanitized.title = body.title.trim();
    if ('genre' in body) sanitized.genre = body.genre.trim();
    if ('platform' in body) sanitized.platform = body.platform.trim();
    if ('releaseYear' in body) sanitized.releaseYear = body.releaseYear;
    if ('rating' in body) sanitized.rating = body.rating;
    if ('completed' in body) sanitized.completed = body.completed;
    if ('tags' in body) {
      sanitized.tags = body.tags.map((t) => t.trim());
    } else if (requireAll) {
      sanitized.tags = [];
    }

    req.validatedBody = sanitized;
    next();
  };
}
