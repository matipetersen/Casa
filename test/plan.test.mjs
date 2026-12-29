import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/plan.js';
import { TIPOS, REPARACIONES, AMBIENTES } from '../js/catalogo.js';

test('sumar meses respeta el fin de mes', () => {
  assert.equal(P.sumar('2027-01-31', '1m'), '2027-02-28');
  assert.equal(P.sumar('2026-12-29', '6m'), '2027-06-29');
  assert.equal(P.sumar('2026-12-29', '7d'), '2027-01-05');
  assert.deepEqual(P.ocurrencias('2027-01-31', '1m', '2027-04-30'), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
});
test('temporada según hemisferio, siempre sábado y en el mes', () => {
  for (const [mes, norte, esperado] of [[4, false, '2027-04'], [4, true, '2027-10'], [10, true, '2027-04'], [12, false, '2026-12'], [7, true, '2027-01']]) {
    const f = P.temporada(mes, norte, '2026-12-20');
    assert.equal(f.slice(0, 7), esperado); assert.equal(P.fecha(f).getDay(), 6);
  }
});
test('lo estacional vuelve al año siguiente, no el mismo mes', () => {
  assert.equal(P.siguiente({ mes: 4, cada: '12m' }, '2027-04-10', false).slice(0, 7), '2028-04');
  assert.equal(P.siguiente({ mes: 0, cada: '6m' }, '2027-04-10', false), '2027-10-10');
});
test('como mucho dos tareas nuevas por sábado', () => {
  const o = {}, f = Array.from({ length: 5 }, () => P.primera({ dif: 1 }, o, false, '2026-12-29'));
  assert.deepEqual(f, ['2027-01-02', '2027-01-02', '2027-01-09', '2027-01-09', '2027-01-16']);
});
test('detecta elementos en una descripción', () => {
  const ids = s => P.detectar(s).map(x => x.tipo).sort();
  assert.deepEqual(ids('dos aires, termotanque eléctrico, heladera, techo con membrana y pileta'), ['aire', 'aire', 'cubierta', 'heladera', 'pileta', 'termotanque']);
  assert.deepEqual(ids('hola'), []);
});
test('busca reparaciones por síntoma', () => {
  assert.equal(P.buscarReparacion('la canilla gotea')[0].id, 'r-canilla');
  assert.equal(P.buscarReparacion('salta la térmica')[0].id, 'r-termica');
  assert.equal(P.buscarReparacion('').length, REPARACIONES.length);
});
test('catálogo completo y coherente', () => {
  const vistos = new Set();
  for (const x of TIPOS) {
    assert.ok(!vistos.has(x.id)); vistos.add(x.id);
    assert.ok(AMBIENTES.includes(x.z) && x.t.length);
    for (const t of x.t) assert.ok(P.partes(t.cada) && t.dif >= 1 && t.dif <= 4 && t.min > 0 && t.pasos.length >= 3 && t.porque, `${x.id}/${t.id}`);
  }
});
