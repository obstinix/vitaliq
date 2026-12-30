/*
 * Serves the built showcase the way GitHub Pages does: under /vitaliq/, and
 * nothing outside it. For checking only.
 *
 *   node tools/showcase/serve.mjs [folder] [port]
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(process.argv[2] || fileURLToPath(new URL('../../build/showcase', import.meta.url)));
const port = Number(process.argv[3] || 8130);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (path === '/vitaliq') { response.writeHead(301, { location: '/vitaliq/' }).end(); return; }
  const file = join(root, normalize(path.replace(/^\/vitaliq\//, '')).replace(/^[\\/]$|^\.$/, 'index.html'));
  try {
    if (!path.startsWith('/vitaliq/') || !file.startsWith(root + sep)) throw new Error('outside');
    const body = await readFile(path.endsWith('/') ? join(root, path.slice('/vitaliq/'.length), 'index.html') : file);
    response.writeHead(200, { 'content-type': TYPES[extname(file)] || TYPES['.html'] }).end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/vitaliq/`));
