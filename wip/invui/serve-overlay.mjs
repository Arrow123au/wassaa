// Private dev server: serves the project, but /js/ui/invui.js and /css/inv.css come from the work dir.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = '/home/user/fogline';
const work = '/tmp/claude-0/invui-work';
const port = Number(process.argv[2] || 8793);
const over = { '/js/ui/invui.js': work + '/invui.js', '/css/inv.css': work + '/inv.css' };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const fp = over[p] || path.join(root, p);
    if (!over[p] && !fp.startsWith(root)) { res.writeHead(403); return res.end('forbidden'); }
    fs.readFile(fp, (err, buf) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'content-type': types[path.extname(fp)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  } catch (e) { res.writeHead(500); res.end(String(e)); }
}).listen(port, () => console.log('overlay server on ' + port));
