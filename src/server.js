import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { getDb } from './db/database.js';
import { handleApiRequest } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..');
const ALLOWED_STATIC_PREFIXES = ['/css/', '/js/'];
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(filePath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': content.length
  });
  res.end(content);
}

// Ensure SQLite database & seed data are ready at startup
getDb();

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (urlObj.pathname.startsWith('/api/')) {
    await handleApiRequest(req, res, urlObj);
    return;
  }

  let requestedPath = decodeURIComponent(urlObj.pathname);
  if (requestedPath === '/') {
    requestedPath = '/index.html';
  }

  const safePath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, '');
  const isAllowedStatic =
    requestedPath === '/index.html' ||
    ALLOWED_STATIC_PREFIXES.some((prefix) => requestedPath.startsWith(prefix));
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (
    isAllowedStatic &&
    fullPath.startsWith(PUBLIC_DIR) &&
    fs.existsSync(fullPath) &&
    fs.statSync(fullPath).isFile()
  ) {
    serveStaticFile(res, fullPath);
    return;
  }

  // SPA fallback
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    serveStaticFile(res, indexPath);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`Mobile Library Web App running at http://localhost:${PORT}`);
});
