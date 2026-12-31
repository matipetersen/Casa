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

// Primer día elegido (6 = sábado) desde una fecha, inclusive.
const proximo = (s, dia = 6) => masDias(s, (dia - fecha(s).getDay() + 7) % 7);

// Primer día elegido del próximo mes ideal, a partir de una fecha.
export function temporada(mes, norte, desde, dia = 6) {
  const m = norte ? (mes + 5) % 12 : mes - 1, d = fecha(desde);
  if (d.getMonth() === m) return proximo(desde, dia);
  return proximo(iso(new Date(d.getFullYear() + (m < d.getMonth() ? 1 : 0), m, 1)), dia);
}

// Reparte lo nuevo en el día elegido, hasta `max` por semana. Seguridad va esta semana; lo estacional, a su mes.
export function primera(t, ocupados, norte, desde, { dia = 6, max = 2 } = {}) {
  if (t.mes) return temporada(t.mes, norte, desde, dia);
  if (!enTemporada(t, desde, norte)) return alTemporada(t, desde, norte);
  if (t.urge && t.dif < 4) return masDias(desde, 2);
  let s = proximo(desde, dia);
  while ((ocupados[s] || 0) >= max) s = masDias(s, 7);
  ocupados[s] = (ocupados[s] || 0) + 1;
  return s;
}

// Reacomoda lo atrasado y, con `todo`, también los próximos 90 días. Nada se adelanta a una semana anterior.
// Lo de seguridad va primero, y si no está atrasado no se toca. Lo de cada dos semanas o menos no ocupa lugar. Devuelve solo lo que cambia.
export function repartir(ts, h, norte, { dia = 6, max = 2, todo = false } = {}) {
  const seguido = t => { const p = partes(t.cada); return p?.u === 'd' && p.n <= 14; };
  const mueve = t => t.prox < h || (todo && !t.urge && !seguido(t) && dias(h, t.prox) <= 90), usado = {}, r = [];
  for (const t of ts) if (!mueve(t) && !seguido(t)) usado[lunes(t.prox)] = (usado[lunes(t.prox)] || 0) + 1;
  for (const t of ts.filter(mueve).sort((a, b) => b.urge - a.urge || (a.prox < b.prox ? -1 : a.prox > b.prox ? 1 : 0))) {
    const sem = lunes(t.prox); let s = proximo(sem > h ? sem : h, dia);
    if (!enTemporada(t, s, norte)) s = proximo(alTemporada(t, s, norte), dia);
    else if (t.urge && t.prox < h) s = masDias(h, 2) < s ? masDias(h, 2) : s;
    else if (!seguido(t)) while ((usado[lunes(s)] || 0) >= max && enTemporada(t, masDias(s, 7), norte)) s = masDias(s, 7);
    if (!seguido(t)) usado[lunes(s)] = (usado[lunes(s)] || 0) + 1;
    if (s !== t.prox) r.push({ t, prox: s });
  }
  return r;
}

// ¿Cae dentro de la temporada de la tarea? temp está en meses del hemisferio sur.
export function enTemporada(t, f, norte) {
  if (!t.temp) return true;
  const [a, b] = t.temp.map(m => (norte ? (m + 5) % 12 : m - 1)), m = fecha(f).getMonth();
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
}
export function alTemporada(t, f, norte) {
  if (enTemporada(t, f, norte)) return f;
  const m = norte ? (t.temp[0] + 5) % 12 : t.temp[0] - 1, d = fecha(f);
  return iso(new Date(d.getFullYear() + (m < d.getMonth() ? 1 : 0), m, 1));
}

// Kilómetros estimados en una fecha, según el último dato y el uso mensual.
export const kmEn = (item, f) => (item.km > 0 ? Math.round(item.km + (item.kmMes || 0) * dias(item.kmFecha, f) / 30.44) : 0);
function porKm(item, meta, prox) {
  if (!meta || !(item.km > 0)) return prox;
  if (kmEn(item, item.kmFecha) >= meta) return item.kmFecha < prox ? item.kmFecha : prox;
  if (!(item.kmMes > 0)) return prox;
  const f = masDias(item.kmFecha, Math.min(36500, Math.floor((meta - item.km) / item.kmMes * 30.44)));
  return f < prox ? f : prox;
}

export function siguiente(t, hecha, norte) {
  const p = partes(t.cada);
  if (t.mes && p?.u === 'm' && p.n % 12 === 0) return temporada(t.mes, norte, masDias(hecha, p.n / 12 * 365 - 185));
  return alTemporada(t, sumar(hecha, t.cada), norte);
}

export function ocurrencias(prox, cada, hasta) {
  const r = [];
  for (let k = 0, f = prox; f <= hasta && k < 400; f = sumar(prox, cada, ++k)) { r.push(f); if (!partes(cada)) break; }
  return r;
}

export function tareasDe(item) {
  const base = (TIPO[item.tipo]?.t || []).map(t => ({ ...t }));
  const propias = (item.extra || []).map(e => ({ dif: 1, min: 0, porque: '', pasos: [], mat: [], h: [], ojo: '', mes: 0, ...e, propia: true, temp: null, km: 0 }));
  return [...base, ...propias].map(t => {
    const p = item.plan?.[t.id] || {};
    return { ...t, cada: p.cada || t.cada, mes: p.cada && p.cada !== t.cada ? 0 : t.mes, km: p.km || t.km, kmProx: p.kmProx || 0, prox: p.prox ? porKm(item, p.kmProx, p.prox) : '', on: p.on !== false && !!p.prox, item };
  });
}

export const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabras = s => plano(s).split(/[^a-z0-9]+/).filter(Boolean);
const igual = (a, b) => a === b || a === b + 's' || a === b + 'es';

const GENERICAS = new Set(('agua bano gas luz filtro madera exterior frente electrico electricidad plantas muebles central solar patio llave cinta junta juntas caneria reserva balanceado tiro estufa pozo camara losa automatico enrollar cortina incendio co deposito chapa parque piso flor pared paredes potable calefaccion natacion').split(' '));
const NUM = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
const CONTABLES = new Set(['aire', 'calefactor', 'detector', 'matafuego']);

// "2 aires, termotanque y pileta" → lista de elementos del catálogo.
export function detectar(texto) {
  const w = palabras(plano(texto).replace(/(termotanque|calefon|termo)(e?s)? solar(es)?/g, 'termosolar')), r = [];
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

// Lo que toca cada día entre dos fechas, para el calendario y el correo. Lo atrasado va al primer día.
export function agenda(items, vence, desde, hasta, norte) {
  const r = {}, sumar1 = (f, x) => (r[f] ||= []).push(x);
  for (const i of items) {
    for (const t of tareasDe(i)) if (t.on) for (const f of ocurrencias(t.prox < desde ? desde : t.prox, t.cada, hasta)) if (enTemporada(t, f, norte)) sumar1(f, { titulo: t.titulo, de: i.nombre, dif: t.dif, tarde: t.prox < desde && f === desde });
  }
  for (const v of [...vence, ...items.filter(i => i.garantia).map(i => ({ n: `Garantía: ${i.nombre}`, fecha: i.garantia }))]) {
    const antes = masDias(v.fecha, -30);
    if (antes >= desde && antes <= hasta) sumar1(antes, { titulo: `En 30 días vence: ${v.n}`, de: '' });
    if (v.fecha >= desde && v.fecha <= hasta) sumar1(v.fecha, { titulo: `Vence hoy: ${v.n}`, de: '' });
  }
  return Object.keys(r).sort().map(f => ({ fecha: f, cosas: r[f] }));
}

// Archivo de calendario: un evento por día, con aviso a las 9. Mismo día, mismo UID: al importarlo de nuevo se actualiza.
// nombre y viv distinguen los eventos de cada vivienda: con el mismo UID, una pisaría a la otra en el calendario.
export function ics(dias, sello, nombre = 'Casa', viv = '') {
  const e = s => s.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n'), junta = f => f.replace(/-/g, '');
  // Las líneas no pueden pasar de 75 bytes; se cortan sin partir una letra.
  const doblar = l => { let r = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { r += '\r\n '; n = 1; } r += c; n += b; } return r; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Casa al dia//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Casa al día',
    ...dias.flatMap(({ fecha: f, cosas }) => ['BEGIN:VEVENT', `UID:${f}${viv && '-' + viv}@casa-al-dia`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${junta(f)}`, `DTEND;VALUE=DATE:${junta(masDias(f, 1))}`, 'TRANSP:TRANSPARENT',
      'SUMMARY:' + e(cosas.length === 1 ? `${nombre}: ${cosas[0].titulo}` : `${nombre}: ${cosas.length} tareas`), 'DESCRIPTION:' + e(cosas.map(c => `• ${c.titulo}${c.de ? ` (${c.de})` : ''}`).join('\n')),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', 'DESCRIPTION:Casa al día', 'END:VALARM', 'END:VEVENT']),
    'END:VCALENDAR', ''].map(doblar).join('\r\n');
}

// ¿Hacerlo o pagar? Con lo que cobran y lo que salen los materiales. Sin los dos datos no opina.
export function conviene(cobran, materiales, min) {
  if (!(cobran > 0) || !(materiales >= 0)) return null;
  const ahorro = cobran - materiales;
  return { ahorro, hora: ahorro > 0 && min ? ahorro / (min / 60) : 0 };
}

// Mensaje para pedir un solo presupuesto por todo lo de un oficio.
export const pedido = cosas => `Hola, te pido presupuesto por ${cosas.length === 1 ? 'este arreglo' : 'estos arreglos, en una sola visita'}:\n\n${cosas.map((c, i) => `${i + 1}. ${c.n}${c.nota ? ` (${c.nota})` : ''}`).join('\n')}\n\n¿Cuánto saldría${cosas.length === 1 ? '' : ' todo junto'}, con materiales aparte, y cuándo podrías venir?`;

// Revisar un presupuesto ajeno. No hay tabla de precios: compara con la tienda, con otros presupuestos y con la referencia que cargue la persona.
export const ESCRITO = [['trabajo', 'Qué incluye el trabajo, punto por punto'], ['materiales', 'Materiales con marca y cantidad'], ['plazo', 'Cuándo empieza y cuándo termina'], ['garantia', 'Garantía, y qué cubre'], ['imprevistos', 'Qué pasa si aparece algo más'], ['limpieza', 'Quién se lleva los escombros y limpia'], ['datos', 'Nombre, CUIT o documento, y matrícula si es gas o luz']];
const PIDE = { trabajo: '¿Qué incluye exactamente, y qué no?', materiales: '¿Qué materiales son, de qué marca, cuánta cantidad y a qué precio?', plazo: '¿Cuándo empezarías y cuántos días lleva?', garantia: '¿Qué garantía das y qué cubre?', imprevistos: 'Si aparece algo no previsto, ¿me avisás el costo antes de hacerlo?', limpieza: '¿Incluye retirar escombros y dejar limpio?', datos: '¿Me pasás tu nombre completo, CUIT y matrícula, si el trabajo la lleva?' };
const pesos = v => `$ ${Math.round(v).toLocaleString('es-AR')}`;
export function revisar(o) {
  if (!(o.total > 0)) return null;
  const k = 1 + (o.extra || 0) / 100, total = o.total * k, propio = o.modo === 'y', cobra = o.modo === 'd' ? (o.mat || 0) * k : 0, falta = propio && !o.tienda;
  const mano = propio ? total : cobra ? total - cobra : o.modo === 's' && o.tienda ? total - o.tienda : 0;
  const dias = (o.dias || 0) * (o.gente || 1), porDia = mano > 0 && dias ? mano / dias : 0, avisos = [];
  const material = propio ? 0 : cobra || o.tienda || 0;
  if (cobra > total || (o.modo === 's' && o.tienda > total)) avisos.push('Los materiales dan más que el total. Revisá los números, o preguntá qué materiales va a usar.');
  if (cobra && o.tienda && cobra > o.tienda * 1.2) avisos.push(`Los materiales te los cobra ${pesos(cobra - o.tienda)} más que en la tienda (${Math.round((cobra / o.tienda - 1) * 100)} %). Algo por ir a comprar y traer es normal; si es mucho, ofrecé comprarlos vos.`);
  if (o.ref && porDia) {
    const d = Math.round((porDia / o.ref - 1) * 100);
    avisos.push(d > 25 ? `La mano de obra está ${d} % arriba de tu referencia. Puede tener motivo (urgencia, altura, riesgo, viaje): preguntalo.` : d < -25 ? `La mano de obra está ${-d} % abajo de tu referencia. Fijate que no falte algo en el presupuesto.` : 'La mano de obra está cerca de tu referencia.');
  }
  if (o.adelanto > total) avisos.push('El adelanto es más que el total. Revisá los números.');
  else if (o.adelanto && propio) avisos.push('Te pide adelanto y los materiales los comprás vos. Mejor pagar por avance.');
  else if (o.adelanto && (material ? o.adelanto > material * 1.1 : o.adelanto > total / 2)) avisos.push(`El adelanto es el ${Math.round(o.adelanto / total * 100)} % del total${material ? ' y pasa lo que cuestan los materiales' : ''}. Ofrecé pagar los materiales al empezar y el resto por avance, con una parte al terminar.`);
  if (!porDia && !avisos.length) avisos.push('Con los días de trabajo y el precio de los materiales se puede ver cuánto te cobra la mano de obra.');
  return { costo: total + (propio ? o.tienda || 0 : 0), mano, porDia, falta, avisos, preguntas: ESCRITO.filter(([c]) => !o.ok.includes(c) && !(c === 'materiales' && propio)).map(([c]) => PIDE[c]) };
}
export const consulta = o => { const a = revisar(o); return `Hola${o.quien ? ` ${o.quien}` : ''}, gracias por el presupuesto${o.trabajo ? ` de ${o.trabajo.toLowerCase()}` : ''}. Antes de confirmar:\n\n${(a?.preguntas || []).map(x => `- ${x}`).join('\n')}\n\n¿Me lo pasás por escrito?`; };
export function comparar(os) {
  const filas = os.map(o => ({ o, a: revisar(o) })).sort((x, y) => x.a.falta - y.a.falta || x.a.costo - y.a.costo), base = filas[0].a.costo, ok = filas.filter(f => !f.a.falta);
  for (const f of ok) { f.mas = Math.round(f.a.costo - base); f.pct = Math.round((f.a.costo / base - 1) * 100); }
  const nota = os.length === 1 ? 'Con uno solo no se sabe si es caro. Pedí dos más por el mismo trabajo, con la misma lista.'
    : ok.length > 1 && ok[1].a.costo > ok[0].a.costo * 1.3 ? 'El más bajo está muy por debajo del resto. Antes de elegirlo, fijate que incluya lo mismo.'
      : 'El más bajo conviene solo si incluye lo mismo que los demás.';
  return { filas, nota };
}

// Consumo de luz por aparato. fac: { total, kwh, meses } de la última factura; sin ella, solo kWh.
export function consumo(lista, fac = {}) {
  const precio = fac.total > 0 && fac.kwh > 0 ? fac.total / fac.kwh : 0, mes = fac.kwh > 0 ? fac.kwh / (fac.meses || 1) : 0;
  const filas = lista.map(a => ({ a, kwh: a.w * a.h * a.d / 1000 })).sort((x, y) => y.kwh - x.kwh), suma = filas.reduce((s, f) => s + f.kwh, 0);
  for (const f of filas) { f.plata = f.kwh * precio; f.hora = a1(f.a) * precio; f.pct = mes || suma ? Math.round(f.kwh / (mes || suma) * 100) : 0; }
  return { filas, suma, precio, mes };
}
const a1 = a => a.w * a.d / 1000; // kWh por mes de una hora diaria

// Textos de alquiler, para copiar y mandar.
export const aviso = o => `Hola${o.a ? ` ${o.a}` : ''}. Te escribo por ${o.dir ? `el alquiler de ${o.dir}` : 'la casa que alquilo'}.\n\n${o.que}${o.desde ? `\nPasa desde el ${o.desde}.` : ''}${o.urge ? '\nEs urgente porque puede haber riesgo o empeorar el daño.' : ''}\n\nTe mando fotos. ${o.urge ? '¿Lo resolvés hoy, o me autorizás a llamar a alguien y que quede a tu cargo?' : '¿Cuándo pueden venir a verlo y arreglarlo?'} Contestame por acá, así queda por escrito.`;
export function acta(cual, o, ambientes, antes) {
  const l = [`ACTA DE ${cual === 'salida' ? 'DEVOLUCIÓN' : 'ENTREGA'} DE VIVIENDA`, '', `Dirección: ${o.dir || '________'}`, `Fecha: ${o.fecha || '________'}`, `Entrega: ${(cual === 'salida' ? o.inq : o.due) || '________'}`, `Recibe: ${(cual === 'salida' ? o.due : o.inq) || '________'}`, '', 'ESTADO'];
  for (const a of ambientes) { l.push(`- ${a.n}: ${o['amb-' + a.id] || 'sin observaciones'}`); if (antes?.['amb-' + a.id]) l.push(`  Al entrar: ${antes['amb-' + a.id]}`); }
  l.push('', `Medidores: luz ${o.luz || '____'}, gas ${o.gas || '____'}, agua ${o.agua || '____'}`, `Llaves entregadas: ${o.llaves || '____'}`, '', 'Se adjuntan fotos y videos de la fecha.', '', 'Firma y aclaración de quien entrega: ________________', 'Firma y aclaración de quien recibe: ________________');
  return l.join('\n');
}
