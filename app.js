import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gamesRouter from './routes/games.routes.js';
import { requestLogger } from './middleware/logger.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('json spaces', 2);

app.use(requestLogger);
app.use(express.json({ limit: '1mb' }));
app.use('/api/games', gamesRouter);
app.get('/', (req, res, next) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'), (err) => {
    if (err) next(err);
  });
});
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
