import { Router } from 'express';
import * as controller from '../controllers/games.controller.js';
import { validateGame } from '../middleware/validateGame.js';

const router = Router();

function methodNotAllowed(allowed) {
  return (req, res, next) => {
    res.set('Allow', allowed.join(', '));
    const error = new Error(`Method ${req.method} is not allowed on ${req.originalUrl}`);
    error.status = 405;
    error.errorCode = 'Method Not Allowed';
    next(error);
  };
}

router
  .route('/')
  .get(controller.getGames)
  .post(validateGame('create'), controller.createGame)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(controller.getGame)
  .put(validateGame('replace'), controller.replaceGame)
  .patch(validateGame('patch'), controller.patchGame)
  .delete(controller.deleteGame)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

export default router;
