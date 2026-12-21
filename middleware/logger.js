import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const logFile = fileURLToPath(new URL('../logs/requests.log', import.meta.url));

export function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms\n`;
    process.stdout.write(line);

    mkdir(path.dirname(logFile), { recursive: true })
      .then(() => appendFile(logFile, line, 'utf8'))
      .catch((err) => console.error('Failed to write log:', err));
  });

  next();
}
