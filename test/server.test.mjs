import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PORT = 18471, U = `http://localhost:${PORT}`;
const archivo = path.join(mkdtempSync(path.join(tmpdir(), 'casa-')), 'casa.json');
const json = { 'content-type': 'application/json' };
const conEncabezados = (ruta, headers) => new Promise(ok => http.get({ port: PORT, host: '127.0.0.1', path: ruta, headers }, r => { r.resume(); ok(r.statusCode); }));
const levantar = () => new Promise((ok, no) => {
  const p = spawn(process.execPath, ['server.mjs'], { env: { ...process.env, PORT, CASA_DATOS: archivo } });
  p.stdout.on('data', d => /Datos:/.test(d) && ok(p)); p.on('exit', c => c && no(new Error('salió ' + c)));
});
const bajar = p => new Promise(ok => { p.on('exit', ok); p.kill(); });

test('guarda, sobrevive a un reinicio y borra', async t => {
  let p = await levantar(); t.after(() => p.kill());
  await Promise.all(Array.from({ length: 20 }, (_, i) => fetch(`${U}/api/datos/items/x${i}`, { method: 'PUT', headers: json, body: JSON.stringify({ nombre: 'ñ' + i }) })));
  await fetch(`${U}/api/datos/items/x0`, { method: 'DELETE' });
  await bajar(p); p = await levantar();
  const d = await (await fetch(U + '/api/datos')).json();
  assert.equal(d.items.length, 19); assert.equal(d.items.find(x => x.id === 'x7').nombre, 'ñ7');
  assert.equal(JSON.parse(readFileSync(archivo)).items.length, 19);
  await bajar(p);
});
test('no expone archivos privados ni acepta otros orígenes', async t => {
  const p = await levantar(); t.after(() => p.kill());
  assert.equal(await conEncabezados('/', { host: `localhost:${PORT}` }), 200);
  for (const r of ['/.env', '/datos/casa.json', '/js/../server.mjs', '/js/%2e%2e/.env', '/server.mjs', '/package.json']) assert.equal(await conEncabezados(r, { host: `localhost:${PORT}` }), 404, r);
  assert.equal(await conEncabezados('/api/datos', { host: 'malo.com' }), 403);
  assert.equal(await conEncabezados('/api/datos', { host: `localhost:${PORT}`, origin: 'http://malo.com' }), 403);
  assert.equal((await fetch(`${U}/api/datos/items/a`, { method: 'PUT', body: '{}' })).status, 415);
  assert.equal((await fetch(`${U}/api/datos/otra/a`, { method: 'PUT', headers: json, body: '{}' })).status, 404);
  await bajar(p);
});
