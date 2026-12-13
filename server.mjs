import express from 'express';
import { createServer } from 'node:http';
import barePkg from 'bare-server-node';
import wisp from 'wisp-server-node';
import { WebSocketServer, WebSocket as WS } from 'ws';

const { createBareServer } = barePkg;

const PORT = process.env.PORT || 8080;
// المسار السري: كل حاجة تحت المسار ده. أي مسار تاني = 404.
const SECRET = (process.env.SECRET_PATH || '/qamar7x').replace(/\/+$/, '');
const BARE_PATH = SECRET + '/bare/';

const bare = createBareServer(BARE_PATH, { logErrors: true });
const app = express();


app.disable('x-powered-by');
app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));
app.use(
  SECRET,
  express.static('public', {
    setHeaders(res, path) {
      if (path.endsWith('sw.js')) res.setHeader('service-worker-allowed', SECRET + '/');
      if (path.endsWith('.js') || path.endsWith('.mjs')) res.setHeader('content-type', 'application/javascript; charset=utf-8');
    },
  })
);

// أي حاجة تانية: 404 من غير أي محتوى
app.use((req, res) => res.status(404).type('text/plain').send('Not Found'));

const wss = new WebSocketServer({ noServer: true });

function relayUpgrade(req, socket, head) {
  wss.handleUpgrade(req, socket, head, (client) => {
    let target;
    let protos = [];
    try {
      const u = new URL(req.url, 'http://localhost');
      target = u.searchParams.get('url');
      protos = (u.searchParams.get('proto') || '').split(',').filter(Boolean);
    } catch (e) {}
    if (!target) {
      client.close(1008, 'no url');
      return;
    }
    let host = '';
    try { host = new URL(target).host; } catch (e) {}
    const upstream = new WS(target, protos.length ? protos : undefined, {
      headers: {
        origin: 'https://' + host,
        'user-agent': req.headers['user-agent'] || 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'accept-language': 'ar,en-US;q=0.9,en;q=0.8',
      },
      perMessageDeflate: false,
      handshakeTimeout: 20000,
      followRedirects: true,
    });

    const pending = [];

    client.on('message', (data, isBinary) => {
      if (upstream.readyState === 1) upstream.send(data, { binary: isBinary });
      else pending.push([data, isBinary]);
    });

    upstream.on('open', () => {
      while (pending.length) {
        const [d, b] = pending.shift();
        try { upstream.send(d, { binary: b }); } catch (e) {}
      }
    });

    upstream.on('message', (data, isBinary) => {
      if (client.readyState === 1) client.send(data, { binary: isBinary });
    });

    upstream.on('close', (code, reason) => {
      try { client.close(code === 1005 ? 1000 : code, reason ? reason.toString() : ''); } catch (e) {}
    });

    upstream.on('error', (e) => {
      console.log('WSRELAY upstream error:', String(e && e.message).slice(0, 120));
      try { client.close(1011, 'upstream error'); } catch (err) {}
    });

    client.on('close', () => { try { upstream.close(); } catch (e) {} });
    client.on('error', () => { try { upstream.close(); } catch (e) {} });
  });
}

const server = createServer();
server.on('request', (req, res) => {
  if (bare.shouldRoute(req)) bare.routeRequest(req, res);
  else app(req, res);
});
server.on('upgrade', (req, socket, head) => {
  if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
    return;
  }
  if ((req.url || '').indexOf(SECRET + '/wsproxy') === 0) {
    relayUpgrade(req, socket, head);
    return;
  }
  if ((req.url || '').indexOf(SECRET + '/wisp/') === 0) {
    wisp.routeRequest(req, socket, head);
    return;
  }
  socket.destroy();
});

// منع السقوط: أي خطأ غير متوقع يتسجل ولا يقتل العملية
process.on('uncaughtException', (e) => console.log('uncaughtException:', e && e.message));
process.on('unhandledRejection', (e) => console.log('unhandledRejection:', e && e.message));
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

// نبضات للـ WebSocket عشان الاتصال ما يتقطعش وهو ساكت
setInterval(() => {
  for (const c of wss.clients) { try { c.ping(); } catch (e) {} }
}, 25000).unref();

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

server.listen(PORT, '0.0.0.0', () => {
  console.log('proxy listening on http://0.0.0.0:' + PORT);
});
