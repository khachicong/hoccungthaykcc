'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const html = fs.readFileSync(path.join(__dirname, 'index.html'));
const gzip = zlib.gzipSync(html);
const args = process.argv.slice(2);
const specifiedPort = args.indexOf('--port');
const port = Number(process.env.PORT || (specifiedPort >= 0 ? args[specifiedPort + 1] : '') || 3000);
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (!['GET','HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end();
  }
  if (urlPath === '/healthz') {
    res.writeHead(200, {'Content-Type':'text/plain; charset=utf-8'});
    return res.end(req.method === 'HEAD' ? undefined : 'OK');
  }
  if (urlPath !== '/' && urlPath !== '/index.html') {
    res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'});
    return res.end(req.method === 'HEAD' ? undefined : 'Không tìm thấy trang.');
  }
  const acceptsGzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '');
  const data = acceptsGzip ? gzip : html;
  const headers = {'Content-Type':'text/html; charset=utf-8', 'Content-Length':data.length, 'Vary':'Accept-Encoding', 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-cache'};
  if (acceptsGzip) headers['Content-Encoding'] = 'gzip';
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : data);
});
server.listen(port, '0.0.0.0', () => console.log('Website ready on port ' + port));
