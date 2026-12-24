import { randomUUID } from 'node:crypto';
import * as repo from '../repositories/games.repository.js';

const ALLOWED_SORT_FIELDS = new Set(['title', 'releaseYear', 'rating', 'platform', 'genre']);
const ALLOWED_QUERY_PARAMETERS = new Set(['platform', 'search', 'sort', 'order', 'page', 'limit']);

function createHttpError(status, error, message) {
  const err = new Error(message);
  err.status = status;
  err.errorCode = error;
  return err;
}

function normalizeUniqueValue(value) {
  return String(value ?? '').trim().toLowerCase();
}

function ensureGameIsUnique(games, candidate, ignoredId = null) {
  const candidateTitle = normalizeUniqueValue(candidate.title);
  const candidatePlatform = normalizeUniqueValue(candidate.platform);

  const duplicate = games.find((game) =>
    game.id !== ignoredId &&
    normalizeUniqueValue(game.title) === candidateTitle &&
    normalizeUniqueValue(game.platform) === candidatePlatform
  );

  if (duplicate) {
    throw createHttpError(
      409,
      'Conflict',
      `Game "${candidate.title}" already exists on platform "${candidate.platform}"`
    );
  }
}

export async function listGames(query = {}) {
  for (const key of Object.keys(query)) {
    if (!ALLOWED_QUERY_PARAMETERS.has(key)) {
      throw createHttpError(400, 'Bad Request', `Invalid query parameter "${key}"`);
    }
  }

  const stringParameters = ['platform', 'search', 'sort', 'order', 'page', 'limit'];
  for (const key of stringParameters) {
    if (query[key] !== undefined && typeof query[key] !== 'string') {
      throw createHttpError(400, 'Bad Request', `Query parameter "${key}" must be provided once as a string`);
    }
  }

  const platform = query.platform;
  const search = query.search;
  const sort = query.sort ?? 'title';
  const order = query.order ?? 'asc';
  const page = query.page ?? '1';
  const limit = query.limit ?? '10';

  if (!ALLOWED_SORT_FIELDS.has(sort)) {
    throw createHttpError(400, 'Bad Request', `Invalid sort field "${sort}"`);
  }
  if (order !== 'asc' && order !== 'desc') {
    throw createHttpError(400, 'Bad Request', 'Order must be "asc" or "desc"');
  }

  if (!/^\d+$/.test(page) || !/^\d+$/.test(limit)) {
    throw createHttpError(400, 'Bad Request', 'Page and limit must be integers');
  }
  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!Number.isSafeInteger(pageNum) || pageNum < 1) {
    throw createHttpError(400, 'Bad Request', 'Page must be a positive integer');
  }
  if (!Number.isSafeInteger(limitNum) || limitNum < 1 || limitNum > 100) {
    throw createHttpError(400, 'Bad Request', 'Limit must be an integer between 1 and 100');
  }

  let games = await repo.findAll();

  if (platform !== undefined && platform.trim() !== '') {
    const target = platform.trim().toLowerCase();
    games = games.filter((g) => String(g.platform).toLowerCase() === target);
  }

  if (search !== undefined && search.trim() !== '') {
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
  const completedCount = games.filter((game) => game.completed).length;
  const averageRating = totalItems
    ? games.reduce((sum, game) => sum + Number(game.rating || 0), 0) / totalItems
    : 0;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limitNum);
  const start = (pageNum - 1) * limitNum;
  const data = games.slice(start, start + limitNum);

  return {
    data,
    statistics: {
      completed: completedCount,
      averageRating: Number(averageRating.toFixed(1))
    },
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
  ensureGameIsUnique(games, payload);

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
  ensureGameIsUnique(games, updated, id);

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
  ensureGameIsUnique(games, updated, id);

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
