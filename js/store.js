// Datos, según dónde corre: base compartida (publicada en Claude), cuentas en Firebase (js/config.js), servidor local (npm start) o este navegador.
import { NUBE } from './config.js';
import * as nube from './nube.js';
// T tiene todo lo de la cuenta; S muestra solo lo de la vivienda elegida.
// La primera vivienda es el registro casa/casa y lo suyo no lleva marca. Las demás son casa/<id>, y lo suyo lleva viv: <id>.
const T = { items: [], log: [], compras: [], casa: [], vence: [], listas: [], arreglos: [], presus: [] };
const COLS = Object.keys(T), CLAVE = 'casa:v1:';
export const S = {};
let elegida = ''; try { elegida = localStorage.getItem('casa:viv') || ''; } catch { /* sin permiso: la primera */ }
const vivDe = (c, x) => (c === 'casa' ? (x.id === 'casa' ? '' : x.id) : x.viv || '');
// Las listas tienen id fijo, así que en las otras viviendas va con prefijo.
const pre = (c, viv) => (c === 'listas' && viv ? viv + '--' : '');
export const datosDe = (viv, c) => T[c].filter(x => vivDe(c, x) === viv).map(x => (pre(c, viv) ? { ...x, id: x.id.slice(viv.length + 2) } : x));
export function viviendas() {
  const otras = T.casa.filter(x => x.id !== 'casa').sort((a, b) => (a.id < b.id ? -1 : 1)), una = T.casa.find(x => x.id === 'casa');
  const hay = una || !otras.length || COLS.some(c => T[c].some(x => vivDe(c, x) === ''));
  return [...(hay ? [{ id: 'casa', ...una, viv: '' }] : []), ...otras.map(x => ({ ...x, viv: x.id }))];
}
export function activa() { const v = viviendas(); return (v.find(x => x.viv === elegida) || v[0]).viv; }
const memo = {};
for (const c of COLS) Object.defineProperty(S, c, { enumerable: true, get() {
  const v = activa(), m = memo[c];
  return m && m.de === T[c] && m.v === v ? m.r : (memo[c] = { de: T[c], v, r: datosDe(v, c) }).r;
} });
export function elegir(viv) { elegida = viv; try { localStorage.setItem('casa:viv', viv); } catch { /* vale hasta recargar */ } avisar(); }
let db = null, api = false, cuentas = false, ultima = 0, pendientes = 0, version = 0, avisar = () => {}, fallo = () => {};
const cola = {};
let alEstado = () => {};

// Con cuentas, cada cambio queda anotado en el dispositivo hasta que el servidor lo confirma.
// Así no se pierde sin señal ni al recargar. Va por usuario: 'casa:pend:<uid>' y 'casa:copia:<uid>'.
const caja = (k, uid = nube.sesion()?.uid) => `casa:${k}:${uid}`;
let pendMem = {}, enviando = false;
const leerPend = () => { try { return JSON.parse(localStorage.getItem(caja('pend'))) || pendMem; } catch { return pendMem; } };
const fijarPend = o => { pendMem = o; try { if (Object.keys(o).length) localStorage.setItem(caja('pend'), JSON.stringify(o)); else localStorage.removeItem(caja('pend')); } catch { /* sin espacio: queda en memoria */ } };
const copiar = () => { try { localStorage.setItem(caja('copia'), JSON.stringify(T)); } catch { /* sin espacio */ } };
const olvidar = uid => { pendMem = {}; for (const k of ['pend', 'copia']) localStorage.removeItem(caja(k, uid)); };
export const sinGuardar = () => (cuentas && nube.sesion() ? Object.keys(leerPend()).length : 0);

function encimar(d) {
  for (const [ruta, v] of Object.entries(leerPend())) {
    const [c, id] = ruta.split('/'); if (!COLS.includes(c)) continue;
    d[c] = (d[c] || []).filter(x => x.id !== id); if (v) d[c].push({ ...v, id });
  }
  return d;
}
async function enviar() {
  const uid = nube.sesion()?.uid; let mal = null;
  const saltar = new Set();
  for (;;) {
    const o = leerPend(), ruta = Object.keys(o).find(k => !saltar.has(k));
    if (!ruta || nube.sesion()?.uid !== uid) break;
    const antes = JSON.stringify(o[ruta]);
    try {
      await nube.grabar(...ruta.split('/'), o[ruta] || undefined);
      const n = leerPend(); if (JSON.stringify(n[ruta]) === antes) { delete n[ruta]; fijarPend(n); }
    } catch (e) {
      if (e.estado === 401) { nube.salir(); return alEstado('entrar'); }
      mal = e; saltar.add(ruta);
      if (!(e.estado >= 400 && e.estado < 429)) break; // sin señal o servidor caído: esperar. Un registro rechazado no frena al resto.
    }
  }
  alEstado(mal ? (mal.estado >= 400 && mal.estado < 429 ? 'rechazado' : 'pendiente') : 'aldia');
}
async function vaciar() {
  if (enviando || !nube.sesion() || !sinGuardar()) return;
  enviando = true;
  try { await (navigator.locks ? navigator.locks.request('casa-guardar', enviar) : enviar()); } finally { enviando = false; }
}

const llamar = async (ruta, op) => {
  const r = await fetch(ruta, op);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
};

// Trae lo que haya cambiado otro dispositivo, salvo que haya algo propio a medio guardar.
async function refrescar() {
  if (cuentas) await vaciar();
  if (document.hidden || pendientes || (cuentas && (!nube.sesion() || sinGuardar() || Date.now() - ultima < 30000))) return;
  const v = version; ultima = Date.now();
  try {
    const d = cuentas ? await nube.leer(COLS) : await llamar('api/datos');
    if (pendientes || v !== version) return;
    if (cuentas) alEstado('aldia');
    let cambio = false;
    for (const c of COLS) if (JSON.stringify(d[c]) !== JSON.stringify(T[c])) { T[c] = d[c]; cambio = true; }
    if (cuentas) copiar();
    if (cambio) avisar();
  } catch { /* se reintenta solo */ }
}

export async function abrir(alCambiar, alFallar, estado) {
  avisar = alCambiar; fallo = alFallar; alEstado = estado;
  if (window.claude?.use) {
    const lento = setTimeout(() => alEstado('lento'), 10000);
    try { db = await window.claude.use('db'); } catch { db = null; }
    if (db) {
      const listas = new Set();
      for (const c of COLS) db.collection(c).onSnapshot(s => {
        T[c] = s.docs.map(d => ({ ...d.data(), id: d.id }));
        if (!s.metadata?.fromCache) listas.add(c);
        if (listas.size === COLS.length) { clearTimeout(lento); alEstado('listo'); }
        avisar();
      }, () => { clearTimeout(lento); alEstado('caido'); });
      return;
    }
    clearTimeout(lento);
  } else if (NUBE) {
    cuentas = true;
    if (!nube.sesion()) return alEstado('entrar');
    let sinRed = false;
    try { Object.assign(T, encimar(await nube.leer(COLS))); copiar(); ultima = Date.now(); } catch (e) {
      if (e.estado === 401) { nube.salir(); return alEstado('entrar'); }
      let copia = null; try { copia = JSON.parse(localStorage.getItem(caja('copia'))); } catch { /* sin copia */ }
      if (!copia) return alEstado('caido');
      Object.assign(T, encimar(copia)); sinRed = true;
    }
    // Al volver a la app y cada 5 minutos: la cuota gratuita se cobra por lectura.
    setInterval(refrescar, 300000);
    setInterval(() => { if (sinGuardar()) vaciar(); }, 20000);
    addEventListener('online', () => { ultima = 0; refrescar(); });
    document.addEventListener('visibilitychange', refrescar);
    // Otra pestaña cerró la sesión o entró con otra cuenta: no mezclar casas.
    const uid = nube.sesion().uid;
    addEventListener('storage', e => { if (e.key === 'casa:sesion' && JSON.parse(e.newValue)?.uid !== uid) location.reload(); });
    alEstado('listo'); if (sinRed) alEstado('sinred');
    vaciar(); return;
  } else {
    let d = null;
    try { d = await llamar('api/datos'); } catch { /* sin servidor: archivos estáticos */ }
    if (d) {
      api = true;
      for (const c of COLS) T[c] = d[c] || [];
      setInterval(refrescar, 8000);
      document.addEventListener('visibilitychange', refrescar);
      alEstado('listo');
      return;
    }
  }
  for (const c of COLS) try { T[c] = JSON.parse(localStorage.getItem(CLAVE + c)) || []; } catch { T[c] = []; }
  addEventListener('storage', e => {
    const c = e.key?.startsWith(CLAVE) && e.key.slice(CLAVE.length);
    if (c in T) { try { T[c] = JSON.parse(e.newValue) || []; } catch { return; } avisar(); }
  });
  alEstado(window.claude?.use ? 'local' : 'listo');
  avisar();
}

// ¿Los datos están solo en este navegador?
export const soloAca = () => !db && !api && !cuentas;
export const usuario = () => (cuentas && nube.sesion()?.email) || '';
export async function cerrarSesion() {
  await vaciar();
  const n = sinGuardar(), uid = nube.sesion()?.uid;
  if (n && !confirm(`Hay ${n} ${n === 1 ? 'cambio' : 'cambios'} sin guardar y se ${n === 1 ? 'va' : 'van'} a perder. ¿Cerrar sesión igual?`)) return;
  olvidar(uid); nube.salir(); location.reload();
}
export async function borrarCuenta(clave) { const uid = nube.sesion().uid; await nube.borrarCuenta(clave, COLS); olvidar(uid); }

export const respaldo = () => JSON.stringify({ app: 'casa-al-dia', fecha: new Date().toISOString(), datos: T });
// Suma lo del respaldo; si algo ya existe, gana el respaldo. Revisa todo antes de escribir nada.
export function restaurar(texto) {
  const d = JSON.parse(texto)?.datos, lista = [];
  if (!d) throw new Error('sin datos');
  for (const c of COLS) for (const x of d[c] || []) {
    if (!x || typeof x !== 'object' || !/^[\w-]{1,60}$/.test(x.id)) throw new Error('dañado');
    if (c === 'items' && (typeof x.nombre !== 'string' || typeof x.tipo !== 'string')) throw new Error('dañado');
    lista.push([c, x]);
  }
  for (const [c, x] of lista) crudo(c, x);
  return (d.items || []).length;
}

function escribir(c, id, hacer) {
  if (db) {
    const ruta = `${c}/${id}`;
    cola[ruta] = (cola[ruta] || Promise.resolve()).then(() => hacer(db.doc(ruta))).catch(e => fallo(e));
  } else if (cuentas) {
    const o = leerPend(); version++;
    hacer({ set: v => { o[`${c}/${id}`] = v; }, delete: () => { o[`${c}/${id}`] = null; } });
    fijarPend(o); copiar(); vaciar();
  } else if (api) {
    const ruta = `api/datos/${c}/${id}`;
    pendientes++; version++;
    const r = { set: v => llamar(ruta, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }), delete: () => llamar(ruta, { method: 'DELETE' }) };
    cola[ruta] = (cola[ruta] || Promise.resolve()).then(() => hacer(r)).catch(e => fallo(e)).finally(() => pendientes--);
  } else {
    try { localStorage.setItem(CLAVE + c, JSON.stringify(T[c])); } catch (e) { fallo(e); }
  }
  avisar();
}

function crudo(c, doc) {
  const { id, ...cuerpo } = doc;
  T[c] = T[c].some(x => x.id === id) ? T[c].map(x => (x.id === id ? doc : x)) : [...T[c], doc];
  escribir(c, id, r => r.set(cuerpo));
}
function quitar(c, id) {
  T[c] = T[c].filter(x => x.id !== id);
  escribir(c, id, r => r.delete());
}
const marcar = (x, viv) => { const { viv: _, ...r } = x; return viv ? { ...r, viv } : r; };
// Lo que se guarda y se borra es siempre de la vivienda elegida.
export function poner(c, doc) { const v = activa(); crudo(c, c === 'casa' ? doc : { ...marcar(doc, v), id: pre(c, v) + doc.id }); }
export const sacar = (c, id) => quitar(c, pre(c, activa()) + id);

export function crearVivienda(datos) {
  const una = viviendas()[0], id = 'v' + nuevoId();
  if (!T.casa.some(x => x.id === una.id)) crudo('casa', { id: 'casa' }); // si no, al sumar otra la primera dejaría de existir
  crudo('casa', { ...datos, id }); elegir(id);
}
// Borra la vivienda con todo lo suyo. Devuelve cómo deshacerlo.
export function borrarVivienda(viv) {
  const l = COLS.flatMap(c => T[c].filter(x => vivDe(c, x) === viv).map(x => [c, x]));
  for (const [c, x] of l) quitar(c, x.id);
  elegir(viviendas()[0].viv);
  return () => { for (const [c, x] of l) crudo(c, x); elegir(viv); };
}
// Pasa un elemento a otra vivienda, con su historial y sus arreglos pendientes.
export function mover(id, viv, amb) {
  const l = [['items', T.items.find(x => x.id === id)], ...T.log.filter(x => x.item === id).map(x => ['log', x]), ...T.arreglos.filter(x => x.tarea?.startsWith(id + '|')).map(x => ['arreglos', x])];
  for (const [c, x] of l) crudo(c, marcar(c === 'items' ? { ...x, amb } : x, viv));
  return () => { for (const [c, x] of l) crudo(c, x); };
}
export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
