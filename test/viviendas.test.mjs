import test from 'node:test';
import assert from 'node:assert/strict';
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
globalThis.window = {}; globalThis.document = { addEventListener() {} }; globalThis.addEventListener = () => {};
globalThis.fetch = async () => { throw new Error('sin servidor'); };
const V = await import('../js/store.js');
const guardado = c => JSON.parse(mem['casa:v1:' + c] || '[]');

test('viviendas: crear, separar, mover, borrar y deshacer', () => {
  const { S } = V;
  assert.deepEqual(V.viviendas().map(v => v.viv), ['']);
  V.poner('items', { id: 'a', tipo: 'heladera', nombre: 'A', amb: 'Cocina' }); V.poner('listas', { id: 'viaje', ok: ['x'] });
  assert.equal(guardado('items')[0].viv, undefined);
  V.crearVivienda({ nombre: 'Q', tipo: 'quinta' }); const q = V.activa();
  assert.ok(q); assert.equal(V.viviendas().length, 2); assert.equal(S.items.length, 0); assert.equal(S.casa[0].nombre, 'Q');
  V.poner('items', { id: 'b', tipo: 'pileta', nombre: 'B', amb: 'Exterior' }); V.poner('log', { id: 'l', item: 'b' }); V.poner('arreglos', { id: 'r', tarea: 'b|x' }); V.poner('listas', { id: 'viaje', ok: ['y'] });
  assert.deepEqual(S.listas, [{ id: 'viaje', ok: ['y'], viv: q }]); assert.equal(guardado('listas').length, 2);
  V.elegir(''); assert.deepEqual(S.items.map(i => i.id), ['a']); assert.deepEqual(S.listas[0].ok, ['x']); assert.equal(S.log.length, 0);
  V.elegir(q); const antes = JSON.stringify(['items', 'log', 'arreglos'].map(guardado)), volver = V.mover('b', '', 'Techo');
  assert.equal(S.items.length + S.log.length + S.arreglos.length, 0); assert.equal(V.datosDe('', 'items').find(i => i.id === 'b').amb, 'Techo'); assert.equal(V.datosDe('', 'log').length, 1);
  volver(); assert.equal(JSON.stringify(['items', 'log', 'arreglos'].map(guardado)), antes);
  const copia = V.respaldo(), rehacer = V.borrarVivienda(q);
  assert.equal(V.activa(), ''); assert.equal(V.viviendas().length, 1); assert.deepEqual(guardado('items').map(i => i.id), ['a']); assert.deepEqual(guardado('listas').map(i => i.id), ['viaje']);
  rehacer(); assert.equal(V.activa(), q); assert.equal(S.items[0].id, 'b'); assert.equal(S.listas[0].ok[0], 'y');
  V.elegir(''); const v2 = V.borrarVivienda(''); assert.equal(V.activa(), q); assert.deepEqual(V.viviendas().map(v => v.viv), [q]); v2(); assert.equal(V.viviendas().length, 2);
  V.borrarVivienda(q); V.restaurar(copia); assert.equal(V.viviendas().length, 2); assert.equal(V.datosDe(q, 'items').length, 1); assert.equal(V.datosDe('', 'items').length, 1);
  V.elegir('noexiste'); assert.equal(V.activa(), '');
});
