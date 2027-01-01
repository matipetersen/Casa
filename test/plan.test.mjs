import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/plan.js';
import { TIPOS, REPARACIONES, ZONAS, USOS, PLANTILLA, posibles, REVISAR, oficio, TEMAS, APARATOS, COMUNES, JARDIN } from '../js/catalogo.js';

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
    assert.ok(ZONAS.includes(x.z) && x.t.length);
    for (const t of x.t) assert.ok(P.partes(t.cada) && t.dif >= 1 && t.dif <= 4 && t.min > 0 && t.pasos.length >= 3 && t.porque, `${x.id}/${t.id}`);
  }
});
test('las tareas de temporada se pausan fuera de época', () => {
  const t = { temp: [11, 3], cada: '7d', mes: 0 };
  assert.equal(P.siguiente(t, '2027-03-28', false), '2027-11-01');
  assert.equal(P.siguiente(t, '2027-01-10', false), '2027-01-17');
  assert.ok(P.enTemporada(t, '2027-07-01', true)); assert.ok(!P.enTemporada(t, '2027-01-01', true));
});
test('lo estacional de cada dos años respeta mes y separación', () => {
  assert.equal(P.siguiente({ mes: 9, cada: '24m' }, '2027-09-04', false).slice(0, 7), '2029-09');
  assert.equal(P.siguiente({ mes: 9, cada: '24m' }, '2027-10-20', false).slice(0, 7), '2029-09');
});
test('por kilómetros o por fecha, lo que llegue antes', () => {
  const it = km => ({ tipo: 'auto', km: 60000, kmMes: 1000, kmFecha: '2027-01-01', plan: { aceite: { prox: '2027-12-01', kmProx: km } } });
  const f = i => P.tareasDe(i).find(t => t.id === 'aceite').prox;
  assert.equal(f(it(63000)).slice(0, 7), '2027-04');
  assert.equal(f(it(90000)), '2027-12-01');
  assert.equal(f(it(59000)), '2027-01-01');
  assert.equal(f({ ...it(63000), km: 0 }), '2027-12-01');
});
test('distingue aparatos parecidos', () => {
  const ids = s => P.detectar(s).map(x => x.tipo).sort();
  assert.deepEqual(ids('termotanque solar, freezer, alarma y auto'), ['alarma', 'auto', 'freezer', 'termosolar']);
  assert.deepEqual(ids('portón automático'), ['porton']);
  assert.equal(P.buscarReparacion('el lavarropas no desagota')[0].id, 'r-lavarropas');
  assert.equal(P.buscarReparacion('la heladera no enfría')[0].id, 'r-heladera');
  assert.equal(P.buscarReparacion('el aire no enciende')[0].id, 'r-airenoprende');
});
test('cada uso de ambiente ofrece elementos, sin repetir', () => {
  for (const u of USOS) { const p = posibles(u).map(x => x.id); assert.ok(p.length, u); assert.equal(new Set(p).size, p.length, u); }
  for (const p of Object.values(PLANTILLA)) for (const u of p) assert.ok(USOS.includes(u));
});
test('reconoce lo que antes se cargaba a mano', () => {
  assert.deepEqual(['fumigacion', 'pecera', 'instrumentos de musica', 'Plantas interiores'].map(s => P.detectar(s)[0]?.tipo), ['plagas', 'pecera', 'instrumentos', 'interior']);
});
test('agenda: atrasado al primer día, temporada y vencimientos', () => {
  const items = [{ id: 'a', tipo: 'heladera', nombre: 'Heladera', garantia: '2027-03-01', plan: { condensador: { on: true, prox: '2026-12-20' } } }, { id: 'b', tipo: 'x', nombre: 'Off', plan: {} }];
  const d = P.agenda(items, [{ n: 'VTV', fecha: '2027-01-10' }], '2027-01-01', '2027-12-31', false);
  assert.deepEqual(d.map(x => x.fecha), ['2027-01-01', '2027-01-10', '2027-01-30', '2027-03-01', '2027-07-01']);
  assert.equal(d[0].cosas[0].tarde, true); assert.match(d[1].cosas[0].titulo, /VTV/);
});
test('ics válido: escapa, dobla a 75 bytes y no repite UID', () => {
  const x = P.ics([{ fecha: '2027-12-31', cosas: [{ titulo: 'Limpiar; secar, ñandú\\' + 'é'.repeat(80), de: 'a\nb' }] }], '20270101T000000Z');
  assert.ok(x.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75));
  const u = x.replace(/\r\n /g, ''); assert.match(u, /Limpiar\\; secar\\, ñandú\\\\é{80} \(a\\nb\)/); assert.match(u, /DTEND;VALUE=DATE:20280101/);
});
test('Reparar encuentra lo nuevo', () => {
  const p = q => P.buscarReparacion(q).slice(0, 2).map(r => r.id);
  for (const [q, id] of Object.entries({ 'inodoro tapado': 'r-destapar', 'cloaca tapada': 'r-cloaca', 'wifi mesh': 'i-mesh', 'zapatilla': 'i-zapatilla', 'pasacables': 'i-pasacables', 'burlete heladera': 'i-burlete', 'colores de cables': 'i-colores', 'hdmi': 'i-hdmi', 'ordenar cables': 'i-cables', 'humedad cimientos': 'r-cimientos', 'condensacion': 'r-condensacion', 'lampara wifi': 'i-luz', 'alacena torcida': 'r-alacena', 'puerta roza': 'r-puerta', 'factura de luz cara': 'a-factura', 'quien paga el arreglo': 'q-quien', 'deposito alquiler': 'q-salir', 'ahorrar gas': 'a-calefaccion', 'víbora': 'c-vibora', 'afilar cuchillos': 'k-afilar', 'sartén de hierro oxidada': 'k-oxido', 'olla quemada': 'k-quemada', 'curar el mate': 'k-mate', 'la volturno no sube': 'k-moka', 'la bomba no tira agua': 'c-sinagua', 'abrir la quinta': 'c-abrir', 'hacer gajos': 'c-gajos', 'hormigas cortan hojas': 'c-hormigas', 'olor a gas': 'r-gas', 'pis de gato': 'r-pis', 'poca presion': 'r-presion', 'patio se inunda': 'r-patio', 'cucarachas': 'r-cucarachas', 'llave trabada': 'r-cerradura', 'pintar pared': 'i-pintar', 'cortina roller': 'i-cortina', 'caño roto': 'r-perdida', 'pulgas': 'r-pulgas', 'se cortó la luz': 'r-corte', 'microondas chispas': 'r-microondas', 'agujero de clavo': 'r-agujero', 'borde de cemento roto': 'r-cemento', 'mesa que baila': 'r-mesa', 'rechina la cama': 'r-ruido', 'bisagra chilla': 'r-ruido', 'lavarropas no desagota': 'r-lavarropas' })) assert.ok(p(q).includes(id), q + ' → ' + p(q));
});
test('toda guía que se hace en casa dice cuándo parar', () => {
  for (const r of REPARACIONES) if (r.dif < 4) assert.ok(r.llama, r.id);
  for (const x of TIPOS) for (const g of x.t) if (g.dif > 1 && g.dif < 4) assert.ok(g.llama, `${x.id}.${g.id}`);
  for (const c of Object.values(REVISAR).flat()) { const [a, b] = c.split('.'), g = b ? TIPOS.find(x => x.id === a).t.find(y => y.id === b) : REPARACIONES.find(r => r.id === c); assert.ok(g.dif === 4 || g.llama, c); }
});
test('cada elemento y guía tiene oficio', () => {
  const sin = [...TIPOS, ...REPARACIONES.filter(r => !r.info)].map(x => x.id).filter(id => oficio(id) === 'otro');
  assert.deepEqual(sin.sort(), ['alambrado', 'botiquin', 'c-vibora', 'colchon', 'cuchillos', 'express', 'gallinero', 'gato', 'hierro', 'i-mascota', 'instrumentos', 'k-afilar', 'k-moka', 'k-oxido', 'k-quemada', 'k-tabla', 'k-tijera', 'madera', 'matafuego', 'ollas', 'pecera', 'perro', 'plagas', 'r-cucarachas', 'r-fuego', 'r-hormigas', 'r-mosquitos', 'r-pelos', 'r-pis', 'r-polillas', 'r-pulgas', 'r-rascado', 'r-roedores', 'r-vidrio']);
  assert.equal(oficio('lavarropas.mangueras'), 'plomero'); assert.equal(oficio('lavarropas.filtro'), 'tecnico');
});
test('revisar presupuesto', () => {
  const o = { total: 100000, extra: 21, modo: 'd', mat: 40000, tienda: 30000, dias: 2, gente: 1, adelanto: 90000, ref: 25000, ok: ['plazo'] }, a = P.revisar(o);
  assert.equal(Math.round(a.costo), 121000); assert.equal(Math.round(a.mano), 72600); assert.equal(Math.round(a.porDia), 36300);
  assert.match(a.avisos[0], /18\.400 más.*61 %/); assert.match(a.avisos[1], /45 % arriba/); assert.match(a.avisos[2], /74 % del total/); assert.equal(a.preguntas.length, 6);
  const y = P.revisar({ total: 50000, modo: 'y', tienda: 20000, ok: [] }); assert.equal(y.costo, 70000); assert.equal(y.mano, 50000); assert.equal(y.preguntas.length, 6);
  assert.equal(P.revisar({ total: 50000, modo: 'y', ok: [] }).falta, true); assert.equal(P.revisar({ total: 0, ok: [] }), null);
  assert.equal(P.revisar({ total: 50000, modo: 's', ok: [] }).mano, 0);
  const c = P.comparar([{ id: 'a', total: 150, modo: 's', ok: [] }, { id: 'b', total: 100, modo: 's', ok: [] }]); assert.equal(c.filas[0].o.id, 'b'); assert.equal(c.filas[1].pct, 50); assert.match(c.nota, /muy por debajo/);
  assert.match(P.consulta({ ...o, quien: 'Ana', trabajo: 'Membrana' }), /^Hola Ana.*membrana/);
});
test('cuenta y pedido', () => {
  assert.deepEqual(P.conviene(60000, 15000, 90), { ahorro: 45000, hora: 30000 });
  assert.equal(P.conviene(100, 200, 60).hora, 0); assert.equal(P.conviene(0, 1, 1), null); assert.equal(P.conviene(5, NaN, 1), null);
  assert.match(P.pedido([{ n: 'A' }, { n: 'B', nota: 'x' }]), /una sola visita:\n\n1\. A\n2\. B \(x\)/);
});
test('repartir de nuevo', () => {
  const h = '2027-03-10', x = (id, prox, o = {}) => ({ id, prox, cada: '6m', urge: false, temp: null, ...o }), ver = (ts, o) => Object.fromEntries(P.repartir(ts, h, false, o).map(r => [r.t.id, r.prox]));
  const ts = [x('a', '2027-01-02'), x('b', '2027-02-06'), x('c', '2027-02-13'), x('gas', '2027-02-20', { urge: true }), x('riego', '2027-03-01', { cada: '7d' }), x('fijo', '2027-03-20'), x('lejos', '2027-09-04')];
  // Seguridad en dos días; el resto respeta lo que ya estaba y dos por semana.
  assert.deepEqual(ver(ts), { gas: '2027-03-12', riego: '2027-03-13', a: '2027-03-13', b: '2027-03-20', c: '2027-03-27' });
  assert.deepEqual(ver(ts, { dia: 0, max: 9 }), { gas: '2027-03-12', riego: '2027-03-14', a: '2027-03-14', b: '2027-03-14', c: '2027-03-14' });
  const todo = ver(ts, { dia: 0, max: 1, todo: true }); assert.equal(todo.lejos, undefined); assert.ok(todo.fijo >= '2027-03-15'); assert.equal(new Set([todo.a, todo.b, todo.c, todo.fijo]).size, 4);
  const poda = ver([x('poda', '2026-08-01', { temp: [6, 8] })]).poda; assert.ok(poda >= '2027-06-01' && poda < '2027-06-08', poda);
  // Repetirlo no cambia nada.
  const ya = ts.map(t => ({ ...t, prox: ver(ts)[t.id] || t.prox })); assert.deepEqual(P.repartir(ya, h, false), []); assert.deepEqual(P.repartir(ya, h, false, { todo: true }), []);
});
test('cada guía está en un tema y solo en uno', () => {
  const g = TEMAS.flatMap(x => x.g); assert.equal(new Set(g).size, g.length);
  assert.deepEqual([...g].sort(), REPARACIONES.map(r => r.id).sort());
  for (const r of REPARACIONES) assert.ok(r.pasos.length >= 4 && r.min > 0 && r.porque, r.id);
});
test('consumo, acta y aviso', () => {
  const r = P.consumo([{ n: 'x', w: 100, h: 5, d: 30 }, { n: 'y', w: 2000, h: 1, d: 30 }], { total: 60000, kwh: 300, meses: 2 });
  assert.equal(r.filas[0].a.n, 'y'); assert.equal(r.filas[0].kwh, 60); assert.equal(r.precio, 200); assert.equal(r.filas[0].plata, 12000); assert.equal(r.filas[0].pct, 40); assert.equal(r.filas[1].hora, 600); assert.equal(r.suma, 75);
  assert.equal(P.consumo([{ w: 1, h: 0, d: 0 }]).filas[0].pct, 0); assert.equal(P.consumo([]).suma, 0);
  for (const a of APARATOS) assert.ok(a[1] > 0 && a[2] <= 24 && a[3] <= 31 && (!a[4] || REPARACIONES.some(x => x.id === a[4])), a[0]);
  const t = P.acta('salida', { inq: 'Ana', due: 'Luis', 'amb-b': 'bien' }, [{ id: 'b', n: 'Baño' }], { 'amb-b': 'mancha' });
  assert.match(t, /DEVOLUCIÓN/); assert.match(t, /Entrega: Ana\nRecibe: Luis/); assert.match(t, /- Baño: bien\n  Al entrar: mancha/);
  assert.match(P.aviso({ que: 'Gotea', urge: true }), /urgente/); assert.doesNotMatch(P.aviso({ que: 'Gotea' }), /urgente|undefined/);
});
test('quinta: elementos, detección y calendario', () => {
  const ids = TIPOS.map(x => x.id);
  for (const l of Object.values(COMUNES)) { assert.equal(new Set(l).size, l.length); for (const x of l) assert.ok(ids.includes(x), x); }
  assert.deepEqual(Object.keys(COMUNES).sort(), Object.keys(PLANTILLA).sort());
  const d = x => P.detectar(x).map(y => y.tipo);
  for (const [q, id] of Object.entries({ 'una motosierra': 'maquinas', 'gallinas': 'gallinero', 'agua de perforación': 'pozoagua', 'garrafas': 'garrafa', 'alambrado': 'alambrado', 'canteros': 'canteros', 'sartén de hierro': 'hierro', 'cuchillos': 'cuchillos', 'ollas': 'ollas', 'licuadora': 'licuadora' })) assert.ok(d(q).includes(id), q);
  assert.equal(JARDIN.length, 12); for (const m of JARDIN) assert.ok(m.length === 3 && m.every(x => x.length > 10));
});
test('calendario: cada vivienda con su UID', () => {
  const d = [{ fecha: '2027-01-02', cosas: [{ titulo: 'x' }] }];
  assert.match(P.ics(d, 'z'), /UID:2027-01-02@casa-al-dia/); assert.match(P.ics(d, 'z', 'La quinta', 'v1'), /UID:2027-01-02-v1@casa-al-dia[\s\S]*SUMMARY:La quinta: x/);
});
