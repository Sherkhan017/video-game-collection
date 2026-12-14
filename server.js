import * as http from 'node:http';
import { createLogger } from './modules/logger.js';
import { createRouter } from './modules/router.js';

try {
  const router = createRouter();
  const logRequest = createLogger();
  const server = http.createServer((req, res) => {
    logRequest(req, res);
    router(req, res).catch((error) => {
      console.error('Request failed:', error);
      if (res.headersSent) {
        res.destroy();
        return;
      }

      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    });
  });
  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
} catch (error) {
  console.error('Server failed to start:', error);
  process.exitCode = 1;
}
