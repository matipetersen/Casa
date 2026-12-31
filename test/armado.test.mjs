import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { TIPOS, REPARACIONES, REVISAR, COMUNES, PLANTILLA, posibles } from '../js/catalogo.js';

test('lo generado está al día con el catálogo (si falla: npm run armar)', () => {
  const r = spawnSync(process.execPath, ['herramientas/armar.mjs', '--ver'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
});
test('guías a revisar y elementos comunes existen', () => {
  const claves = new Set([...TIPOS.flatMap(x => x.t.map(t => `${x.id}.${t.id}`)), ...REPARACIONES.map(r => r.id)]);
  for (const c of Object.values(REVISAR).flat()) assert.ok(claves.has(c), c);
  for (const [k, v] of Object.entries(COMUNES)) for (const id of v) assert.ok(PLANTILLA[k].some(u => posibles(u).some(x => x.id === id)), k + ' ' + id);
});
test('correo: solo a quien lo activó y confirmó, con texto escapado', () => {
  const casas = {
    si: { casa: { casa: { avisos: true, pais: 'ar' } }, items: { h: { tipo: 'heladera', nombre: '<b>H</b>', plan: { condensador: { on: true, prox: '2020-01-04' } } } } },
    no: { casa: { casa: { avisos: false } }, items: {} }, sinconf: { casa: { casa: { avisos: true } } }, vacia: { casa: { casa: { avisos: true } } } };
  const usuarios = ['si', 'no', 'sinconf', 'vacia'].map(u => ({ localId: u, email: u + '@x.com', emailVerified: u !== 'sinconf' })), enviados = [];
  const responder = u => {
    if (u.includes('batchGet')) return { users: u.includes('nextPageToken') ? [] : usuarios, nextPageToken: 'z' };
    const id = /casas\/(\w+)/.exec(u)[1];
    return { documents: Object.entries(casas[id]).map(([c, x]) => ({ name: 'a/' + c, fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, { stringValue: JSON.stringify(v) }])) })) };
  };
  const ctx = vm.createContext({ TextEncoder, Logger: { log: e => { if (e instanceof Error) throw e; } }, ScriptApp: { getOAuthToken: () => 't' }, UrlFetchApp: { fetch: u => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify(responder(u)) }) }, MailApp: { getRemainingDailyQuota: () => 5, sendEmail: (...a) => enviados.push(a) } });
  vm.runInContext(readFileSync('avisos/Codigo.gs', 'utf8') + ';enviar()', ctx);
  enviados.length = 0; const suma = casas.si; casas.no = { casa: { casa: { nombre: 'Centro' }, v1: { tipo: 'quinta', avisos: true } }, items: { h: suma.items.h, k: { ...suma.items.h, nombre: 'Otra', viv: 'v1' } } };
  vm.runInContext('enviar()', ctx);
  const dos = enviados.find(x => x[0] === 'no@x.com'); assert.match(dos[2], /Mi quinta: /); assert.match(dos[2], /Otra/); assert.doesNotMatch(dos[2], /Centro|<b>H/); enviados.splice(enviados.indexOf(dos), 1);
  assert.equal(enviados.length, 1); const [a, asunto, texto, o] = enviados[0];
  assert.equal(a, 'si@x.com'); assert.match(asunto, /1 cosa$/); assert.match(texto, /atrasada/); assert.ok(!o.htmlBody.includes('<b>H</b>'));
});
