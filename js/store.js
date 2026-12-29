// Datos: base compartida si la página corre publicada en Claude; si no, este navegador.
export const S = { items: [], log: [], compras: [], casa: [] };
const COLS = Object.keys(S), CLAVE = 'casa:v1:';
let db = null, avisar = () => {}, fallo = () => {};
const cola = {};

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
