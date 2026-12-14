import { appendFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const logFile = resolve(dirname(fileURLToPath(import.meta.url)), '../logs/requests.log');

export function createLogger() {
  return (req, res) => {
    const start = Date.now();

    res.on('finish', async () => {
      const timestamp = new Date().toISOString();
      const elapsed = Date.now() - start;
      const line = `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} ${elapsed}ms`;

      console.log(line);
      try {
        await mkdir(dirname(logFile), { recursive: true });
        await appendFile(logFile, `${line}\n`, 'utf8');
      } catch (error) {
        console.error('Failed to write request log:', error);
      }
    });
  };
}
