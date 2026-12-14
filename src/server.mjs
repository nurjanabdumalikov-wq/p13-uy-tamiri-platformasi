import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDemoScenario } from './domain/repairPlatform.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export function createServer() {
  let platform = createDemoScenario();

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = url.pathname;

      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, project: 'P13-UstaTop', status: 'UP' });
      }

      if (req.method === 'GET' && pathname === '/api/state') {
        return sendJson(res, 200, { ok: true, data: platform.getSnapshot() });
      }

      if (req.method === 'POST' && pathname === '/api/reset') {
        platform = createDemoScenario();
        return sendJson(res, 200, { ok: true, data: platform.getSnapshot() });
      }

      if (req.method === 'POST' && pathname === '/api/listings') {
        const body = await readBody(req);
        const result = platform.createListing(body);
        return sendJson(res, result.status, result);
      }

      const offersMatch = pathname.match(/^\/api\/listings\/([^/]+)\/offers$/);
      if (req.method === 'POST' && offersMatch) {
        const body = await readBody(req);
        const result = platform.submitOffer({
          ...body,
          listingId: decodeURIComponent(offersMatch[1]),
        });
        return sendJson(res, result.status, result);
      }

      const acceptMatch = pathname.match(/^\/api\/listings\/([^/]+)\/accept$/);
      if (req.method === 'POST' && acceptMatch) {
        const body = await readBody(req);
        const result = platform.acceptOffer({
          ...body,
          listingId: decodeURIComponent(acceptMatch[1]),
        });
        return sendJson(res, result.status, result);
      }

      const safePath = pathname === '/' ? '/index.html' : pathname;
      const targetPath = path.resolve(PUBLIC_DIR, `.${safePath}`);
      if (!targetPath.startsWith(PUBLIC_DIR)) {
        return sendJson(res, 403, { ok: false, error: 'Forbidden' });
      }

      const fileBytes = await fs.readFile(targetPath);
      const ext = path.extname(targetPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      return res.end(fileBytes);
    } catch (error) {
      if (error?.code === 'ENOENT') {
        return sendJson(res, 404, { ok: false, error: 'Not found' });
      }
      return sendJson(res, 500, { ok: false, error: error?.message || 'Internal error' });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.PORT || 3000);
  const server = createServer();
  server.listen(port, () => {
    console.log(`P13 UstaTop server running at http://localhost:${port}`);
  });
}
