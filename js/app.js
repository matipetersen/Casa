import { TIPOS, TIPO, AMBIENTES, DIFICULTAD, REPARACIONES } from './catalogo.js';
import { ico } from './iconos.js';
import * as P from './plan.js';
import { S, abrir, poner, sacar, nuevoId } from './store.js';
import { ia, iniciarIA, reconocer, diagnosticar } from './ia.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const main = $('#main'), dlg = $('#dlg'), toast = $('#toast');
const fmt = (s, o) => P.fecha(s).toLocaleDateString('es-AR', o);
const corta = s => fmt(s, { day: 'numeric', month: 'short', ...(Math.abs(P.dias(P.hoy(), s)) > 300 && { year: 'numeric' }) });

// País: define tienda y hemisferio.
const ml = d => ['Mercado Libre', q => `https://listado.mercadolibre.${d}/${encodeURIComponent(P.plano(q).replace(/[^a-z0-9]+/g, '-'))}`];
const PAIS = {
  ar: ['Argentina', ml('com.ar')], uy: ['Uruguay', ml('com.uy')], cl: ['Chile', ml('cl')], pe: ['Perú', ml('com.pe')],
  co: ['Colombia', ml('com.co'), 1], mx: ['México', ml('com.mx'), 1],
  es: ['España', ['Amazon', q => 'https://www.amazon.es/s?k=' + encodeURIComponent(q)], 1],
};
const casa = () => ({ id: 'casa', pais: 'ar', ...S.casa.find(c => c.id === 'casa') });
const pais = () => PAIS[casa().pais] || PAIS.ar;
const norte = () => !!pais()[2];

// Estado de pantalla
let listo = false, vista = 'hoy', semana = '', sel = [], ocupado = '', guiaIA = null, abierto = null, texto = {}, limpiarToast;

const tareas = () => S.items.flatMap(P.tareasDe).filter(t => t.on).sort((a, b) => (a.prox < b.prox ? -1 : 1));
const buscarTarea = v => { const [i, t] = v.split('|'), it = S.items.find(x => x.id === i); return it && P.tareasDe(it).find(x => x.id === t); };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const cuando = f => {
  const d = P.dias(P.hoy(), f);
  return d < -1 ? `Atrasada ${-d} días` : d === -1 ? 'Era ayer' : d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : d < 7 ? fmt(f, { weekday: 'long' }) : corta(f);
};
const plata = v => `$ ${Math.round(v).toLocaleString('es-AR')}`;
const ahorro = l => (l.presu ? l.presu - (l.costo || 0) : 0);
const CONVIENE = ['', 'Hacelo vos: no hace falta pagar mano de obra.', 'Podés hacerlo vos, con tiempo y las herramientas.', 'Si tenés maña, podés. Si no, pedí dos presupuestos.', 'Acá no conviene ahorrar: contratá, y usá esta lista para controlar el trabajo.'];
const nivel = n => `<span class="nivel n${n}"><i></i><i></i><i></i><i></i>${DIFICULTAD[n]}</span>`;
const dura = m => (!m ? '' : m < 60 ? `${m} min` : `${String(m / 60 % 1 ? (m / 60).toFixed(1) : m / 60).replace('.', ',')} h`);

const fila = t => `<li class="fila${t.prox < P.hoy() ? ' tarde' : ''}">
  <button class="hecho" data-a="hecho" data-v="${esc(t.item.id)}|${esc(t.id)}" aria-label="Marcar como hecha: ${esc(t.titulo)}">${ico('check')}</button>
  <button class="abre" data-a="ficha" data-v="${esc(t.item.id)}|${esc(t.id)}">
    <b>${esc(t.titulo)}</b><span>${esc(t.item.nombre)}, ${esc(t.item.amb.toLowerCase())}</span></button>
  <span class="meta"><time datetime="${t.prox}">${cuando(t.prox)}</time>${nivel(t.dif)}</span></li>`;

const bloque = (titulo, ts) => (ts.length ? `<section><h2>${titulo}</h2><ul class="lista">${ts.map(fila).join('')}</ul></section>` : '');

function cinta(ts) {
  const l0 = P.lunes(P.hoy());
  return `<div class="cinta scroll" tabindex="0" role="group" aria-label="Próximas 12 semanas">${Array.from({ length: 12 }, (_, k) => {
    const a = P.masDias(l0, 7 * k), b = P.masDias(a, 6), n = ts.filter(t => (k ? t.prox >= a : true) && t.prox <= b).length;
    const mes = !k || P.fecha(a).getMonth() !== P.fecha(P.masDias(a, -7)).getMonth();
    return `<button data-a="semana" data-v="${a}" aria-pressed="${semana === a}" aria-label="Semana del ${corta(a)}: ${plural(n, 'tarea', 'tareas')}"${k ? '' : ' class="ahora"'}>
      <small>${mes ? fmt(a, { month: 'short' }) : ''}</small><b>${P.fecha(a).getDate()}</b><span>${n ? plural(n, 'tarea', 'tareas') : ''}</span></button>`;
  }).join('')}</div>`;
}

const CORTES = [['agua', 'Llave de agua'], ['gas', 'Llave de gas'], ['luz', 'Tablero de luz']];
const GREMIOS = [['plomero', 'Plomero'], ['gasista', 'Gasista'], ['electricista', 'Electricista']];

const VISTAS = {
  hoy() {
    if (!S.items.length) return VISTAS.agregar();
    const ts = tareas(), h = P.hoy(), fin = P.masDias(P.lunes(h), 6), sem = ts.filter(t => t.prox <= fin), c = casa();
    const tarde = sem.filter(t => t.prox < h).length, anio = S.log.filter(l => l.fecha.slice(0, 4) === h.slice(0, 4));
    const gasto = anio.reduce((s, l) => s + (l.costo || 0), 0);
    const cuerpo = semana
      ? `<p class="filtro">Semana del ${corta(semana)} <button class="link" data-a="semana" data-v="">Ver todo</button></p>` +
        (bloque('Tareas', ts.filter(t => t.prox <= P.masDias(semana, 6) && (t.prox >= semana || semana === P.lunes(h)))) || '<p>Nada programado para esa semana.</p>')
      : bloque('Atrasado', ts.filter(t => t.prox < h)) + bloque('Esta semana', sem.filter(t => t.prox >= h)) +
        bloque('Lo que viene', ts.filter(t => t.prox > fin).slice(0, 8));
    return `<div class="azul"><div class="ancho"><h1>${sem.length ? plural(sem.length, 'tarea para esta semana', 'tareas para esta semana') : 'Esta semana no hay nada pendiente'}</h1>
      <p>${tarde ? plural(tarde, 'está atrasada.', 'están atrasadas.') : ts[0] ? (sem.length ? 'Vas al día.' : `Lo próximo es el ${corta(ts[0].prox)}.`) : 'No hay mantenimientos activos.'}</p></div>${cinta(ts)}</div>
      <div class="band dos"><div>${cuerpo}</div><aside>
        <section><h2>En una emergencia</h2><dl>${CORTES.map(([k, n]) => `<dt>${n}</dt><dd>${c[k] ? esc(c[k]) : '<button class="link" data-a="casa">Anotar dónde está</button>'}</dd>`).join('')}
        ${GREMIOS.filter(([k]) => c[k]).map(([k, n]) => `<dt>${n}</dt><dd>${esc(c[k])}</dd>`).join('')}</dl></section>
        <section><h2>Este año</h2><dl><dt>Hechas</dt><dd>${plural(anio.length, 'tarea', 'tareas')}</dd><dt>Gastado</dt><dd>${plata(gasto)}</dd><dt>Ahorrado por hacerlo vos</dt><dd>${anio.some(l => l.presu) ? plata(anio.reduce((s, l) => s + ahorro(l), 0)) : 'Anotá cuánto te cobraban al registrar una tarea'}</dd></dl></section>
      </aside></div>`;
  },

  casa() {
    if (!S.items.length) return VISTAS.agregar();
    const h = P.hoy();
    return `<div class="band"><div class="cab"><h1>${esc(casa().nombre || 'Mi casa')}</h1><a class="btn" href="#agregar">${ico('plus')}Agregar</a></div>
      ${dibujo(z => S.items.filter(i => i.amb === z).map(i => {
        const t = P.tareasDe(i).filter(x => x.on).sort((a, b) => (a.prox < b.prox ? -1 : 1))[0];
        return `<button class="pieza mia${t && t.prox < h ? ' tarde' : ''}" data-a="item" data-v="${esc(i.id)}">${ico(TIPO[i.tipo]?.i)}<span>${esc(i.nombre)}<small>${t ? cuando(t.prox) : 'Sin plan'}</small></span></button>`;
      }).join(''))}</div>`;
  },

  agregar() {
    const n = sel.length;
    return `<div class="band"><h1>¿Qué hay en tu casa?</h1><p class="bajada">Tocá lo que tenés, o contalo con tus palabras${ia.fotos ? ' o con fotos' : ''}. Con eso se arma el plan.</p>
      <form class="contar" data-f="contar"><label class="oculto" for="desc">Descripción</label>
        <textarea id="desc" rows="2" placeholder="Ej.: dos aires, termotanque a gas, heladera, techo con membrana y pileta">${esc(texto.desc)}</textarea>
        <div>${ia.fotos ? `<label class="btn sec" for="fotos">${ico('camera')}Subir fotos</label><input class="oculto" id="fotos" type="file" accept="image/*" multiple>` : ''}
        <button class="btn sec" ${ocupado ? 'disabled' : ''}>${ocupado === 'contar' ? 'Mirando…' : 'Reconocer'}</button></div></form>
      ${dibujo(z => TIPOS.filter(x => x.z === z).map(x => `<button class="pieza" data-a="elegir" data-v="${x.id}" aria-pressed="${sel.some(s => s.tipo === x.id)}">${ico(x.i)}<span>${x.n}</span></button>`).join(''))}
      <form class="otro" data-f="otro"><label for="otro">¿Falta algo?</label><input id="otro" maxlength="60" placeholder="Ej.: ascensor, alarma, jacuzzi" value="${esc(texto.otro)}"><button class="btn sec">Sumar</button></form>
      </div>${n ? `<div class="bandeja"><div class="ancho"><h2>${plural(n, 'elemento elegido', 'elementos elegidos')}</h2>
      <ul>${sel.map((s, i) => `<li><input id="sn${i}" data-sel="${i}" data-k="nombre" aria-label="Nombre" maxlength="60" value="${esc(s.nombre)}">
        <select id="sa${i}" data-sel="${i}" data-k="amb" aria-label="Ambiente">${AMBIENTES.map(a => `<option${a === s.amb ? ' selected' : ''}>${a}</option>`).join('')}</select>
        <button class="solo" data-a="repetir" data-v="${i}" aria-label="Agregar otro ${esc(s.nombre)}">${ico('copy')}</button><button class="solo" data-a="quitar" data-v="${i}" aria-label="Quitar ${esc(s.nombre)}">${ico('x')}</button></li>`).join('')}</ul>
      </div></div><div class="pie"><button class="btn am" data-a="armar">Armar el plan con ${plural(n, 'elemento', 'elementos')}</button></div>` : ''}`;
  },

  plan() {
    const h = P.hoy(), d = P.fecha(h), ts = tareas();
    const meses = Array.from({ length: 12 }, (_, k) => {
      const a = P.iso(new Date(d.getFullYear(), d.getMonth() + k, 1)), b = P.iso(new Date(d.getFullYear(), d.getMonth() + k + 1, 0));
      const x = ts.map(t => ({ t, f: P.ocurrencias(t.prox < h ? h : t.prox, t.cada, b).filter(f => f >= a) })).filter(o => o.f.length).sort((p, q) => (p.f[0] < q.f[0] ? -1 : 1));
      const min = x.reduce((s, o) => s + (o.t.dif < 4 ? o.t.min * o.f.length : 0), 0);
      return `<section class="mes"><h2>${fmt(a, { month: 'long' })}${a.endsWith('-01-01') || !k ? ` <small>${a.slice(0, 4)}</small>` : ''}</h2><p>${x.length ? `${dura(Math.round(min / 30) * 30) || 'Menos de media hora'} tuyas` : 'Mes libre'}</p>
        <ul>${x.map(({ t, f }) => `<li><button data-a="ficha" data-v="${esc(t.item.id)}|${esc(t.id)}"><time>${f.length > 1 ? `${f.length} veces` : P.fecha(f[0]).getDate()}</time><span>${esc(t.titulo)}<small>${esc(t.item.nombre)}${t.dif === 4 ? ', contratar' : ''}</small></span></button></li>`).join('')}</ul></section>`;
    }).join('');
    return `<div class="band"><h1>Los próximos 12 meses</h1><p class="bajada">Para que te avise el teléfono, abrí una tarea y agendala en Google Calendar.</p>${ts.length ? `<div class="meses">${meses}</div>` : `<a class="btn" href="#agregar">${ico('plus')}Agregar elementos</a>`}</div>`;
  },

  reparar() {
    const r = P.buscarReparacion(texto.falla || ''), hechas = S.log.filter(l => !l.item).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    return `<div class="band"><h1>¿Qué se rompió?</h1>
      <form class="contar" data-f="falla"><label class="oculto" for="falla">Problema</label>
        <textarea id="falla" rows="2" placeholder="Ej.: la canilla de la cocina gotea aunque la cierre fuerte">${esc(texto.falla)}</textarea>
        ${ia.ok ? `<div>${ia.fotos ? `<label class="btn sec" for="ffotos">${ico('camera')}<span id="ffotos-t">Sumar foto</span></label><input class="oculto" id="ffotos" type="file" accept="image/*" multiple>` : ''}
        <button class="btn" ${ocupado ? 'disabled' : ''}>${ico('sparkles')}${ocupado === 'falla' ? 'Pensando…' : 'Preguntarle a Claude'}</button></div>` : ''}</form>
      ${guiaIA ? `<button class="guia-ia" data-a="guiaia"><b>${esc(guiaIA.titulo)}</b><span>Abrir la guía que armó Claude</span></button>` : ''}
      <h2 id="rt">${texto.falla ? (r.length ? 'Esto puede ser' : 'No está entre las guías') : 'Lo más común'}</h2>
      <ul class="fallas" id="fallas">${fallas(r)}</ul>
      ${hechas.length ? `<h2 id="rh">Reparaciones hechas</h2><ul class="mats">${hechas.map(historia).join('')}</ul>` : ''}</div>`;
  },

  compras() {
    const falta = S.compras.filter(c => !c.ok), ya = S.compras.filter(c => c.ok), [tienda, url] = pais()[1];
    const f = c => `<li><button class="hecho${c.ok ? ' si' : ''}" data-a="comprado" data-v="${esc(c.id)}" aria-pressed="${!!c.ok}" aria-label="Comprado: ${esc(c.n)}">${ico('check')}</button>
      <div><b>${esc(c.n)}</b><span>${[c.cant, c.para].filter(Boolean).map(esc).join(' · ')}</span></div>
      ${c.ok ? '' : `<span class="tiendas"><a class="btn sec" href="${esc(url(c.n))}" target="_blank" rel="noopener">${tienda}${ico('external-link')}</a><a class="btn sec" href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(c.n)}" target="_blank" rel="noopener">Google Shopping${ico('external-link')}</a></span>`}
      <button class="solo" data-a="borrarcompra" data-v="${esc(c.id)}" aria-label="Borrar ${esc(c.n)}">${ico('trash-2')}</button></li>`;
    const sug = sugeridas();
    return `<div class="band"><div class="cab"><h1>Compras</h1>${falta.length ? `<button class="btn sec" data-a="copiar">${ico('copy')}Copiar lista</button>` : ''}</div>
      <form class="otro" data-f="compra"><label class="oculto" for="cn">Material</label><input id="cn" maxlength="80" placeholder="Agregar material o herramienta" value="${esc(texto.cn)}"><button class="btn">Agregar</button></form>
      ${sug.length ? `<p class="aviso">${ico('package')}<span>Para las tareas de los próximos 45 días ${sug.length === 1 ? 'hace falta 1 material que no está' : `hacen falta ${sug.length} materiales que no están`} en la lista.</span><button class="btn am" data-a="sugerir">Sumar todo</button></p>` : ''}
      ${falta.length ? `<ul class="compras">${falta.map(f).join('')}</ul>` : '<p class="bajada">No falta comprar nada. Desde la ficha de cada tarea podés sumar sus materiales.</p>'}
      ${ya.length ? `<h2>Comprado</h2><ul class="compras">${ya.map(f).join('')}</ul><button class="link" data-a="limpiarcompras">Borrar lo comprado</button>` : ''}</div>`;
  },
};

const historia = l => `<li><span>${esc(l.titulo)}<small>${[corta(l.fecha), l.costo ? `Costó ${plata(l.costo)}` : '', ahorro(l) > 0 ? `Ahorraste ${plata(ahorro(l))}` : '', l.nota].filter(Boolean).map(esc).join(' · ')}</small></span><button class="solo" data-a="borrarlog" data-v="${esc(l.id)}" aria-label="Borrar registro">${ico('x')}</button></li>`;
const fallas = r => r.map(x => `<li><button data-a="reparacion" data-v="${x.id}">${ico(x.i)}<span><b>${x.titulo}</b>${nivel(x.dif)}</span></button></li>`).join('');

function dibujo(piezas) {
  return `<div class="casa">${AMBIENTES.map(z => `<section class="amb ${P.plano(z)}"><h2>${z}</h2><div>${piezas(z) || '<p>Nada cargado</p>'}</div></section>`).join('')}</div>`;
}

const mismo = (a, b) => P.plano(a) === P.plano(b);
function sugeridas() {
  const lim = P.masDias(P.hoy(), 45), r = [];
  for (const t of tareas()) if (t.prox <= lim && t.dif < 4) for (const [n, cant] of t.mat)
    if (![...S.compras, ...r].some(c => mismo(c.n, n))) r.push({ n, cant, para: t.item.nombre });
  return r;
}
const comprar = (n, cant, para) => poner('compras', { id: nuevoId(), n, cant: cant || '', para: para || '', ok: false });

const NAV = [['hoy', 'Hoy', 'clock'], ['casa', 'Mi casa', 'house'], ['plan', 'Plan', 'calendar-days'], ['reparar', 'Reparar', 'wrench'], ['compras', 'Compras', 'shopping-cart']];

function pintar() {
  if (!listo) return;
  const f = document.activeElement, id = main.contains(f) && f.id, pos = id && [f.selectionStart, f.selectionEnd], sx = $('.cinta')?.scrollLeft;
  main.innerHTML = VISTAS[vista]();
  if (sx) $('.cinta') && ($('.cinta').scrollLeft = sx);
  if (id) { const e = document.getElementById(id); e?.focus({ preventScroll: true }); try { pos[0] != null && e.setSelectionRange(...pos); } catch { /* select, file */ } }
  const n = S.compras.filter(c => !c.ok).length;
  $('#nav').innerHTML = NAV.map(([k, t, i]) => `<a href="#${k}"${k === vista || (k === 'casa' && vista === 'agregar') ? ' aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${k === 'compras' && n ? `<em aria-label="${n} pendientes">${n}</em>` : ''}</a>`).join('');
}

function avisar(msg, deshacer) {
  clearTimeout(limpiarToast);
  toast.innerHTML = `<span>${esc(msg)}</span>${deshacer ? '<button>Deshacer</button>' : ''}`;
  toast.hidden = false;
  if (deshacer) toast.querySelector('button').onclick = () => { toast.hidden = true; deshacer(); };
  limpiarToast = setTimeout(() => { toast.hidden = true; }, 7000);
}

// Fichas
const cab = (t, sub) => `<div class="cab"><div><h2 id="dlg-t">${esc(t)}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="solo" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>`;
const opU = u => `<option value="d"${u === 'd' ? ' selected' : ''}>días</option><option value="m"${u === 'm' ? ' selected' : ''}>meses</option>`;

function guia(t, para) {
  const enLista = n => S.compras.some(c => !c.ok && mismo(c.n, n));
  const comp = (n, cant) => `<li><span>${esc(n)}${cant ? `<small>${esc(cant)}</small>` : ''}</span><button class="link" data-a="sumar" data-n="${esc(n)}" data-c="${esc(cant)}" data-p="${esc(para)}"${enLista(n) ? ' disabled>En la lista' : '>Agregar a compras'}</button></li>`;
  return `<p class="datos">${nivel(t.dif)}${t.min ? `<span>${ico('clock')}${dura(t.min)}</span>` : ''}${t.cada ? `<span>${ico('calendar-days')}${P.textoCada(t.cada)}</span>` : ''}</p>
    <p class="conviene">${CONVIENE[t.dif]}</p>
    ${t.ia ? '<p class="nota">Esta guía la generó Claude a partir de lo que contaste. Puede equivocarse: ante la duda, consultá a un técnico.</p>' : ''}
    ${t.porque ? `<p>${esc(t.porque)}</p>` : ''}${t.ojo ? `<p class="ojo">${ico('triangle-alert')}<span>${esc(t.ojo)}</span></p>` : ''}
    ${t.pasos.length ? `<h3>${t.dif === 4 ? 'Qué pedir y qué mirar' : 'Cómo se hace'}</h3><ol>${t.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}
    ${t.mat.length ? `<h3>Materiales</h3><ul class="mats">${t.mat.map(m => comp(...m)).join('')}</ul>` : ''}
    ${t.h.length ? `<h3>Herramientas</h3><ul class="mats">${t.h.map(h => comp(h, '')).join('')}</ul>` : ''}`;
}

const registrar = (f, v) => `<form class="hacer" data-f="${f}" data-v="${esc(v)}"><h3>Registrar como hecha</h3><div class="campos">
        <label for="hf">Fecha<input id="hf" type="date" required max="${P.hoy()}" value="${P.hoy()}"></label>
        <label for="hc">Cuánto gastaste<input id="hc" type="number" min="0" step="any" inputmode="decimal" placeholder="Opcional"></label>
        <label for="hp">Cuánto te cobraban<input id="hp" type="number" min="0" step="any" inputmode="decimal" placeholder="Opcional"></label>
        <label class="todo" for="hn">Nota<input id="hn" maxlength="300" placeholder="Quién lo hizo, qué se cambió"></label></div>
        <button class="btn">${ico('check')}Marcar como hecha</button></form>`;

function agenda(t) {
  const p = P.partes(t.cada), q = new URLSearchParams({ action: 'TEMPLATE', text: `${t.titulo} (${t.item.nombre})`, dates: `${t.prox}/${P.masDias(t.prox, 1)}`.replace(/-/g, ''), details: t.pasos.map((x, i) => `${i + 1}. ${x}`).join('\n').slice(0, 1200) });
  if (p) q.set('recur', `RRULE:FREQ=${p.u === 'd' ? 'DAILY' : 'MONTHLY'};INTERVAL=${p.n}`);
  return 'https://calendar.google.com/calendar/render?' + q;
}

const FICHAS = {
  ficha(v) {
    const t = buscarTarea(v); if (!t) return '';
    const p = P.partes(t.cada) || { n: 6, u: 'm' };
    return cab(t.titulo, `${esc(t.item.nombre)}, ${esc(t.item.amb.toLowerCase())}${t.on ? `. ${t.prox < P.hoy() ? '' : 'Próxima: '}${cuando(t.prox).toLowerCase()}` : '. Desactivada'}`) + guia(t, t.item.nombre) + `
      ${registrar('hacer', v)}
      ${t.on ? `<div class="acciones"><button class="btn sec" data-a="posponer" data-v="${esc(v)}">Posponer una semana</button><a class="btn sec" href="${esc(agenda(t))}" target="_blank" rel="noopener">${ico('calendar-days')}Google Calendar</a></div>` : ''}
      <details><summary>Cambiar frecuencia o fecha</summary><form data-f="ajustar" data-v="${esc(v)}"><div class="campos">
        <label for="an">Cada<input id="an" type="number" min="1" max="600" required value="${p.n}"></label><label for="au">Unidad<select id="au">${opU(p.u)}</select></label>
        <label for="ap">Próxima vez<input id="ap" type="date" required value="${t.prox || P.hoy()}"></label></div>
        <label class="check" for="ao"><input id="ao" type="checkbox"${t.on ? ' checked' : ''}>Incluir en el plan</label><button class="btn sec">Guardar cambios</button></form></details>`;
  },
  reparacion(v) { const r = REPARACIONES.find(x => x.id === v); return r ? cab(r.titulo) + guia(r, 'Reparación') + registrar('reparada', r.titulo) : ''; },
  guiaia() { return guiaIA ? cab(guiaIA.titulo) + guia(guiaIA, 'Reparación') + registrar('reparada', guiaIA.titulo) : ''; },
  item(v) {
    const i = S.items.find(x => x.id === v); if (!i) return '';
    const log = S.log.filter(l => l.item === v).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    return cab(i.nombre, esc(i.amb)) + `<h3>Mantenimientos</h3><ul class="mats">${P.tareasDe(i).map(t => `<li><button class="abre" data-a="ficha" data-v="${esc(i.id)}|${esc(t.id)}"><b>${esc(t.titulo)}</b><span>${P.textoCada(t.cada)}, ${t.on ? cuando(t.prox).toLowerCase() : 'desactivada'}</span></button></li>`).join('') || '<li>Todavía no tiene. Sumá uno acá abajo.</li>'}</ul>
      <details${P.tareasDe(i).length ? '' : ' open'}><summary>Sumar un mantenimiento propio</summary><form data-f="propia" data-v="${esc(v)}"><div class="campos"><label class="todo" for="pt">Qué hay que hacer<input id="pt" required maxlength="90"></label>
        <label for="pn">Cada<input id="pn" type="number" min="1" max="600" required value="6"></label><label for="pu">Unidad<select id="pu">${opU('m')}</select></label></div><button class="btn sec">Sumar</button></form></details>
      <form data-f="item" data-v="${esc(v)}"><h3>Datos</h3><div class="campos">
        <label for="in">Nombre<input id="in" required maxlength="60" value="${esc(i.nombre)}"></label>
        <label for="ia">Ambiente<select id="ia">${AMBIENTES.map(a => `<option${a === i.amb ? ' selected' : ''}>${a}</option>`).join('')}</select></label>
        <label for="im">Marca y modelo<input id="im" maxlength="80" value="${esc(i.marca)}"></label>
        <label for="iy">Instalado en<input id="iy" type="number" min="1900" max="2100" placeholder="Año" value="${esc(i.anio)}"></label>
        <label for="ig">Garantía hasta<input id="ig" type="date" value="${esc(i.garantia)}"></label>
        <label class="todo" for="io">Notas<textarea id="io" rows="2" maxlength="1000" placeholder="Medidas de repuestos, número de serie, quién lo instaló">${esc(i.notas)}</textarea></label></div>
        <div class="acciones"><button class="btn">Guardar</button><button type="button" class="btn sec rojo" data-a="borraritem" data-v="${esc(v)}">${ico('trash-2')}Quitar de la casa</button></div></form>
      ${log.length ? `<h3>Historial</h3><ul class="mats">${log.map(historia).join('')}</ul>` : ''}`;
  },
  casa() {
    const c = casa(), campo = ([k, n], ph) => `<label class="todo" for="c-${k}">${n}<input id="c-${k}" maxlength="120" placeholder="${ph}" value="${esc(c[k])}"></label>`;
    return cab('Datos de la casa') + `<form data-f="casa"><div class="campos">
      <label for="c-nombre">Nombre<input id="c-nombre" maxlength="60" placeholder="Mi casa" value="${esc(c.nombre)}"></label>
      <label for="c-pais">País<select id="c-pais">${Object.entries(PAIS).map(([k, p]) => `<option value="${k}"${k === c.pais ? ' selected' : ''}>${p[0]}</option>`).join('')}</select></label></div>
      <p class="nota">El país define las tiendas y la época del año de cada tarea.</p>
      <h3>Dónde se corta</h3><div class="campos">${CORTES.map(x => campo(x, 'Ej.: pasillo, detrás de la puerta')).join('')}</div>
      <h3>A quién llamar</h3><div class="campos">${GREMIOS.map(x => campo(x, 'Nombre y teléfono')).join('')}</div><button class="btn">Guardar</button></form>`;
  },
};

function mostrar(tipo, v = '') {
  const h = FICHAS[tipo](v);
  if (!h) return dlg.close();
  const mismoD = abierto && abierto[0] === tipo && abierto[1] === v, y = dlg.scrollTop;
  abierto = [tipo, v]; dlg.innerHTML = h;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = mismoD ? y : 0;
}
dlg.addEventListener('close', () => { abierto = null; });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

function completar(v, f, costo, nota, presu) {
  const t = buscarTarea(v); if (!t) return;
  const antes = t.item, id = nuevoId(), prox = P.siguiente(t, f, norte());
  poner('items', { ...antes, plan: { ...antes.plan, [t.id]: { ...antes.plan?.[t.id], on: true, prox } } });
  poner('log', { id, item: antes.id, nombre: antes.nombre, tarea: t.id, titulo: t.titulo, fecha: f, costo: costo || 0, presu: presu || 0, nota: nota || '' });
  avisar(`Hecha. Vuelve el ${corta(prox)}.`, () => { poner('items', antes); sacar('log', id); });
}

const planear = (t, cambios) => poner('items', { ...t.item, plan: { ...t.item.plan, [t.id]: { ...t.item.plan?.[t.id], ...cambios } } });

const ACCION = {
  ficha: v => mostrar('ficha', v), item: v => mostrar('item', v), reparacion: v => mostrar('reparacion', v), guiaia: () => mostrar('guiaia'), casa: () => mostrar('casa'),
  cerrar: () => dlg.close(),
  hecho: v => completar(v, P.hoy()),
  semana: v => { semana = semana === v ? '' : v; pintar(); },
  posponer(v) {
    const t = buscarTarea(v), antes = t.item, base = t.prox < P.hoy() ? P.hoy() : t.prox, prox = P.masDias(base, 7);
    planear(t, { prox }); dlg.close(); avisar(`Pasó al ${corta(prox)}.`, () => poner('items', antes));
  },
  elegir(v) { const n = sel.filter(s => s.tipo !== v); sel = n.length < sel.length ? n : [...sel, { tipo: v, nombre: TIPO[v].n, amb: TIPO[v].z }]; pintar(); },
  repetir(i) {
    const s = sel[i], base = s.nombre.replace(/ \d+$/, ''); let n = 2;
    while (sel.some(x => mismo(x.nombre, `${base} ${n}`))) n++;
    sel.splice(+i + 1, 0, { ...s, nombre: `${base} ${n}` }); pintar();
  },
  quitar(i) { sel.splice(i, 1); pintar(); },
  armar() {
    const ocup = {}, h = P.hoy(), n = norte(), ids = [];
    for (const t of tareas()) if (P.fecha(t.prox).getDay() === 6) ocup[t.prox] = (ocup[t.prox] || 0) + 1;
    for (const s of sel) {
      const id = nuevoId(), plan = {};
      for (const t of TIPO[s.tipo]?.t || []) plan[t.id] = { on: true, prox: P.primera(t, ocup, n, h) };
      ids.push(id);
      poner('items', { id, tipo: s.tipo, nombre: s.nombre.trim() || TIPO[s.tipo]?.n || 'Elemento', amb: s.amb, marca: s.marca || '', plan });
    }
    avisar('Plan armado, repartido en fines de semana.', () => ids.forEach(i => sacar('items', i)));
    sel = []; texto.desc = ''; semana = ''; ir('hoy');
  },
  sumar(_, b) { comprar(b.dataset.n, b.dataset.c, b.dataset.p); b.disabled = true; b.textContent = 'En la lista'; },
  sugerir: () => sugeridas().forEach(s => comprar(s.n, s.cant, s.para)),
  comprado(v) { const c = S.compras.find(x => x.id === v); poner('compras', { ...c, ok: !c.ok }); },
  borrarcompra(v) { const c = S.compras.find(x => x.id === v); sacar('compras', v); avisar('Borrado.', () => poner('compras', c)); },
  limpiarcompras() { const c = S.compras.filter(x => x.ok); c.forEach(x => sacar('compras', x.id)); avisar('Lista limpia.', () => c.forEach(x => poner('compras', x))); },
  copiar() {
    const t = S.compras.filter(c => !c.ok).map(c => `- ${c.n}${c.cant ? ` (${c.cant})` : ''}`).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => avisar('Lista copiada.'), () => avisar('El navegador no deja copiar desde acá.'));
  },
  borraritem(v) { const i = S.items.find(x => x.id === v); sacar('items', v); dlg.close(); avisar(`${i.nombre} ya no está en tu casa.`, () => poner('items', i)); },
  borrarlog(v) { const l = S.log.find(x => x.id === v); sacar('log', v); if (l.item) mostrar('item', l.item); avisar('Registro borrado.', () => { poner('log', l); if (l.item && abierto?.[1] === l.item) mostrar('item', l.item); }); },
};

const val = id => document.getElementById(id).value.trim();
const FORM = {
  async contar() {
    const d = val('desc'), fotos = $('#fotos')?.files || [];
    if (!d && !fotos.length) return avisar('Escribí qué tenés o elegilo en el dibujo.');
    let r;
    if (ia.ok) {
      const guardadas = [...fotos]; ocupado = 'contar'; pintar();
      try { r = await reconocer(d, guardadas); } catch { r = P.detectar(d); avisar(guardadas.length ? 'No se pudieron leer las fotos. Usé solo el texto.' : 'Claude no respondió. Usé el catálogo.'); }
      ocupado = '';
    } else r = P.detectar(d);
    sel = [...sel, ...r.filter(x => !sel.some(s => s.tipo === x.tipo && mismo(s.nombre, x.nombre)))];
    pintar();
    if (!r.length) avisar('No reconocí nada del catálogo. Probá con el nombre del artefacto.');
  },
  otro() { const n = val('otro'); if (!n) return; texto.otro = ''; $('#otro').value = ''; sel.push({ tipo: 'otro', nombre: n, amb: 'Living' }); pintar(); },
  async falla() {
    const d = val('falla'), fotos = [...($('#ffotos')?.files || [])];
    if (!ia.ok) return;
    if (!d && !fotos.length) return avisar('Contá qué pasa o sumá una foto.');
    ocupado = 'falla'; pintar();
    try { guiaIA = await diagnosticar(d, fotos); ocupado = ''; pintar(); mostrar('guiaia'); } catch { ocupado = ''; pintar(); avisar('Claude no pudo responder. Probá de nuevo en un rato.'); }
  },
  compra() { const n = val('cn'); if (!n) return; texto.cn = ''; $('#cn').value = ''; comprar(n); },
  hacer(v) { const f = val('hf'), c = parseFloat(val('hc')), n = val('hn'), p = parseFloat(val('hp')); dlg.close(); completar(v, f, c, n, p); },
  reparada(titulo) {
    const l = { id: nuevoId(), item: '', nombre: 'Reparación', tarea: '', titulo, fecha: val('hf'), costo: parseFloat(val('hc')) || 0, presu: parseFloat(val('hp')) || 0, nota: val('hn') };
    dlg.close(); poner('log', l);
    avisar(ahorro(l) > 0 ? `Listo. Ahorraste ${plata(ahorro(l))}.` : 'Reparación registrada.', () => sacar('log', l.id));
  },
  ajustar(v) { const t = buscarTarea(v), antes = t.item; planear(t, { cada: val('an') + val('au'), prox: val('ap'), on: $('#ao').checked }); mostrar('ficha', v); avisar('Cambios guardados.', () => poner('items', antes)); },
  propia(v) {
    const i = S.items.find(x => x.id === v), id = 'p' + nuevoId(), cada = val('pn') + val('pu');
    poner('items', { ...i, extra: [...(i.extra || []), { id, titulo: val('pt'), cada }], plan: { ...i.plan, [id]: { on: true, prox: P.sumar(P.hoy(), cada) } } }); mostrar('item', v);
  },
  item(v) { const i = S.items.find(x => x.id === v); poner('items', { ...i, nombre: val('in'), amb: val('ia'), marca: val('im'), anio: val('iy'), garantia: val('ig'), notas: val('io') }); dlg.close(); avisar('Guardado.'); },
  casa() { const c = casa(); for (const k of ['nombre', 'pais', ...CORTES.map(x => x[0]), ...GREMIOS.map(x => x[0])]) c[k] = val('c-' + k); poner('casa', c); dlg.close(); avisar('Guardado.'); },
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACCION[b.dataset.a](b.dataset.v, b); });
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.f]?.(e.target.dataset.v); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.sel) sel[t.dataset.sel][t.dataset.k] = t.value;
  if (['desc', 'otro', 'falla', 'cn'].includes(t.id)) texto[t.id] = t.value;
  if (t.id === 'falla') { const r = P.buscarReparacion(t.value); $('#fallas').innerHTML = fallas(r); $('#rt').textContent = t.value.trim() ? (r.length ? 'Esto puede ser' : 'No está entre las guías') : 'Lo más común'; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'fotos' && e.target.files.length) FORM.contar();
  if (e.target.id === 'ffotos') $('#ffotos-t').textContent = e.target.files.length ? plural(e.target.files.length, 'foto', 'fotos') : 'Sumar foto';
});

function ir(v) { if (location.hash === '#' + v) ruta(); else location.hash = v; }
function ruta() { const v = location.hash.slice(1); vista = VISTAS[v] ? v : 'hoy'; pintar(); scrollTo(0, 0); }
addEventListener('hashchange', ruta);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !main.contains(document.activeElement)) pintar(); });

const ESTADO = { lento: 'No pude conectar con tus datos todavía. Sigo intentando.', caido: 'Se cortó la conexión con tus datos. Recargá la página.', local: 'Los datos se guardan solo en este navegador: iniciá sesión para tenerlos en todos lados.' };

function arrancar(d = {}) {
  $('#ajustes').innerHTML = ico('settings');
  sel = d.sel || []; texto = d.texto || {}; guiaIA = d.guiaIA || null;
  let pend = d.abierto;
  vista = VISTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'hoy';
  abrir(pintar, e => avisar(e?.code === 'invalid_argument' ? 'No tenés permiso para cambiar esta casa.' : 'No se pudo guardar. Revisá la conexión.'), s => {
    $('#estado').textContent = ESTADO[s] || ''; $('#estado').hidden = !ESTADO[s];
    if (s === 'lento' || listo) return;
    listo = s !== 'caido'; pintar();
    if (listo && pend) { mostrar(...pend); for (const [k, v] of d.campos || []) { const c = document.getElementById(k); if (c) c.type === 'checkbox' ? (c.checked = v) : (c.value = v); } pend = null; }
  });
  iniciarIA(pintar);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ sel, texto, guiaIA, abierto, campos: abierto ? [...dlg.querySelectorAll('input,select,textarea')].map(c => [c.id, c.type === 'checkbox' ? c.checked : c.value]) : [] }));
if (hot?.ready) hot.ready(arrancar); else arrancar(hot?.data ?? {});
