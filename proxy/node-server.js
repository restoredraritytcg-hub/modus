/* Optional: run the same proxy as a plain Node (18+) server on any host with a fixed outbound IP.
 *   FATSECRET_CLIENT_ID=… FATSECRET_CLIENT_SECRET=… [ALLOWED_ORIGIN=…] [PORT=8787] node proxy/node-server.js
 */
import http from 'node:http';
import { handle } from './fatsecret-worker.js';

const env = { ...process.env };
http.createServer(async (req, res) => {
  const r = await handle(new Request('http://' + (req.headers.host || 'localhost') + req.url, { method: req.method }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(+env.PORT || 8787, () => console.log('Modus FatSecret proxy listening on :' + (env.PORT || 8787)));
