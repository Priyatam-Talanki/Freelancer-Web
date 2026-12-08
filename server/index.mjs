import http from 'node:http';
import { DB_PATH, readDb, syncEnvAdmin } from './db.mjs';
import { handleApiRequest } from './handler.mjs';

const PORT = Number(process.env.ORION_API_PORT || 4000);

const server = http.createServer((req, res) => {
  void handleApiRequest(req, res);
});

server.listen(PORT, '127.0.0.1', () => {
  const db = syncEnvAdmin(readDb());
  console.log(`\nOrion Standalone Backend running at http://127.0.0.1:${PORT}`);
  console.log(`Database file: ${DB_PATH} (${db.admins.length} admin account(s))`);
});
