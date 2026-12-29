// Datos, según dónde corre: base compartida (publicada en Claude), servidor local (npm start) o este navegador.
export const S = { items: [], log: [], compras: [], casa: [], vence: [], listas: [] };
const COLS = Object.keys(S), CLAVE = 'casa:v1:';
let db = null, api = false, pendientes = 0, version = 0, avisar = () => {}, fallo = () => {};
const cola = {};

const llamar = async (ruta, op) => {
  const r = await fetch(ruta, op);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
};

// Trae lo que haya cambiado otro dispositivo, salvo que haya algo propio a medio guardar.
async function refrescar() {
  if (document.hidden || pendientes) return;
  const v = version;
  try {
    const d = await llamar('api/datos');
    if (pendientes || v !== version) return;
    let cambio = false;
    for (const c of COLS) if (JSON.stringify(d[c]) !== JSON.stringify(S[c])) { S[c] = d[c]; cambio = true; }
    if (cambio) avisar();
  } catch { /* se reintenta solo */ }
}

export async function abrir(alCambiar, alFallar, alEstado) {
  avisar = alCambiar; fallo = alFallar;
  if (window.claude?.use) {
    const lento = setTimeout(() => alEstado('lento'), 10000);
    try { db = await window.claude.use('db'); } catch { db = null; }
    if (db) {
      const listas = new Set();
      for (const c of COLS) db.collection(c).onSnapshot(s => {
        S[c] = s.docs.map(d => ({ ...d.data(), id: d.id }));
        if (!s.metadata?.fromCache) listas.add(c);
        if (listas.size === COLS.length) { clearTimeout(lento); alEstado('listo'); }
        avisar();
      }, () => { clearTimeout(lento); alEstado('caido'); });
      return;
    }
    clearTimeout(lento);
  } else {
    let d = null;
    try { d = await llamar('api/datos'); } catch { /* sin servidor: archivos estáticos */ }
    if (d) {
      api = true;
      for (const c of COLS) S[c] = d[c] || [];
      setInterval(refrescar, 8000);
      document.addEventListener('visibilitychange', refrescar);
      alEstado('listo');
      return;
    }
  }
  for (const c of COLS) try { S[c] = JSON.parse(localStorage.getItem(CLAVE + c)) || []; } catch { S[c] = []; }
  addEventListener('storage', e => {
    const c = e.key?.startsWith(CLAVE) && e.key.slice(CLAVE.length);
    if (c in S) { try { S[c] = JSON.parse(e.newValue) || []; } catch { return; } avisar(); }
  });
  alEstado(window.claude?.use ? 'local' : 'listo');
  avisar();
}

function escribir(c, id, hacer) {
  if (db) {
    const ruta = `${c}/${id}`;
    cola[ruta] = (cola[ruta] || Promise.resolve()).then(() => hacer(db.doc(ruta))).catch(e => fallo(e));
  } else if (api) {
    const ruta = `api/datos/${c}/${id}`;
    pendientes++; version++;
    const r = { set: v => llamar(ruta, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }), delete: () => llamar(ruta, { method: 'DELETE' }) };
    cola[ruta] = (cola[ruta] || Promise.resolve()).then(() => hacer(r)).catch(e => fallo(e)).finally(() => pendientes--);
  } else {
    try { localStorage.setItem(CLAVE + c, JSON.stringify(S[c])); } catch (e) { fallo(e); }
  }
  avisar();
}

export function poner(c, doc) {
  const { id, ...cuerpo } = doc;
  S[c] = S[c].some(x => x.id === id) ? S[c].map(x => (x.id === id ? doc : x)) : [...S[c], doc];
  escribir(c, id, r => r.set(cuerpo));
}
export function sacar(c, id) {
  S[c] = S[c].filter(x => x.id !== id);
  escribir(c, id, r => r.delete());
}
export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
