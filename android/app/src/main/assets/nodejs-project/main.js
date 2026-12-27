'use strict';
// Kinox local Android service: same service/index.js + magis.js as the original ZIP.
// The only adapter is the private HTTP bridge replacing Electron IPC/Luna.
const http = require('http');
const path = require('path');
const { createService } = require('./desktop/service.cjs');
const service = createService();
const HOST = '127.0.0.1';
const PORT = 8765;
const METHODS = new Set(service.methods);
function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(body));
}
const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && req.url === '/health') {
    return send(res, 200, { ok: true, service: 'kinox-local', version: '2.2.2', methods: service.methods.length });
  }
  if (req.method !== 'POST' || req.url !== '/api/service') {
    return send(res, 404, { returnValue: false, errorText: 'Ruta no disponible' });
  }
  let raw = '';
  req.on('data', chunk => { raw += chunk; if (raw.length > 131072) req.destroy(); });
  req.on('end', async () => {
    try {
      const body = JSON.parse(raw || '{}');
      const method = body.method;
      let parameters = body.parameters;
      if (typeof method !== 'string' || !METHODS.has(method)) {
        return send(res, 200, { returnValue: false, errorText: 'Operación no permitida' });
      }
      if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) parameters = {};
      const timeout = parameters.background === true ? 180000 : 45000;
      const result = await service.call(method, parameters, timeout);
      // Never log credentials, session tokens, URLs, or stream headers.
      if (result && result.returnValue === false) {
        console.warn('[Kinox local] method failed:', method, 'code:', result.errorCode || 'n/a');
      }
      send(res, 200, result || { returnValue: false, errorText: 'Respuesta vacía' });
    } catch (err) {
      console.error('[Kinox local] request error:', err && err.message || 'error');
      send(res, 400, { returnValue: false, errorText: 'Solicitud local inválida' });
    }
  });
});
server.listen(PORT, HOST, () => console.log('[Kinox local] ready on ' + HOST + ':' + PORT));
process.on('SIGTERM', () => { try { service.close(); } catch (_) {} server.close(); });
