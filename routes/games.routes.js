import { Router } from 'express';
import * as controller from '../controllers/games.controller.js';
import { validateGame } from '../middleware/validateGame.js';

const router = Router();

function methodNotAllowed(allowed) {
  return (req, res) => {
    res.set('Allow', allowed.join(', '));
    res.status(405).json({
      error: 'Method Not Allowed',
      message: `Method ${req.method} is not allowed on ${req.originalUrl}`
    });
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
