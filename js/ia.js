// Claude, por la página publicada o por el servidor local con credenciales. Sin eso, la app usa su catálogo.
import { TIPOS, TIPO } from './catalogo.js';
let sample = null;
export const ia = { ok: false, fotos: false };

export async function iniciarIA(alListo) {
  if (!window.claude?.use) {
    try { ia.ok = ia.fotos = !!(await (await fetch('api/datos')).json()).ia; } catch { /* sin servidor */ }
    if (ia.ok) alListo();
    return;
  }
  try {
    sample = await window.claude.use('sample');
    if (!sample) return;
    ia.ok = true;
    ia.fotos = !!(await sample.limits())?.images;
  } catch { /* sin IA */ }
  alListo();
}

// Achica la foto antes de mandarla. No se guarda en ningún lado.
async function achicar(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const f = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * f; c.height = img.height * f;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('foto'))), 'image/jpeg', .85));
  } finally { URL.revokeObjectURL(url); }
}

const base64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = no; f.readAsDataURL(b); });

const pedir = async (tipo, texto, fotos) => {
  const images = await Promise.all([...fotos].slice(0, 4).map(achicar));
  if (!sample) {
    const r = await fetch('api/claude', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tipo, texto, fotos: await Promise.all(images.map(base64)) }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  return sample.json(texto, images.length ? { images } : {});
};
const txt = (v, n = 300) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
const lista = v => (Array.isArray(v) ? v : []);

export async function reconocer(descripcion, fotos, ambientes, ambPara) {
  const r = await pedir('reconocer', `Identificá qué cosas de una casa necesitan mantenimiento, según las fotos y la descripción.
Descripción: ${JSON.stringify(descripcion)}
Tipos válidos (id: nombre): ${TIPOS.map(x => `${x.id}: ${x.n}`).join('; ')}.
Ambientes válidos: ${JSON.stringify(ambientes.map(a => a.n))}.
Incluí solo lo que se ve o se menciona; no supongas. Si algo no entra en ningún tipo, usá "otro". Si se lee marca o modelo, ponelo.
Respondé solo JSON: [{"tipo":"id","nombre":"nombre corto en español","amb":"ambiente","marca":""}]`, fotos);
  return lista(r).slice(0, 40).map(x => {
    const tipo = TIPO[x?.tipo] ? x.tipo : 'otro';
    return { tipo, nombre: txt(x?.nombre, 60) || TIPO[tipo]?.n || 'Otro', amb: ambientes.find(a => a.n === x?.amb)?.id || ambPara(tipo), marca: txt(x?.marca, 80) };
  });
}

export async function diagnosticar(problema, fotos) {
  const r = await pedir('falla', `Sos un técnico de mantenimiento del hogar, prudente y concreto. Problema: ${JSON.stringify(problema)}
Armá una guía breve en español rioplatense. Si involucra gas, tablero eléctrico, estructura o altura peligrosa, dificultad 4 y los pasos son solo qué cortar, qué mirar y a quién llamar.
Respondé solo JSON: {"titulo":"","porque":"causa más probable y qué tan seguro estás","pasos":["máximo 7"],"materiales":[{"nombre":"","cantidad":""}],"herramientas":[""],"dificultad":1,"minutos":30,"ojo":"riesgo principal"}
dificultad: 1 fácil, 2 media, 3 difícil, 4 profesional.`, fotos);
  if (!lista(r?.pasos).length) throw new Error('vacío');
  return {
    id: 'ia', i: 'sparkles', ia: true, cada: '', mes: 0, titulo: txt(r.titulo, 90) || 'Guía', porque: txt(r.porque, 500),
    pasos: lista(r.pasos).map(x => txt(x, 400)).filter(Boolean).slice(0, 10),
    mat: lista(r.materiales).map(m => [txt(m?.nombre, 80), txt(m?.cantidad, 40)]).filter(m => m[0]).slice(0, 12),
    h: lista(r.herramientas).map(x => txt(x, 60)).filter(Boolean).slice(0, 12),
    dif: Math.min(4, Math.max(1, Math.round(+r.dificultad) || 2)), min: Math.max(0, Math.round(+r.minutos) || 0), ojo: txt(r.ojo, 400),
  };
}
