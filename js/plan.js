// Lógica pura: fechas, frecuencias y búsqueda. Sin DOM, para poder probarla.
import { TIPOS, TIPO, REPARACIONES } from './catalogo.js';

const dos = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const fecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const hoy = () => iso(new Date());
export const masDias = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
export const dias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
export const lunes = s => masDias(s, -((fecha(s).getDay() + 6) % 7));

export const partes = cada => { const m = /^(\d+)([dm])$/.exec(cada || ''); return m && +m[1] > 0 ? { n: +m[1], u: m[2] } : null; };

export function sumar(s, cada, veces = 1) {
  const p = partes(cada);
  if (!p) return s;
  if (p.u === 'd') return masDias(s, p.n * veces);
  const d = fecha(s), dia = d.getDate(), r = new Date(d.getFullYear(), d.getMonth() + p.n * veces, 1);
  r.setDate(Math.min(dia, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return iso(r);
}

export function textoCada(cada) {
  const p = partes(cada);
  if (!p) return 'Una vez';
  if (p.u === 'd') return p.n === 1 ? 'Todos los días' : p.n === 7 ? 'Cada semana' : p.n % 7 ? `Cada ${p.n} días` : `Cada ${p.n / 7} semanas`;
  if (p.n % 12 === 0) return p.n === 12 ? 'Una vez por año' : `Cada ${p.n / 12} años`;
  return p.n === 1 ? 'Todos los meses' : `Cada ${p.n} meses`;
}

const sabado = s => masDias(s, (6 - fecha(s).getDay() + 7) % 7);

// Primer sábado del próximo mes ideal, a partir de una fecha.
export function temporada(mes, norte, desde) {
  const m = norte ? (mes + 5) % 12 : mes - 1, d = fecha(desde);
  if (d.getMonth() === m) return sabado(desde);
  return sabado(iso(new Date(d.getFullYear() + (m < d.getMonth() ? 1 : 0), m, 1)));
}

// Reparte lo nuevo en fines de semana, dos por sábado. Seguridad va esta semana; lo estacional, a su mes.
export function primera(t, ocupados, norte, desde) {
  if (t.mes) return temporada(t.mes, norte, desde);
  if (t.urge && t.dif < 4) return masDias(desde, 2);
  let s = sabado(desde);
  while ((ocupados[s] || 0) >= 2) s = masDias(s, 7);
  ocupados[s] = (ocupados[s] || 0) + 1;
  return s;
}

export function siguiente(t, hecha, norte) {
  if (t.mes && t.cada === '12m') return temporada(t.mes, norte, masDias(hecha, 180));
  return sumar(hecha, t.cada);
}

export function ocurrencias(prox, cada, hasta) {
  const r = [];
  for (let k = 0, f = prox; f <= hasta && k < 400; f = sumar(prox, cada, ++k)) { r.push(f); if (!partes(cada)) break; }
  return r;
}

export function tareasDe(item) {
  const base = (TIPO[item.tipo]?.t || []).map(t => ({ ...t }));
  const propias = (item.extra || []).map(e => ({ dif: 1, min: 0, porque: '', pasos: [], mat: [], h: [], ojo: '', mes: 0, ...e, propia: true }));
  return [...base, ...propias].map(t => {
    const p = item.plan?.[t.id] || {};
    return { ...t, cada: p.cada || t.cada, mes: p.cada && p.cada !== t.cada ? 0 : t.mes, prox: p.prox || '', on: p.on !== false && !!p.prox, item };
  });
}

export const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabras = s => plano(s).split(/[^a-z0-9]+/).filter(Boolean);
const igual = (a, b) => a === b || a === b + 's' || a === b + 'es';

const GENERICAS = new Set(('agua bano gas luz filtro madera exterior frente electrico electricidad plantas muebles central solar patio llave cinta junta juntas caneria reserva balanceado tiro estufa pozo camara losa automatico enrollar cortina alarma incendio co deposito chapa parque piso flor pared paredes potable calefaccion natacion').split(' '));
const NUM = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
const CONTABLES = new Set(['aire', 'calefactor', 'detector', 'matafuego']);

// "2 aires, termotanque y pileta" → lista de elementos del catálogo.
export function detectar(texto) {
  const w = palabras(texto), r = [];
  for (const tipo of TIPOS) {
    const k = palabras(tipo.k).filter(x => !GENERICAS.has(x));
    const pos = w.findIndex(x => k.some(y => igual(x, y)));
    if (pos < 0) continue;
    const antes = w[pos - 1], n = CONTABLES.has(tipo.id) ? Math.min(5, NUM[antes] || +antes || 1) : 1;
    for (let j = 0; j < n; j++) r.push({ tipo: tipo.id, nombre: n > 1 ? `${tipo.n} ${j + 1}` : tipo.n, amb: tipo.z });
  }
  return r;
}

export function buscarReparacion(texto) {
  const w = palabras(texto).filter(x => x.length > 2);
  if (!w.length) return REPARACIONES;
  return REPARACIONES.map(r => {
    const k = [...palabras(r.k), ...palabras(r.titulo)];
    return [w.filter(x => k.some(y => igual(x, y) || (x.length > 3 && y.startsWith(x)))).length, r];
  }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
