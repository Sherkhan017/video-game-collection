import * as service from '../services/games.service.js';

export async function getGames(req, res, next) {
  try {
    const result = await service.listGames(req.query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getGame(req, res, next) {
  try {
    const game = await service.getGameById(req.params.id);
    res.status(200).json(game);
  } catch (err) {
    next(err);
  }
}

export async function createGame(req, res, next) {
  try {
    const created = await service.createGame(req.validatedBody);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function replaceGame(req, res, next) {
  try {
    const updated = await service.replaceGame(req.params.id, req.validatedBody);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

export async function patchGame(req, res, next) {
  try {
    const updated = await service.patchGame(req.params.id, req.validatedBody);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteGame(req, res, next) {
  try {
    await service.deleteGame(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
