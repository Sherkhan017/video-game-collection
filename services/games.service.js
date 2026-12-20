import { randomUUID } from 'node:crypto';
import * as repo from '../repositories/games.repository.js';

const ALLOWED_SORT_FIELDS = new Set(['title', 'releaseYear', 'rating', 'platform', 'genre']);

function createHttpError(status, error, message, details) {
  const err = new Error(message);
  err.status = status;
  err.errorCode = error;
  if (details) err.details = details;
  return err;
}

export async function listGames(query = {}) {
  const {
    platform,
    search,
    sort = 'title',
    order = 'asc',
    page = '1',
    limit = '10'
  } = query;

  if (!ALLOWED_SORT_FIELDS.has(sort)) {
    throw createHttpError(400, 'Bad Request', `Invalid sort field "${sort}"`);
  }
  if (order !== 'asc' && order !== 'desc') {
    throw createHttpError(400, 'Bad Request', 'Order must be "asc" or "desc"');
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!Number.isInteger(pageNum) || pageNum < 1) {
    throw createHttpError(400, 'Bad Request', 'Page must be a positive integer');
  }
  if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
    throw createHttpError(400, 'Bad Request', 'Limit must be an integer between 1 and 100');
  }

  let games = await repo.findAll();

  if (typeof platform === 'string' && platform.trim() !== '') {
    const target = platform.trim().toLowerCase();
    games = games.filter((g) => String(g.platform).toLowerCase() === target);
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const needle = search.trim().toLowerCase();
    games = games.filter((g) => {
      const inTitle = String(g.title).toLowerCase().includes(needle);
      const inGenre = String(g.genre).toLowerCase().includes(needle);
      const inTags = Array.isArray(g.tags) && g.tags.some((t) => String(t).toLowerCase().includes(needle));
      return inTitle || inGenre || inTags;
    });
  }

  const dir = order === 'desc' ? -1 : 1;
  games = [...games].sort((a, b) => {
    const av = a[sort];
    const bv = b[sort];
    if (typeof av === 'number' && typeof bv === 'number') {
      return (av - bv) * dir;
    }
    return String(av).localeCompare(String(bv)) * dir;
  });

  const totalItems = games.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limitNum);
  const start = (pageNum - 1) * limitNum;
  const data = games.slice(start, start + limitNum);

  return {
    data,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalItems,
      totalPages
    }
  };
}

export async function getGameById(id) {
  const game = await repo.findById(id);
  if (!game) {
    throw createHttpError(404, 'Not Found', `Game with ID ${id} does not exist`);
  }
  return game;
}

export async function createGame(payload) {
  const games = await repo.findAll();
  const newGame = {
    id: randomUUID(),
    ...payload
  };
  games.push(newGame);
  await repo.saveAll(games);
  return newGame;
}

export async function replaceGame(id, payload) {
  const games = await repo.findAll();
  const idx = games.findIndex((g) => g.id === id);
  if (idx === -1) {
    throw createHttpError(404, 'Not Found', `Game with ID ${id} does not exist`);
  }
  const updated = { id, ...payload };
  games[idx] = updated;
  await repo.saveAll(games);
  return updated;
}

export async function patchGame(id, patchPayload) {
  const games = await repo.findAll();
  const idx = games.findIndex((g) => g.id === id);
  if (idx === -1) {
    throw createHttpError(404, 'Not Found', `Game with ID ${id} does not exist`);
  }
  const updated = {
    ...games[idx],
    ...patchPayload,
    id: games[idx].id
  };
  games[idx] = updated;
  await repo.saveAll(games);
  return updated;
}

export async function deleteGame(id) {
  const games = await repo.findAll();
  const idx = games.findIndex((g) => g.id === id);
  if (idx === -1) {
    throw createHttpError(404, 'Not Found', `Game with ID ${id} does not exist`);
  }
  games.splice(idx, 1);
  await repo.saveAll(games);
}
