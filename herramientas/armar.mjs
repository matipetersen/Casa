// Genera lo que sale del catálogo: el correo semanal (avisos/Codigo.gs) y la hoja para profesionales (revision/index.html).
// Con --ver no escribe: sale con error si quedaron viejos.
import { readFileSync, writeFileSync } from 'node:fs';
import { TIPOS, REPARACIONES, REVISAR, DIFICULTAD } from '../js/catalogo.js';
import { NUBE } from '../js/config.js';
const R = new URL('..', import.meta.url), leer = f => readFileSync(new URL(f, R), 'utf8');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

const plano = f => leer(f).replace(/^import .*$/gm, '').replace(/^export /gm, '');
const codigo = `// GENERADO por herramientas/armar.mjs. No editar a mano.
const Casa = (() => {
${plano('js/catalogo.js')}
${plano('js/plan.js')}
return { agenda, masDias, fecha, hoy };
})();

${leer('avisos/correo.js').replace('@@PROYECTO@@', NUBE?.proyecto || '').replace('@@PAGINA@@', 'https://matipetersen.github.io/Casa/')}`;

const guia = clave => {
  const [a, b] = clave.split('.'), tipo = TIPOS.find(x => x.id === a), g = b ? tipo?.t.find(x => x.id === b) : REPARACIONES.find(x => x.id === clave);
  if (!g) throw new Error('No existe la guía ' + clave);
  return { clave, de: tipo?.n || (clave.startsWith('i-') ? 'Instalar' : 'Reparar'), ...g };
};
const bloque = g => `<section><h3>${esc(g.titulo)}</h3><p class="de">${esc(g.de)} · ${DIFICULTAD[g.dif]} · <code>${g.clave}</code></p><p>${esc(g.porque)}</p>
${g.ojo ? `<p class="ojo"><b>Advertencia:</b> ${esc(g.ojo)}</p>` : ''}${g.tabla ? `<ul>${g.tabla.map(([n, x]) => `<li><b>${esc(n)}:</b> ${esc(x)}</li>`).join('')}</ul>` : ''}<ol>${g.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
<p class="marca">☐ Está bien &nbsp; ☐ Corregir &nbsp; ☐ No debería estar</p><p class="renglon">Corrección:</p></section>`;
const hoja = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Revisión de guías · Casa al día</title><style>
body{font:16px/1.5 Arial,sans-serif;color:#14161f;max-width:760px;margin:0 auto;padding:24px 16px}h1{color:#1b3fb5;line-height:1.15}h2{border-top:6px solid #ffd426;padding-top:12px;margin-top:48px}section{break-inside:avoid;border-bottom:1px solid #d9dbe2;padding:8px 0 20px}h3{margin:16px 0 0;font-size:19px}.de{margin:0;color:#5a5f6e;font-size:14px}.ojo{border-left:4px solid #c4261d;padding-left:12px}.marca{font-weight:700}.renglon{border-bottom:1px solid #8b90a0;padding-bottom:32px;color:#5a5f6e}@media print{h2{break-before:page}}
</style></head><body><h1>Guías para revisar</h1><p>Casa al día le explica a personas sin oficio cómo mantener su casa. Estas son las guías donde un error puede lastimar a alguien. Buscamos pasos equivocados, advertencias que faltan y cosas que un usuario no debería hacer solo.</p>
<p>Profesional: ______________________ &nbsp; Matrícula: ______________ &nbsp; Fecha: ____________</p>
${Object.entries(REVISAR).map(([q, cs]) => `<h2>Para ${q} matriculado (${cs.length})</h2>${cs.map(c => bloque(guia(c))).join('\n')}`).join('\n')}</body></html>
`;
let viejo = false;
for (const [f, x] of [['avisos/Codigo.gs', codigo], ['revision/index.html', hoja]]) {
  if (!process.argv.includes('--ver')) writeFileSync(new URL(f, R), x);
  else { let a = ''; try { a = leer(f); } catch { /* falta */ } if (a !== x) { console.error('Viejo: ' + f); viejo = true; } }
}
process.exit(viejo ? 1 : 0);
