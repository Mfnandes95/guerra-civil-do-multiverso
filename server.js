const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT || 8070);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  if (urlPath === '/') {
    res.writeHead(302, { Location: '/src/' });
    return res.end();
  }

  const relPath = urlPath.replace(/^\/+/, '');
  let targetPath = path.resolve(ROOT_DIR, relPath);

  if (targetPath !== ROOT_DIR && !targetPath.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  if (!fs.existsSync(targetPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }

  const stat = fs.statSync(targetPath);
  if (stat.isDirectory()) {
    if (!urlPath.endsWith('/')) {
      res.writeHead(302, { Location: `${urlPath}/` });
      return res.end();
    }
    targetPath = path.join(targetPath, 'index.html');
    if (!fs.existsSync(targetPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
  }

  const ext = path.extname(targetPath).toLowerCase();
  const finalStat = fs.statSync(targetPath);
  const etag = `"${finalStat.size.toString(16)}-${Math.floor(finalStat.mtimeMs).toString(16)}"`;
  const isHeavyStatic =
    ['.wav', '.ogg', '.mp3', '.png', '.jpg', '.jpeg', '.svg', '.ico', '.xml'].includes(ext) ||
    urlPath.includes('phaser.min.js');
  const cacheControl = isHeavyStatic ? 'public, max-age=86400' : 'no-cache';

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, {
      ETag: etag,
      'Cache-Control': cacheControl,
    });
    return res.end();
  }

  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Content-Length': finalStat.size,
    ETag: etag,
    'Cache-Control': cacheControl,
  });

  const stream = fs.createReadStream(targetPath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end('Internal error');
  });
  stream.pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Guerra Civil do Multiverso rodando em http://0.0.0.0:${PORT}/src/`);
});
