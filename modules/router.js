import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as storage from './storage.js';

const publicDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
const staticRoutes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'application/javascript; charset=utf-8']]
]);

function sendJson(res, statusCode, data, headers = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers
  });
  res.end(JSON.stringify(data));
}

function methodNotAllowed(res, method, allowedMethods) {
  sendJson(
    res,
    405,
    { error: `Method ${method} not allowed` },
    { Allow: allowedMethods.join(', ') }
  );
}

async function readJsonBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }

  try {
    return { valid: true, value: JSON.parse(body) };
  } catch {
    return { valid: false };
  }
}

function validateGame(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  for (const field of ['title', 'genre', 'platform']) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      return { error: `Field "${field}" is required and must be a non-empty string` };
    }
  }

  if (!Number.isInteger(body.releaseYear) || body.releaseYear < 1970 || body.releaseYear > 2026) {
    return { error: 'Field "releaseYear" must be an integer between 1970 and 2026' };
  }

  if (typeof body.rating !== 'number' || !Number.isFinite(body.rating) || body.rating < 0 || body.rating > 10) {
    return { error: 'Field "rating" must be a number between 0 and 10' };
  }

  if (typeof body.completed !== 'boolean') {
    return { error: 'Field "completed" is required and must be a boolean' };
  }

  if (body.tags !== undefined &&
      (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== 'string'))) {
    return { error: 'Field "tags" must be an array of strings' };
  }

  return {
    game: {
      title: body.title.trim(),
      genre: body.genre.trim(),
      platform: body.platform.trim(),
      releaseYear: body.releaseYear,
      rating: body.rating,
      completed: body.completed,
      tags: body.tags ?? []
    }
  };
}

export function createRouter() {
  return async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const { pathname, searchParams } = url;
    const staticRoute = staticRoutes.get(pathname);

    if (staticRoute) {
      if (req.method !== 'GET') {
        methodNotAllowed(res, req.method, ['GET']);
        return;
      }

      const [filename, contentType] = staticRoute;
      const content = await readFile(resolve(publicDirectory, filename));
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store'
      });
      res.end(content);
      return;
    }

    if (pathname === '/api/games') {
      if (req.method === 'GET') {
        const games = await storage.getAll();
        const platform = (searchParams.get('platform') ?? '').trim();
        const filteredGames = platform === ''
          ? games
          : games.filter((game) => game.platform.trim().toLowerCase() === platform.toLowerCase());
        sendJson(res, 200, filteredGames);
        return;
      }

      if (req.method === 'POST') {
        const parsedBody = await readJsonBody(req);
        if (!parsedBody.valid) {
          sendJson(res, 400, { error: 'Invalid JSON body' });
          return;
        }

        const validation = validateGame(parsedBody.value);
        if (validation.error) {
          sendJson(res, 400, { error: validation.error });
          return;
        }

        const game = { id: randomUUID(), ...validation.game };
        await storage.create(game);
        sendJson(res, 201, game);
        return;
      }

      methodNotAllowed(res, req.method, ['GET', 'POST']);
      return;
    }

    const gameMatch = pathname.match(/^\/api\/games\/([^/]+)$/);
    if (gameMatch) {
      if (req.method !== 'GET') {
        methodNotAllowed(res, req.method, ['GET']);
        return;
      }

      const game = await storage.getById(gameMatch[1]);
      if (!game) {
        sendJson(res, 404, { error: `Game with id ${gameMatch[1]} not found` });
        return;
      }

      sendJson(res, 200, game);
      return;
    }

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'API route not found' });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not Found</title></head><body><h1>Not Found</h1></body></html>');
  };
}
