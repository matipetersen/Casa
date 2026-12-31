import { TIPOS, TIPO, USOS, PLANTILLA, propios, posibles, DIFICULTAD, REPARACIONES, LISTAS, COMUNES, revisor, OFICIOS, oficio, TEMAS, APARATOS, JARDIN } from './catalogo.js';
import { ico } from './iconos.js';
import * as P from './plan.js';
import { S, abrir, poner, sacar, viviendas, activa, elegir, datosDe, crearVivienda, borrarVivienda, mover, nuevoId, soloAca, respaldo, restaurar, usuario, cerrarSesion, borrarCuenta, sinGuardar } from './store.js';
import { CORREO } from './config.js';
import { entrar, crear, recuperar, confirmarCorreo } from './nube.js';
import { ia, iniciarIA, reconocer, diagnosticar } from './ia.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
$('#marca').insertAdjacentHTML('afterend', '<button id="viv" data-a="viviendas" aria-haspopup="dialog" hidden></button>');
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
const casa = () => ({ id: 'casa', pais: 'ar', ...S.casa[0] });
const pais = () => PAIS[casa().pais] || PAIS.ar;
const norte = () => !!pais()[2];

// Ambientes: los propios, o los de la plantilla. El id de los de plantilla es su uso, así lo ya cargado sigue en su lugar.
const depto = () => casa().tipo === 'depto';
const quinta = () => casa().tipo === 'quinta';
const TIPOCASA = [['casa', 'Casa', 'house', 'Con techo, exterior y jardín'], ['depto', 'Departamento', 'building-2', 'Lo común queda para el consorcio'], ['quinta', 'Quinta o campo', 'trees', 'Más afuera que adentro: parque, plantas, pozo y pileta']];
const USOQ = [['', 'Vivo ahí'], ['finde', 'Fines de semana'], ['tanto', 'Cada tanto']];
const cuandoVas = () => (quinta() ? `<p class="cuando" id="cv">¿Cuándo vas?</p><div class="opciones" role="group" aria-labelledby="cv">${USOQ.map(([k, t]) => `<button data-a="usoquinta" data-v="${k}" aria-pressed="${(casa().va || '') === k}">${t}</button>`).join('')}</div>${casa().va ? `<p class="nota">${casa().va === 'finde' ? 'Lo que toca más seguido pasa a una vez por semana.' : 'Lo que toca más seguido pasa a una vez por mes.'} Vale para lo que cargues desde ahora.</p>` : ''}` : '');
// Si no vive ahí, una tarea diaria o semanal no se puede cumplir: se estira a su ritmo de visitas. Los animales no esperan.
const estirar = (t, tipo) => { const min = quinta() && !['gallinero', 'perro', 'gato', 'pecera'].includes(tipo) && { finde: 7, tanto: 30 }[casa().va], m = /^(\d+)d$/.exec(t.cada); return min && m && +m[1] < min ? { cada: min === 7 ? '7d' : '1m' } : {}; };
const mesJardin = k => { const d = P.fecha(P.hoy()), m = (d.getMonth() + k) % 12; return { n: fmt(P.iso(new Date(d.getFullYear(), m, 1)), { month: 'long' }), v: JARDIN[(m + (norte() ? 6 : 0)) % 12] }; };
const verMes = v => `<dl><dt>Sembrar</dt><dd>${v[0]}</dd><dt>Plantar</dt><dd>${v[1]}</dd><dt>Cuidar</dt><dd>${v[2]}</dd></dl>`;
const plantilla = tipo => PLANTILLA[tipo].map(u => ({ id: u, n: u, uso: u }));
const ambDe = c => c.ambientes || plantilla(c.tipo || 'casa');
const ambientes = () => ambDe(casa());
const amb = id => ambientes().find(a => a.id === id);
const ambN = id => amb(id)?.n || 'Sin ambiente';
const slug = id => 'amb-' + P.plano(id).replace(/[^a-z0-9]+/g, '-');
// En el dibujo: lo propio del uso, más lo que no tiene otro ambiente donde ir (el lavarropas en la cocina, si no hay lavadero).
const enDibujo = a => { const p = propios(a.uso), usos = new Set(ambientes().map(x => x.uso)); return p.length ? [...p, ...posibles(a.uso).filter(x => !p.includes(x) && !usos.has(x.z))] : posibles(a.uso); };
const ambPara = (tipo, as = ambientes()) => { const z = TIPO[tipo]?.z || 'Living'; return (as.find(a => a.uso === z) || as.find(a => posibles(a.uso).some(x => x.id === tipo)) || as[0]).id; };

// Estado de pantalla
let listo = false, vista = 'hoy', ambSel = '', semana = '', sel = [], ocupado = '', guiaIA = null, abierto = null, texto = {}, limpiarToast;

const tareas = () => S.items.flatMap(P.tareasDe).filter(t => t.on).sort((a, b) => (a.prox < b.prox ? -1 : 1));
// Viviendas de la cuenta: casa, departamento, quinta.
const nomViv = v => v.nombre || { casa: 'Mi casa', depto: 'Mi departamento', quinta: 'Mi quinta' }[v.tipo || 'casa'];
const icoViv = v => TIPOCASA.find(x => x[0] === (v.tipo || 'casa'))[2];
const semanaDe = viv => { const fin = P.masDias(P.lunes(P.hoy()), 6); return datosDe(viv, 'items').flatMap(P.tareasDe).filter(t => t.on && t.prox <= fin).length; };
const enOtras = (cuenta, uno, varios) => viviendas().filter(v => v.viv !== activa()).map(v => [v, cuenta(v.viv)]).filter(x => x[1]).map(([v, n]) => `<p class="aviso">${ico(icoViv(v))}<span><b>${esc(nomViv(v))}:</b> ${plural(n, uno, varios)}.</span><button class="btn sec" data-a="irviv" data-v="${esc(v.viv)}">Ver</button></p>`).join('');
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const ritmo = () => ({ dia: +(casa().dia ?? 6), max: +(casa().porSemana || 2) });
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
    <b>${esc(t.titulo)}</b><span>${esc(t.item.nombre)}, ${esc(ambN(t.item.amb))}</span></button>
  <span class="meta"><time datetime="${esc(t.prox)}">${cuando(t.prox)}</time>${nivel(t.dif)}</span></li>`;

const bloque = (titulo, ts) => (ts.length ? `<section><h2>${titulo}</h2><ul class="lista">${ts.map(fila).join('')}</ul></section>` : '');

// Vencimientos cargados a mano más las garantías que siguen vigentes.
const vencimientos = () => [...S.vence, ...S.items.filter(i => i.garantia && i.garantia >= P.hoy()).map(i => ({ id: i.id, n: `Garantía: ${i.nombre}`, fecha: i.garantia, gar: true }))].sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
const vence = f => { const d = P.dias(P.hoy(), f); return d < 0 ? `Venció el ${corta(f)}` : d === 0 ? 'Vence hoy' : d <= 30 ? `Vence en ${plural(d, 'día', 'días')}` : `Vence el ${corta(f)}`; };
const filaVence = v => `<li class="${v.fecha < P.hoy() ? 'tarde' : ''}"><span>${esc(v.n)}<small>${vence(v.fecha)}${v.gar ? '. Si algo falla, reclamá antes' : v.cada ? `. ${P.textoCada(v.cada)}` : ''}</small></span>
  ${v.gar ? `<button class="link" data-a="item" data-v="${esc(v.id)}">Ver</button>` : `<button class="link" data-a="renovar" data-v="${esc(v.id)}">${v.cada ? 'Ya lo renové' : 'Listo'}</button><button class="solo" data-a="borrarvence" data-v="${esc(v.id)}" aria-label="Borrar ${esc(v.n)}">${ico('trash-2')}</button>`}</li>`;
const PRESET = [['VTV', '12m'], ['Seguro del auto', '12m'], ['Seguro del hogar', '12m'], ['Matafuego', '12m'], ['Licencia de conducir', ''], ['Contrato de alquiler', '']];
const pestanas = v => `<nav class="pestanas scroll" aria-label="Plan">${[['plan', '12 meses'], ['vencimientos', 'Vencimientos'], ['listas', 'Listas'], ['jardin', 'Jardín']].map(([k, n]) => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;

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
const GREMIOS = [['plomero', 'Plomero'], ['gasista', 'Gasista'], ['electricista', 'Electricista'], ['albanil', 'Albañil'], ['tecnico', 'Técnico de electrodomésticos']];

const VISTAS = {
  hoy() {
    if (!S.items.length) return VISTAS.inicio();
    const ts = tareas(), h = P.hoy(), fin = P.masDias(P.lunes(h), 6), sem = ts.filter(t => t.prox <= fin), c = casa();
    const tarde = sem.filter(t => t.prox < h).length, pronto = vencimientos().filter(v => P.dias(h, v.fecha) <= 30), anio = S.log.filter(l => l.fecha.slice(0, 4) === h.slice(0, 4));
    const gasto = anio.reduce((s, l) => s + (l.costo || 0), 0);
    const cuerpo = semana
      ? `<p class="filtro">Semana del ${corta(semana)} <button class="link" data-a="semana" data-v="">Ver todo</button></p>` +
        (bloque('Tareas', ts.filter(t => t.prox <= P.masDias(semana, 6) && (t.prox >= semana || semana === P.lunes(h)))) || '<p>Nada programado para esa semana.</p>')
      : bloque('Atrasado', ts.filter(t => t.prox < h)) + (pronto.length ? `<section><h2>Vence pronto</h2><ul class="mats">${pronto.map(filaVence).join('')}</ul></section>` : '') + bloque('Esta semana', sem.filter(t => t.prox >= h)) +
        bloque('Lo que viene', ts.filter(t => t.prox > fin).slice(0, 8));
    return `<div class="azul"><div class="ancho"><h1>${sem.length ? plural(sem.length, 'tarea para esta semana', 'tareas para esta semana') : 'Esta semana no hay nada pendiente'}</h1>
      <p>${tarde ? `${plural(tarde, 'está atrasada.', 'están atrasadas.')} <button class="link" data-a="modificar">Reacomodar</button>` : ts[0] ? (sem.length ? 'Vas al día.' : `Lo próximo es el ${corta(ts[0].prox)}.`) : 'No hay mantenimientos activos.'}</p></div>${cinta(ts)}</div>
      <div class="band dos"><div>${avisoNuevo()}${cuerpo}${semana ? '' : enOtras(semanaDe, 'tarea para esta semana', 'tareas para esta semana')}${S.items.length < 9 && !semana ? '<p class="aviso"><span>¿Falta algo? Mascotas, jardín, auto y 60 cosas más tienen su guía.</span><a class="btn sec" href="#agregar">Agregar</a></p>' : ''}</div><aside>
        <section><h2>En una emergencia</h2><p class="urg">${[...TEMAS[0].g, ...(quinta() ? ['c-vibora'] : [])].map(id => `<button class="link" data-a="reparacion" data-v="${id}">${REPARACIONES.find(r => r.id === id).titulo}</button>`).join('')}</p><dl>${CORTES.map(([k, n]) => `<dt>${n}</dt><dd>${c[k] ? esc(c[k]) : '<button class="link" data-a="casa">Anotar dónde está</button>'}</dd>`).join('')}
        ${GREMIOS.filter(([k]) => c[k]).map(([k, n]) => `<dt>${n}</dt><dd>${esc(c[k])}</dd>`).join('')}</dl></section>
        <section><h2>Este año</h2><dl><dt>Hechas</dt><dd>${plural(anio.length, 'tarea', 'tareas')}</dd><dt>Gastado</dt><dd>${plata(gasto)}</dd><dt>Ahorrado por hacerlo vos</dt><dd>${anio.some(l => l.presu) ? plata(anio.reduce((s, l) => s + ahorro(l), 0)) : 'Anotá cuánto te cobraban al registrar una tarea'}</dd></dl><p><a href="#consumo">Ver en qué se te va la luz</a></p></section>
      ${quinta() ? `<section class="enq"><h2>En la quinta</h2><p>${mesJardin(0).v[2]}</p><p class="urg"><a href="#jardin">Qué plantar en ${mesJardin(0).n}</a><a href="#listas">Al llegar y al irte</a></p></section>` : ''}
      </aside></div>`;
  },

  casa() {
    if (!S.items.length) return VISTAS.inicio();
    return `<div class="band"><div class="cab"><h1>${esc(nomViv(casa()))}</h1><span class="acciones"><a class="btn sec" href="#ambientes">Ambientes</a><a class="btn" href="#agregar">${ico('plus')}Agregar</a></span></div>
      <p class="bajada">Tocá el nombre de un ambiente para ver solo lo suyo.${viviendas().length > 1 ? '' : ' <button class="link" data-a="viviendas">¿Tenés otra casa o una quinta?</button>'}</p>
      ${dibujo(a => S.items.filter(i => i.amb === a.id).map(piezaMia).join(''), true)}
      ${sueltos().length ? `<section class="sueltos"><h2>Sin ambiente</h2><p class="bajada">Su ambiente ya no existe. Abrilos para ubicarlos.</p><div class="atajos">${sueltos().map(piezaMia).join('')}</div></section>` : ''}</div>`;
  },

  // Modo ambiente: tareas, elementos y altas de un solo lugar.
  ambiente() {
    const a = amb(ambSel), its = S.items.filter(i => i.amb === a.id), h = P.hoy(), ts = tareas().filter(t => t.item.amb === a.id);
    const faltan = posibles(a.uso).filter(x => !its.some(i => i.tipo === x.id)), log = S.log.filter(l => its.some(i => i.id === l.item));
    return `<div class="band"><nav class="pestanas scroll" aria-label="Ambientes">${ambientes().map(x => `<a href="#${slug(x.id)}"${x.id === a.id ? ' aria-current="page"' : ''}>${esc(x.n)}</a>`).join('')}</nav>
      <div class="cab"><h1>${esc(a.n)}</h1><a class="btn sec" href="#ambientes">Editar ambientes</a></div>
      <p class="bajada">${[a.n === a.uso ? '' : a.uso, plural(its.length, 'elemento', 'elementos'), log.length ? plural(log.length, 'tarea hecha', 'tareas hechas') : ''].filter(Boolean).join(', ')}.</p>
      <div class="dos"><div>${bloque('Atrasado', ts.filter(t => t.prox < h)) + bloque('Próximos 30 días', ts.filter(t => t.prox >= h && P.dias(h, t.prox) <= 30)) + bloque('Más adelante', ts.filter(t => P.dias(h, t.prox) > 30)) || '<p>Sin tareas todavía. Sumá lo que hay acá.</p>'}</div>
      <aside><section><h2>Qué hay</h2><div class="atajos">${its.map(piezaMia).join('') || '<p>Nada cargado</p>'}</div></section>
        <section><h2>Agregar acá</h2><div class="atajos">${faltan.map(x => `<button class="pieza" data-a="sumaraca" data-v="${x.id}">${ico('plus')}${x.n}</button>`).join('')}</div>
        <form class="otro" data-f="aca"><label class="oculto" for="aca">Otro elemento</label><input id="aca" maxlength="60" list="tipos" placeholder="Otra cosa" value="${esc(texto.aca)}"><datalist id="tipos">${TIPOS.map(x => `<option value="${x.n}">`).join('')}</datalist><button class="btn sec">Sumar</button></form></section></aside></div></div>`;
  },

  // Primera vez: una pantalla y listo. Ambientes y lista completa quedan para después.
  inicio() {
    const n = sel.length, comunes = COMUNES[casa().tipo || 'casa'].map(k => TIPO[k]), otros = sel.filter(s => !comunes.some(x => x.id === s.tipo)).length;
    return `<div class="band"><h1>¿Qué tenés en ${quinta() ? 'la quinta' : 'casa'}?</h1><p class="bajada">Tocá lo que haya. Con eso te decimos qué mantener, cuándo y cómo.</p>
      <div class="opciones" role="group" aria-label="Tipo de vivienda">${TIPOCASA.map(([k, t]) => `<button data-a="tipocasa" data-v="${k}" aria-pressed="${(casa().tipo || 'casa') === k}">${t}</button>`).join('')}</div>${cuandoVas()}
      <div class="comunes">${comunes.map(x => `<button data-a="comun" data-v="${x.id}" aria-pressed="${sel.some(s => s.tipo === x.id)}">${ico(x.i)}<span>${x.n}</span></button>`).join('')}</div>
      <p><a href="#agregar">Ver la lista completa</a>${otros ? ` (${plural(otros, 'más elegido', 'más elegidos')})` : ''}</p>
      </div>${n ? `<div class="pie"><button class="btn am" data-a="armar">Armar mi plan con ${plural(n, 'elemento', 'elementos')}</button></div>` : ''}`;
  },

  ambientes() {
    const c = casa(), as = ambientes(), n = S.items.length;
    return `<div class="band"><h1>¿Cómo es ${viviendas().length > 1 ? esc(nomViv(c)) : 'tu casa'}?</h1><p class="bajada">Elegí el tipo y ajustá los ambientes: cuántos son, cómo los llamás y para qué se usan.</p>
      <div class="tipos">${TIPOCASA.map(([k, t, i, d]) => `<button data-a="tipocasa" data-v="${k}" aria-pressed="${(c.tipo || 'casa') === k}">${ico(i)}<span><b>${t}</b>${d}</span></button>`).join('')}</div>
      ${cuandoVas()}<h2>${plural(as.length, 'ambiente', 'ambientes')}</h2>
      <ul class="lista-amb">${as.map((a, i) => { const k = S.items.filter(x => x.amb === a.id).length; return `<li><input id="rn${i}" data-amb="${esc(a.id)}" data-k="n" maxlength="40" aria-label="Nombre" value="${esc(a.n)}">
        <select id="ru${i}" data-amb="${esc(a.id)}" data-k="uso" aria-label="Uso de ${esc(a.n)}">${USOS.map(u => `<option${u === a.uso ? ' selected' : ''}>${u}</option>`).join('')}</select>
        <span>${k ? plural(k, 'elemento', 'elementos') : 'Vacío'}</span><button class="solo" data-a="quitaramb" data-v="${esc(a.id)}" aria-label="Quitar ${esc(a.n)}">${ico('trash-2')}</button></li>`; }).join('')}</ul>
      <h2>Sumar un ambiente</h2><div class="atajos">${USOS.map(u => `<button class="pieza" data-a="sumaramb" data-v="${u}">${ico('plus')}${u}</button>`).join('')}</div>
      </div><div class="pie"><button class="btn am" data-a="listoamb">${n ? 'Volver a mi casa' : 'Seguir: qué hay en cada uno'}</button></div>`;
  },

  agregar() {
    const n = sel.length;
    return `<div class="band"><h1>¿Qué hay en tu casa?</h1><p class="bajada">Tocá lo que tenés, o contalo con tus palabras${ia.fotos ? ' o con fotos' : ''}. Con eso se arma el plan. <a href="#ambientes">Cambiar ambientes</a></p>
      ${depto() ? '<p class="aviso"><span>En un departamento, el tanque, el techo, el ascensor, la fachada y los caños generales suelen ser del consorcio: el reclamo va a la administración, por escrito.</span></p>' : ''}
      <form class="contar" data-f="contar"><label class="oculto" for="desc">Descripción</label>
        <textarea id="desc" rows="2" placeholder="Ej.: dos aires, termotanque a gas, heladera, techo con membrana y pileta">${esc(texto.desc)}</textarea>
        <div>${ia.fotos ? `<label class="btn sec" for="fotos">${ico('camera')}Subir fotos</label><input class="oculto" id="fotos" type="file" accept="image/*" multiple>` : ''}
        <button class="btn sec" ${ocupado ? 'disabled' : ''}>${ocupado === 'contar' ? 'Mirando…' : 'Reconocer'}</button></div></form>
      ${dibujo(a => enDibujo(a).map(x => `<button class="pieza" data-a="elegir" data-v="${x.id}|${esc(a.id)}" aria-pressed="${sel.some(s => s.tipo === x.id && s.amb === a.id)}">${ico(x.i)}<span>${x.n}</span></button>`).join(''))}
      <form class="otro" data-f="otro"><label for="otro">¿Falta algo?</label><input id="otro" maxlength="60" placeholder="Ej.: ascensor, alarma, jacuzzi" value="${esc(texto.otro)}"><button class="btn sec">Sumar</button></form>
      </div>${n ? `<div class="bandeja"><div class="ancho"><h2>${plural(n, 'elemento elegido', 'elementos elegidos')}</h2>
      <ul>${sel.map((s, i) => `<li><input id="sn${i}" data-sel="${i}" data-k="nombre" aria-label="Nombre" maxlength="60" value="${esc(s.nombre)}">
        <select id="sa${i}" data-sel="${i}" data-k="amb" aria-label="Ambiente">${opAmb(s.amb)}</select>
        <button class="solo" data-a="repetir" data-v="${i}" aria-label="Agregar otro ${esc(s.nombre)}">${ico('copy')}</button><button class="solo" data-a="quitar" data-v="${i}" aria-label="Quitar ${esc(s.nombre)}">${ico('x')}</button></li>`).join('')}</ul>
      </div></div><div class="pie"><button class="btn am" data-a="armar">Armar el plan con ${plural(n, 'elemento', 'elementos')}</button></div>` : ''}`;
  },

  plan() {
    const h = P.hoy(), d = P.fecha(h), ts = tareas();
    const meses = Array.from({ length: 12 }, (_, k) => {
      const a = P.iso(new Date(d.getFullYear(), d.getMonth() + k, 1)), b = P.iso(new Date(d.getFullYear(), d.getMonth() + k + 1, 0));
      const x = ts.map(t => ({ t, f: P.ocurrencias(t.prox < h ? h : t.prox, t.cada, b).filter(f => f >= a && P.enTemporada(t, f, norte())) })).filter(o => o.f.length).sort((p, q) => (p.f[0] < q.f[0] ? -1 : 1));
      const min = x.reduce((s, o) => s + (o.t.dif < 4 ? o.t.min * o.f.length : 0), 0);
      return `<section class="mes"><h2>${fmt(a, { month: 'long' })}${a.endsWith('-01-01') || !k ? ` <small>${a.slice(0, 4)}</small>` : ''}</h2><p>${x.length ? `${dura(Math.round(min / 30) * 30) || 'Menos de media hora'} tuyas` : 'Mes libre'}</p>
        <ul>${x.map(({ t, f }) => `<li><button data-a="ficha" data-v="${esc(t.item.id)}|${esc(t.id)}"><time>${f.length > 1 ? `${f.length} veces` : P.fecha(f[0]).getDate()}</time><span>${esc(t.titulo)}<small>${esc(t.item.nombre)}${t.dif === 4 ? ', contratar' : ''}</small></span></button></li>`).join('')}</ul></section>`;
    }).join('');
    return `<div class="band">${pestanas('plan')}<h1>Los próximos 12 meses</h1>${ts.length ? `<p class="bajada">Pasalos a tu calendario y te avisa el teléfono, a las 9 de cada día con tareas.</p><p class="avisos acciones"><button class="btn sec" data-a="modificar">${ico('calendar-cog')}Actualizar o modificar</button><button class="btn sec" data-a="calendario">${ico('calendar-days')}Pasar a mi calendario</button></p>` : ''}${ts.length ? `<div class="meses">${meses}</div>` : `<a class="btn" href="#agregar">${ico('plus')}Agregar elementos</a>`}</div>`;
  },

  vencimientos() {
    const vs = vencimientos();
    return `<div class="band">${pestanas('vencimientos')}<h1>Vencimientos</h1><p class="bajada">Aparecen en Hoy 30 días antes. Las garantías salen de los datos de cada elemento.</p>
      <form class="hacer" data-f="vence"><div class="campos"><label class="todo" for="vn">Qué vence<input id="vn" required maxlength="80" list="vl" placeholder="Ej.: VTV" value="${esc(texto.vn)}"></label>
        <label for="vf">Fecha<input id="vf" type="date" required value="${esc(texto.vf)}"></label>
        <label for="vc">Se repite<select id="vc">${[['', 'No'], ['6m', 'Cada 6 meses'], ['12m', 'Cada año'], ['24m', 'Cada 2 años']].map(([k, n]) => `<option value="${k}"${k === (texto.vc || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <datalist id="vl">${PRESET.map(p => `<option value="${p[0]}">`).join('')}</datalist><button class="btn">Agregar</button></form>
      <div class="atajos">${PRESET.filter(p => !vs.some(v => mismo(v.n, p[0]))).map(([n, c]) => `<button class="pieza" data-a="preset" data-v="${n}|${c}">${ico('plus')}${n}</button>`).join('')}</div>
      ${vs.length ? `<ul class="mats">${vs.map(filaVence).join('')}</ul>` : '<p class="bajada">Todavía no cargaste ninguno.</p>'}</div>`;
  },

  listas() {
    return `<div class="band">${pestanas('listas')}<h1>Listas por ocasión</h1><div class="meses">${[...LISTAS].sort((a, b) => (quinta() ? 0 : !!a.quinta - !!b.quinta)).map(l => {
      const ok = S.listas.find(x => x.id === l.id)?.ok || [], n = l.p.filter(p => ok.includes(p)).length;
      return `<section class="mes"><h2>${ico(l.i)} ${l.n}</h2><p>${n === l.p.length ? 'Todo listo' : `${n} de ${l.p.length}`} ${n ? `<button class="link" data-a="reiniciar" data-v="${l.id}">Empezar de nuevo</button>` : ''}</p>
        ${l.p.map((p, i) => `<label class="check" for="l-${l.id}-${i}"><input id="l-${l.id}-${i}" type="checkbox" data-lista="${l.id}" data-p="${p}"${ok.includes(p) ? ' checked' : ''}><span>${p}</span></label>`).join('')}</section>`;
    }).join('')}</div></div>`;
  },

  jardin() {
    return `<div class="band">${pestanas('jardin')}<h1>Tu jardín, mes a mes</h1><p class="bajada">Para clima templado. Donde hiela, esperá a la última helada para sembrar tomate, zapallo, maíz y albahaca.${['co', 'pe', 'mx'].includes(casa().pais) ? ' En clima tropical o de altura mandan las lluvias y no el mes: tomalo solo como guía.' : ''}</p>
      <section class="ahora"><h2>Ahora, ${mesJardin(0).n}</h2>${verMes(mesJardin(0).v)}</section>
      <h2>Guías</h2><ul class="fallas">${fallas(deTema('Plantas y huerta'))}</ul>
      <h2>Lo que sigue</h2><div class="meses jm">${Array.from({ length: 11 }, (_, k) => mesJardin(k + 1)).map(m => `<section class="mes"><h2>${m.n}</h2>${verMes(m.v)}</section>`).join('')}</div></div>`;
  },

  reparar() {
    const r = P.buscarReparacion(texto.falla || ''), hechas = S.log.filter(l => !l.item).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    return `<div class="band">${pestReparar('reparar')}<h1>¿Qué hay que arreglar o instalar?</h1>
      <form class="contar" data-f="falla"><label class="oculto" for="falla">Problema</label>
        <textarea id="falla" rows="2" placeholder="Ej.: la canilla gotea, inodoro tapado, instalar wifi mesh">${esc(texto.falla)}</textarea>
        ${ia.ok ? `<div>${ia.fotos ? `<label class="btn sec" for="ffotos">${ico('camera')}<span id="ffotos-t">Sumar foto</span></label><input class="oculto" id="ffotos" type="file" accept="image/*" multiple>` : ''}
        <button class="btn" ${ocupado ? 'disabled' : ''}>${ico('sparkles')}${ocupado === 'falla' ? 'Pensando…' : 'Preguntarle a Claude'}</button></div>` : ''}</form>
      ${guiaIA ? `<button class="guia-ia" data-a="guiaia"><b>${esc(guiaIA.titulo)}</b><span>Abrir la guía que armó Claude</span></button>` : ''}
      <h2 id="rt">${texto.falla ? (r.length ? 'Esto puede ser' : 'No está entre las guías') : 'O elegí un tema'}</h2>
      <ul class="fallas" id="fallas">${texto.falla ? fallas(r) : ''}</ul>
      <div id="temas"${texto.falla ? ' hidden' : ''}>${TEMAS.map((x, k) => `<details class="tema" data-k="${k}"${tema === k ? ' open' : ''}><summary>${ico(x.i)}<span>${x.n}</span><small>${x.g.length}</small></summary><ul class="fallas">${fallas(x.g.map(id => REPARACIONES.find(y => y.id === id)))}</ul></details>`).join('')}</div>
      ${hechas.length ? `<h2 id="rh">Reparaciones hechas</h2><ul class="mats">${hechas.map(historia).join('')}</ul>` : ''}</div>`;
  },

  pendientes() {
    const abiertos = S.arreglos, h = P.hoy(), c = casa(), grupos = Object.keys(OFICIOS).map(o => [o, abiertos.filter(a => a.oficio === o)]).filter(x => x[1].length);
    return `<div class="band">${pestReparar('pendientes')}<h1>Arreglos pendientes</h1><p class="bajada">Lo que no vas a hacer vos. Juntá varios del mismo oficio y pagá una sola visita.</p>
      <form class="otro arreglo" data-f="arreglo"><label class="oculto" for="gn">Qué hay que arreglar</label><input id="gn" maxlength="90" required placeholder="Ej.: enchufe del living flojo" value="${esc(texto.gn)}">
        <label class="oculto" for="go">Quién lo hace</label><select id="go"><option value="">Elegir oficio por mí</option>${opOficio('')}</select><button class="btn">Anotar</button></form>
      ${grupos.map(([o, as]) => {
        const plan = visita(o), tel = telefono(c[o]), msg = P.pedido(as);
        return `<section class="oficio"><div class="cab"><h2>${OFICIOS[o]}</h2>${c[o] ? `<span>${tel ? `<a href="tel:${tel}">${esc(c[o])}</a>` : esc(c[o])}</span>` : ''}</div>
        <ul class="mats">${as.map(a => `<li><button class="abre" data-a="arreglo" data-v="${esc(a.id)}"><b>${esc(a.n)}</b><span>${[urgente(a) ? 'No lo dejes esperar' : `Anotado el ${corta(a.desde || h)}`, a.nota].filter(Boolean).map(esc).join('. ')}</span></button></li>`).join('')}</ul>
        ${plan.length ? `<p class="aviso"><span>Aprovechá la visita: en los próximos 3 meses también toca ${plan.map(t => `<b>${esc(t.titulo.toLowerCase())}</b> (${esc(t.item.nombre)})`).join(', ')}.</span><button class="btn sec" data-a="sumarvisita" data-v="${o}">Sumar</button></p>` : ''}
        <div class="acciones"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ico('message-circle')}Pedir presupuesto por WhatsApp</a><button class="btn sec" data-a="copiarpedido" data-v="${o}">${ico('copy')}Copiar</button><button class="btn sec" data-a="oferta" data-v="${esc(`|${as.length > 1 ? `Arreglos: ${OFICIOS[o].toLowerCase()}` : as[0].n.replace(/\|/g, ' ')}|${o}`)}">Revisar lo que me pasaron</button></div>
        ${as.length === 1 && !plan.length && !urgente(as[0]) ? '<p class="nota">Es uno solo. Si puede esperar, fijate qué más hay para el mismo oficio antes de llamar.</p>' : ''}</section>`;
      }).join('') || '<p>No hay nada pendiente. Desde cualquier guía podés tocar «Dejarlo para» y queda acá.</p>'}</div>`;
  },

  presupuestos() {
    const grupos = Object.entries(Object.groupBy ? Object.groupBy(S.presus, o => o.trabajo.trim().toLowerCase()) : S.presus.reduce((g, o) => ((g[o.trabajo.trim().toLowerCase()] ||= []).push(o), g), {}));
    return `<div class="band">${pestReparar('presupuestos')}<h1>¿Está bien ese presupuesto?</h1><p class="bajada">Anotá lo que te pasaron. Separa la mano de obra, revisa los materiales y te dice qué preguntar antes de aceptar.</p>
      <button class="btn" data-a="oferta" data-v="">Revisar un presupuesto</button>
      ${grupos.map(([, os]) => { const c = P.comparar(os); return `<section class="oficio"><h2>${esc(os[0].trabajo)}</h2><ul class="mats">${c.filas.map(f => `<li><button class="abre" data-a="oferta" data-v="${esc(f.o.id)}"><b>${esc(f.o.quien || 'Sin nombre')}: ${plata(f.a.costo)}</b><span>${[f.a.falta ? 'Faltan sumar los materiales' : f.mas ? `${plata(f.mas)} más que el más bajo (${f.pct} %)` : os.length > 1 ? 'El más bajo' : '', f.a.porDia ? `${plata(f.a.porDia)} por persona y por día` : '', f.a.preguntas.length ? plural(f.a.preguntas.length, 'cosa sin aclarar', 'cosas sin aclarar') : 'Todo por escrito'].filter(Boolean).join('. ')}</span></button></li>`).join('')}</ul>
        ${c.nota ? `<p class="nota">${c.nota}</p>` : ''}<button class="btn sec" data-a="oferta" data-v="${esc(`|${os[0].trabajo.replace(/\|/g, ' ')}|${os[0].oficio}`)}">Sumar otro para comparar</button></section>`; }).join('')}
      ${casa().pais === 'ar' ? '<p class="nota ley">En Argentina, la ley 24.240 obliga a quien repara a darte un presupuesto por escrito antes de empezar. Pedilo siempre, aunque sea por mensaje.</p>' : ''}</div>`;
  },

  consumo() {
    const c = casa(), l = c.consumo || [], r = P.consumo(l, c.factura), n = v => Math.round(v).toLocaleString('es-AR'), f = c.factura || {}, tope = r.filas[0], g = tope && APARATOS.find(a => a[0] === tope.a.n)?.[4];
    return `<div class="band">${pestReparar('consumo')}<h1>En qué se te va la luz</h1><p class="bajada">Tocá lo que tenés y después corregí las horas. Los consumos son típicos: el tuyo figura en la etiqueta.</p>
      ${l.length ? `<h2>Por mes</h2><ul class="mats gasto">${r.filas.map(x => `<li><button class="abre" data-a="editaraparato" data-v="${esc(x.a.id)}"><b>${esc(x.a.n)}: ${r.precio ? plata(x.plata) : `${n(x.kwh)} kWh`}</b><span>${r.precio ? `${n(x.kwh)} kWh, ` : ''}${x.pct} % ${r.mes ? 'de tu factura' : 'de lo cargado'}. ${String(x.a.h).replace('.', ',')} h por día, ${x.a.d} días</span><i style="width:${Math.min(100, x.pct)}%"></i></button></li>`).join('')}</ul>
      <p>${r.mes ? r.suma > r.mes * 1.1 ? `<b>Suma ${n(r.suma)} kWh y tu factura dice ${n(r.mes)} por mes.</b> Hay horas de más: corregilas.` : `Suma ${n(r.suma)} de los ${n(r.mes)} kWh por mes de tu factura.${r.suma < r.mes * .7 ? ' Falta cargar algo, o hay una fuga: mirá la guía de la factura cara.' : ''}` : `Suma ${n(r.suma)} kWh por mes.`}</p>
      ${g ? `<p class="aviso"><span>Lo que más gasta es <b>${esc(tope.a.n.toLowerCase())}</b>.${r.precio ? ` Una hora menos por día son ${plata(tope.hora)} por mes.` : ''}</span><button class="btn sec" data-a="reparacion" data-v="${g}">Cómo bajarlo</button></p>` : ''}<h2>Agregar otro</h2>` : ''}
      <div class="atajos">${APARATOS.filter(a => !l.some(x => x.n === a[0])).map(a => `<button class="pieza" data-a="aparato" data-v="${a[0]}">${ico('plus')}${a[0]}</button>`).join('')}<button class="pieza" data-a="aparato" data-v="">${ico('plus')}Otro</button></div>
      <form class="hacer" data-f="factura"><h2>Tu última factura</h2><p class="nota">Con esto se calcula en pesos, con impuestos incluidos.</p><div class="campos">
        <label for="ft">Total ($)<input id="ft" type="number" min="0" step="any" inputmode="decimal" value="${f.total || ''}"></label><label for="fk">kWh consumidos<input id="fk" type="number" min="0" step="any" inputmode="decimal" value="${f.kwh || ''}"></label>
        <label for="fm">Cuántos meses cobra<select id="fm">${[1, 2, 3].map(k => `<option${k === (f.meses || 1) ? ' selected' : ''}>${k}</option>`).join('')}</select></label></div><button class="btn">Guardar</button></form>
      <h2>Cómo gastar menos</h2><ul class="fallas">${fallas(deTema('Gastar menos'))}</ul></div>`;
  },

  alquiler() {
    const a = casa().acta || {}, caja = (k, n, p) => `<li><button class="abre" data-a="acta" data-v="${k}"><b>${n}</b><span>${a[k] ? `Guardada${a[k].fecha ? `, ${corta(a[k].fecha)}` : ''}` : p}</span></button></li>`;
    return `<div class="band">${pestReparar('alquiler')}<h1>Alquiler sin vueltas</h1><p class="bajada">Lo que no queda escrito, después se discute. Acá armás los papeles y ves qué le toca a cada uno.</p>
      <h2>Papeles</h2><ul class="mats">${caja('entrada', 'Acta de entrada', 'El estado de la casa cuando la recibís')}${caja('salida', 'Acta de salida', 'Para devolver las llaves y pedir el depósito')}<li><button class="abre" data-a="avisodueno"><b>Pedir un arreglo al dueño</b><span>Arma el mensaje para mandar</span></button></li></ul>
      <h2>Guías</h2>${casa().pais === 'ar' ? '' : '<p class="nota">Están escritas para Argentina. En tu país las reglas pueden ser otras.</p>'}<ul class="fallas">${fallas(deTema('Alquiler'))}</ul>
      <p class="nota ley">También hay una lista para recibir y otra para dejar un alquiler en <a href="#listas">Plan, Listas</a>.</p></div>`;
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
      ${ya.length ? `<h2>Comprado</h2><ul class="compras">${ya.map(f).join('')}</ul><button class="link" data-a="limpiarcompras">Borrar lo comprado</button>` : ''}${enOtras(v => datosDe(v, 'compras').filter(c => !c.ok).length, 'cosa para comprar', 'cosas para comprar')}</div>`;
  },
};

const historia = l => `<li><span>${esc(l.titulo)}<small>${[corta(l.fecha), l.km ? `${l.km.toLocaleString('es-AR')} km` : '', l.costo ? `Costó ${plata(l.costo)}` : '', ahorro(l) > 0 ? `Ahorraste ${plata(ahorro(l))}` : '', l.nota].filter(Boolean).map(esc).join(' · ')}</small></span><button class="solo" data-a="borrarlog" data-v="${esc(l.id)}" aria-label="Borrar registro">${ico('x')}</button></li>`;
const pestReparar = v => `<nav class="pestanas scroll" aria-label="Reparar">${[['reparar', 'Guías'], ['pendientes', `Pendientes${S.arreglos.length ? ` (${S.arreglos.length})` : ''}`], ['presupuestos', 'Presupuestos'], ['consumo', 'Consumo'], ['alquiler', 'Alquiler']].map(([k, n]) => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const opOficio = sel => Object.entries(OFICIOS).map(([k, n]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${n}</option>`).join('');
const urgente = a => !!REPARACIONES.find(r => r.id === a.guia)?.urge;
const telefono = s => { const n = /\+?\d[\d\s().-]{5,}\d/.exec(s || ''); return n ? n[0].replace(/[^\d+]/g, '') : ''; };
// Lo profesional que ya está en el plan para ese oficio y todavía no se anotó.
const visita = o => tareas().filter(t => t.dif === 4 && P.dias(P.hoy(), t.prox) <= 90 && oficio(`${t.item.tipo}.${t.id}`) === o && !S.arreglos.some(a => a.tarea === `${t.item.id}|${t.id}`));
const deTema = n => TEMAS.find(x => x.n === n).g.map(id => REPARACIONES.find(y => y.id === id));
let tema = -1; // el que está abierto, para volver a él
const fallas = r => r.map(x => `<li><button data-a="reparacion" data-v="${x.id}">${ico(x.i)}<span><b>${x.titulo}</b>${esUrgencia(x.id) || x.info ? '' : nivel(x.dif)}</span></button></li>`).join('');

const sinRevisar = clave => { const q = revisor(clave); return q.length ? `<p class="aviso"><span>Guía general, todavía sin revisar por ${q.map(x => `un ${x}`).join(' ni ')} matriculado. Ante la duda, ${q[0] === 'abogado' ? 'consultá' : 'no sigas'}.</span></p>` : ''; };
const opAmb = id => (amb(id) ? '' : '<option value="" selected>Elegir</option>') + ambientes().map(a => `<option value="${esc(a.id)}"${a.id === id ? ' selected' : ''}>${esc(a.n)}</option>`).join('');
const sueltos = () => S.items.filter(i => !amb(i.amb));
function piezaMia(i) {
  const t = P.tareasDe(i).filter(x => x.on).sort((a, b) => (a.prox < b.prox ? -1 : 1))[0];
  return `<button class="pieza mia${t && t.prox < P.hoy() ? ' tarde' : ''}" data-a="item" data-v="${esc(i.id)}">${ico(TIPO[i.tipo]?.i)}<span>${esc(i.nombre)}<small>${t ? cuando(t.prox) : 'Sin plan'}</small></span></button>`;
}

// Techo arriba, suelo abajo y el resto en pisos de hasta cuatro ambientes, parejos.
function dibujo(piezas, enlaces) {
  const as = ambientes(), en = u => as.filter(a => a.uso === u), dentro = as.filter(a => !['Techo', 'Exterior', 'Jardín'].includes(a.uso));
  const pisos = Math.ceil(dentro.length / 4), base = Math.floor(dentro.length / pisos), chicos = pisos - dentro.length % pisos;
  const ancho = dentro.map((_, i) => 12 / (i < chicos * base ? base : base + 1));
  const caja = (a, clase, st = '') => `<section class="amb ${clase}"${st}><h2>${enlaces ? `<a href="#${slug(a.id)}">${esc(a.n)}</a>` : esc(a.n)}</h2><div>${piezas(a) || '<p>Nada cargado</p>'}</div></section>`;
  const afuera = en('Exterior').map(a => caja(a, 'exterior')).join('') + en('Jardín').map(a => caja(a, 'jardin')).join('');
  return `${quinta() ? `<div class="casa afuera">${afuera}</div>` : ''}<div class="casa">${en('Techo').map(a => caja(a, 'techo')).join('')}${dentro.map((a, i) => caja(a, 'cuarto', ` style="--s:${ancho[i]};--m:${i === dentro.length - 1 && i % 2 === 0 ? 12 : 6}"`)).join('')}${quinta() ? '' : afuera}</div>`;
}

// Lo que el catálogo sumó después de cargar la casa: tareas nuevas y elementos escritos a mano que ahora tienen guía.
function novedades() {
  const r = [];
  for (const i of S.items) {
    const tipo = i.tipo === 'otro' && !i.sinGuia ? P.detectar(i.nombre)[0]?.tipo : i.tipo;
    const ts = (TIPO[tipo]?.t || []).filter(t => !i.plan?.[t.id]);
    if (ts.length) r.push({ i, tipo, ts });
  }
  return r;
}
function avisoNuevo() {
  const n = novedades(), k = n.reduce((s, x) => s + x.ts.length, 0);
  return k ? `<p class="aviso nuevo">${ico('sparkles')}<span><b>${plural(k, 'mantenimiento nuevo', 'mantenimientos nuevos')} para lo que ya cargaste.</b> ${n.slice(0, 4).map(x => esc(x.i.nombre)).join(', ')}${n.length > 4 ? ' y más' : ''}.</span><button class="btn am" data-a="ponerse">Sumar al plan</button><button class="link" data-a="ignorar">No, gracias</button></p>` : '';
}
const ocupados = () => { const o = {}; for (const t of tareas()) if (P.fecha(t.prox).getDay() === 6) o[t.prox] = (o[t.prox] || 0) + 1; return o; };
function cargar(lista, msg) {
  const o = ocupados(), ids = lista.map(s => {
    const id = nuevoId(), plan = {};
    for (const t of TIPO[s.tipo]?.t || []) plan[t.id] = { on: true, prox: P.primera(t, o, norte(), P.hoy(), ritmo()), ...estirar(t, s.tipo) };
    poner('items', { id, tipo: s.tipo, nombre: s.nombre.trim() || TIPO[s.tipo]?.n || 'Elemento', amb: s.amb, marca: s.marca || '', plan });
    return id;
  });
  avisar(msg, () => ids.forEach(i => sacar('items', i)));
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
  leerRuta();
  const f = document.activeElement, id = main.contains(f) && f.id, pos = id && [f.selectionStart, f.selectionEnd], sx = $('.cinta')?.scrollLeft;
  main.innerHTML = VISTAS[vista]();
  const pest = $('.pestanas [aria-current]'); if (pest) pest.parentNode.scrollLeft = pest.offsetLeft - pest.parentNode.offsetLeft - 60;
  if (sx) $('.cinta') && ($('.cinta').scrollLeft = sx);
  if (id) { const e = document.getElementById(id); e?.focus({ preventScroll: true }); try { pos[0] != null && e.setSelectionRange(...pos); } catch { /* select, file */ } }
  const vs = viviendas(), va = vs.find(v => v.viv === activa()); $('#viv').hidden = vs.length < 2;
  $('#viv').innerHTML = `${ico(icoViv(va))}<span>${esc(nomViv(va))}</span>${ico('chevron-down')}`; $('#viv').setAttribute('aria-label', `Vivienda: ${nomViv(va)}. Cambiar`);
  const n = S.compras.filter(c => !c.ok).length;
  $('#nav').innerHTML = NAV.map(([k, t, i]) => `<a href="#${k}"${k === vista || (k === 'casa' && ['agregar', 'ambientes', 'ambiente', 'inicio'].includes(vista)) || (k === 'plan' && ['vencimientos', 'listas', 'jardin'].includes(vista)) || (k === 'reparar' && ['pendientes', 'presupuestos', 'consumo', 'alquiler'].includes(vista)) ? ' aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${k === 'compras' && n ? `<em aria-label="${n} pendientes">${n}</em>` : ''}</a>`).join('');
}

function avisar(msg, deshacer) {
  clearTimeout(limpiarToast);
  toast.innerHTML = `<span>${esc(msg)}</span>${deshacer ? '<button>Deshacer</button>' : ''}`;
  (dlg.open ? dlg : document.body).append(toast); // sobre la ficha, si hay una abierta
  toast.hidden = false;
  if (deshacer) toast.querySelector('button').onclick = () => { toast.hidden = true; deshacer(); };
  limpiarToast = setTimeout(() => { toast.hidden = true; }, 7000);
}

// Fichas
const cab = (t, sub) => `<div class="cab"><div><h2 id="dlg-t">${esc(t)}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="solo" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>`;
const opU = u => `<option value="d"${u === 'd' ? ' selected' : ''}>días</option><option value="m"${u === 'm' ? ' selected' : ''}>meses</option>`;

// Lo que ayuda a decidir: la cuenta y dejarlo para otro.
function decidir(t, clave, tarea) {
  if (tarea && t.dif === 1) return '';
  const o = oficio(clave), ya = S.arreglos.some(a => (tarea ? a.tarea === tarea : a.guia === clave && clave));
  return `<div class="decidir">${t.dif < 4 && !t.tabla ? `<details class="cuenta" data-min="${t.min || 0}" data-dif="${t.dif}"><summary>¿Me conviene? Hacé la cuenta</summary><div class="campos">
      <label for="qc">Cuánto te cobran<input id="qc" type="number" min="0" step="any" inputmode="decimal" placeholder="Mano de obra y materiales"></label>
      <label for="qm">Cuánto gastás vos<input id="qm" type="number" min="0" step="any" inputmode="decimal" placeholder="Materiales y herramientas"></label></div><p id="qr" role="status">Poné los dos números. Contá las herramientas que tengas que comprar.</p></details>` : ''}
    ${t.tabla ? '' : `<button class="btn sec" data-a="dejar" data-v="${esc(clave)}" data-t="${esc(tarea || '')}" data-n="${esc(t.item ? `${t.titulo} (${t.item.nombre})` : t.titulo)}"${ya ? ' disabled' : ''}>${ico('clipboard-list')}${ya ? 'Está en pendientes' : `Dejarlo para ${o === 'otro' ? 'un profesional' : `el ${OFICIOS[o].toLowerCase()}`}`}</button>`}</div>`;
}
function cuenta() {
  const d = $('.cuenta'), num = id => ($(id).value === '' ? NaN : parseFloat($(id).value)), c = num('#qc'), m = num('#qm'), r = P.conviene(c, m, +d.dataset.min);
  if ($('#hp') && c >= 0) $('#hp').value = c;
  if ($('#hc') && m >= 0) $('#hc').value = m;
  $('#qr').innerHTML = !r ? 'Poné los dos números. Contá las herramientas que tengas que comprar.'
    : r.ahorro <= 0 ? '<b>Contratalo.</b> Haciéndolo vos gastás lo mismo o más.'
      : `<b>Haciéndolo vos te ahorrás ${plata(r.ahorro)}.</b> ${r.hora ? `Lleva cerca de ${dura(+d.dataset.min)}: ${plata(r.hora)} por cada hora tuya.` : ''}${d.dataset.dif === '3' ? ' Ojo: es difícil, y si sale mal lo pagás dos veces.' : ''}`;
}

const wa = t => 'https://wa.me/?text=' + encodeURIComponent(t);
const copiarTexto = (t, ok) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => avisar(ok), () => avisar('El navegador no deja copiar desde acá.'));
const textoAviso = () => P.aviso({ que: val('ad-que') || '…', a: val('ad-a'), desde: val('ad-desde') && corta(val('ad-desde')), dir: val('ad-dir'), urge: $('#ad-urge').checked });
function verAviso() { const t = textoAviso(); $('#ad-msg').textContent = t; $('#ad-wa').href = wa(t); }
const leerActa = () => Object.fromEntries([...dlg.querySelectorAll('[data-acta]')].map(e => [e.dataset.acta, e.value.trim()]));
const textoActa = v => { const o = leerActa(); return P.acta(v, { ...o, fecha: o.fecha.split('-').reverse().join('/') }, ambientes(), v === 'salida' ? casa().acta?.entrada : null); };
function guardarActa(v) { const c = casa(); poner('casa', { ...c, acta: { ...c.acta, [v]: leerActa() } }); }
function verAparato() {
  const a = { w: +val('gw'), h: +val('gh'), d: +val('gd') }, r = P.consumo([a], casa().factura), f = r.filas[0];
  $('#gr').innerHTML = `<b>${Math.round(f.kwh)} kWh por mes${r.precio ? `, ${plata(f.plata)}` : ''}.</b>${r.precio && a.h > 1 ? ` Una hora menos por día te ahorra ${plata(f.hora)}.` : ''}`;
}
function leerOferta() {
  const o = { ok: [...dlg.querySelectorAll('[data-ok]:checked')].map(x => x.dataset.ok) };
  for (const k of ['trabajo', 'quien', 'oficio', 'modo']) o[k] = val('p-' + k);
  for (const k of ['total', 'extra', 'mat', 'tienda', 'dias', 'gente', 'adelanto', 'ref']) o[k] = Math.max(0, parseFloat(val('p-' + k)) || 0);
  return o;
}
function revisarOferta() {
  const o = leerOferta(), a = P.revisar(o), msg = P.consulta(o);
  $('#p-mat').closest('label').hidden = o.modo !== 'd';
  $('#p-busca').href = 'https://www.google.com/search?q=' + encodeURIComponent(`cuánto cobra por día ${o.oficio === 'otro' ? o.trabajo : OFICIOS[o.oficio].toLowerCase()} mano de obra ${pais()[0]} ${P.hoy().slice(0, 4)}`);
  $('#p-res').innerHTML = !a ? '' : `<h3>Cómo queda</h3><dl class="tabla">${[['Lo que vas a pagar en total', plata(a.costo) + (a.falta ? ' más los materiales' : '')], a.mano > 0 && ['Mano de obra', plata(a.mano)], a.porDia && ['Por persona y por día', plata(a.porDia)]].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${a.avisos.length ? `<h3>Para mirar</h3><ul class="puntos">${a.avisos.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${a.preguntas.length ? `<h3>Antes de aceptar, preguntá</h3><ul class="puntos">${a.preguntas.map(x => `<li>${x}</li>`).join('')}</ul><div class="acciones"><a class="btn sec" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ico('message-circle')}Mandar por WhatsApp</a><button type="button" class="btn sec" data-a="copiarpreguntas">${ico('copy')}Copiar</button></div>` : ''}`;
}

const enLista = n => S.compras.some(c => !c.ok && mismo(c.n, n));
const material = (n, cant, para) => `<li><span>${esc(n)}${cant ? `<small>${esc(cant)}</small>` : ''}</span><button class="link" data-a="sumar" data-n="${esc(n)}" data-c="${esc(cant)}" data-p="${esc(para)}"${enLista(n) ? ' disabled>En la lista' : '>Agregar a compras'}</button></li>`;
// Urgencias: los pasos primero, sin cuentas ni dificultad en el medio.
const esUrgencia = id => TEMAS[0].g.includes(id) || id === 'c-vibora';
const urgencia = r => `<ol class="ya">${r.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol><p class="ojo">${ico('triangle-alert')}<span>${esc(r.ojo)}</span></p>
    <h3>Cuándo llamar a alguien</h3><p>${esc(r.llama)}</p>${r.mat.length ? `<h3>Para tener en casa</h3><ul class="mats">${r.mat.map(([n, c]) => material(n, c, 'Urgencias')).join('')}</ul>` : ''}
    ${revisor(r.id).length ? `<p class="nota">Guía general, todavía sin revisar por un ${revisor(r.id)[0]} matriculado.</p>` : ''}`;
function guia(t, para, clave = '', tarea = '') {
  const comp = (n, cant) => material(n, cant, para);
  const ayuda = t.llama ? `<h3>${t.info ? 'Cuándo pedir ayuda' : 'Cuándo parar y llamar a alguien'}</h3><p>${esc(t.llama)}</p>` : '';
  return `${t.info ? '' : `<p class="datos">${nivel(t.dif)}${t.min ? `<span>${ico('clock')}${dura(t.min)}</span>` : ''}${t.cada ? `<span>${ico('calendar-days')}${P.textoCada(t.cada)}${t.km ? ` o ${t.km.toLocaleString('es-AR')} km` : ''}${t.temp ? ', solo en temporada' : ''}</span>` : ''}</p>`}
    ${t.tabla || t.info ? '' : `<p class="conviene">${CONVIENE[t.dif]}</p>`}
    ${t.info ? '' : decidir(t, clave, tarea)}
    ${t.ia ? '<p class="nota">Esta guía la generó Claude a partir de lo que contaste. Puede equivocarse: ante la duda, consultá a un técnico.</p>' : ''}
    ${t.porque ? `<p>${esc(t.porque)}</p>` : ''}${t.ojo ? `<p class="ojo">${ico('triangle-alert')}<span>${esc(t.ojo)}</span></p>` : ''}
    ${t.info ? '' : ayuda}
    ${t.tabla ? `<dl class="tabla">${t.tabla.map(([n, x, c]) => `<div><dt>${c ? `<i style="background:${c}"></i>` : ''}${esc(n)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : ''}
    ${t.pasos.length ? `<h3>${t.dif === 4 ? 'Qué pedir y qué mirar' : t.info ? 'Paso a paso' : 'Cómo se hace'}</h3><ol>${t.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}
    ${t.info ? ayuda : ''}
    ${t.mat.length ? `<h3>Materiales</h3><ul class="mats">${t.mat.map(m => comp(...m)).join('')}</ul>` : ''}
    ${t.h.length ? `<h3>Herramientas</h3><ul class="mats">${t.h.map(h => comp(h, '')).join('')}</ul>` : ''}`;
}

const registrar = (f, v, km) => `<form class="hacer" data-f="${f}" data-v="${esc(v)}"><h3>Registrar como hecha</h3><div class="campos">
        <label for="hf">Fecha<input id="hf" type="date" required max="${P.hoy()}" value="${P.hoy()}"></label>
        <label for="hc">Cuánto gastaste<input id="hc" type="number" min="0" step="any" inputmode="decimal" placeholder="Opcional"></label>
        <label for="hp">Cuánto te cobraban<input id="hp" type="number" min="0" step="any" inputmode="decimal" placeholder="Opcional"></label>${km === undefined ? '' : `
        <label for="hk">Kilómetros<input id="hk" type="number" min="0" inputmode="numeric" value="${km || ''}"></label>`}
        <label class="todo" for="hn">Nota<input id="hn" maxlength="300" placeholder="Quién lo hizo, qué se cambió"></label></div>
        <button class="btn">${ico('check')}Marcar como hecha</button></form>`;

function agenda(t) {
  const p = P.partes(t.cada), q = new URLSearchParams({ action: 'TEMPLATE', text: `${t.titulo} (${t.item.nombre})`, dates: `${t.prox}/${P.masDias(t.prox, 1)}`.replace(/-/g, ''), details: t.pasos.map((x, i) => `${i + 1}. ${x}`).join('\n').slice(0, 1200) });
  const meses = t.temp && Array.from({ length: 12 }, (_, m) => m + 1).filter(m => P.enTemporada(t, `2027-${String(m).padStart(2, '0')}-15`, norte()));
  if (p) q.set('recur', `RRULE:FREQ=${p.u === 'd' ? 'DAILY' : 'MONTHLY'};INTERVAL=${p.n}${meses ? `;BYMONTH=${meses}` : ''}`);
  return 'https://calendar.google.com/calendar/render?' + q;
}

const FICHAS = {
  ficha(v) {
    const t = buscarTarea(v); if (!t) return '';
    const p = P.partes(t.cada) || { n: 6, u: 'm' };
    return cab(t.titulo, `${esc(t.item.nombre)}, ${esc(ambN(t.item.amb))}${t.on ? `. ${t.prox < P.hoy() ? '' : 'Próxima: '}${cuando(t.prox).toLowerCase()}` : '. Desactivada'}`) + sinRevisar(`${t.item.tipo}.${t.id}`) + guia(t, t.item.nombre, `${t.item.tipo}.${t.id}`, v) + `
      ${registrar('hacer', v, t.item.tipo === 'auto' ? P.kmEn(t.item, P.hoy()) : undefined)}
      ${t.on ? `<div class="acciones"><button class="btn sec" data-a="posponer" data-v="${esc(v)}">Posponer una semana</button><a class="btn sec" href="${esc(agenda(t))}" target="_blank" rel="noopener">${ico('calendar-days')}Google Calendar</a></div>` : ''}
      <details><summary>Cambiar frecuencia o fecha</summary><form data-f="ajustar" data-v="${esc(v)}"><div class="campos">
        <label for="an">Cada<input id="an" type="number" min="1" max="600" required value="${p.n}"></label><label for="au">Unidad<select id="au">${opU(p.u)}</select></label>
        ${t.km ? `<label for="ak">O cada (km)<input id="ak" type="number" min="500" required value="${t.km}"></label>` : ''}
        <label for="ap">Próxima vez<input id="ap" type="date" required value="${t.prox || P.hoy()}"></label></div>
        <label class="check" for="ao"><input id="ao" type="checkbox"${t.on ? ' checked' : ''}>Incluir en el plan</label><button class="btn sec">Guardar cambios</button></form></details>`;
  },
  reparacion(v) { const r = REPARACIONES.find(x => x.id === v); return r && esUrgencia(v) ? cab(r.titulo) + urgencia(r) : r ? cab(r.titulo) + sinRevisar(r.id) + guia(r, 'Reparación', r.id) + (r.info ? '' : registrar('reparada', r.titulo)) : ''; },
  guiaia() { return guiaIA ? cab(guiaIA.titulo) + guia(guiaIA, 'Reparación') + registrar('reparada', guiaIA.titulo) : ''; },
  arreglo(v) {
    const a = S.arreglos.find(x => x.id === v); if (!a) return '';
    const g = a.tarea ? buscarTarea(a.tarea) && ['ficha', a.tarea] : REPARACIONES.some(r => r.id === a.guia) && ['reparacion', a.guia];
    return cab(a.n, OFICIOS[a.oficio]) + `${g ? `<p><button class="link" data-a="${g[0]}" data-v="${esc(g[1])}">Ver la guía: qué pedir y qué mirar</button></p>` : ''}
      <form data-f="editararreglo" data-v="${esc(v)}"><div class="campos"><label class="todo" for="en">Qué hay que arreglar<input id="en" required maxlength="90" value="${esc(a.n)}"></label>
        <label for="eo">Quién lo hace<select id="eo">${opOficio(a.oficio)}</select></label>
        <label class="todo" for="et">Detalle para el presupuesto<input id="et" maxlength="300" placeholder="Medidas, desde cuándo pasa, qué probaste" value="${esc(a.nota)}"></label></div>
        <div class="acciones"><button class="btn sec">Guardar</button><button type="button" class="btn sec rojo" data-a="borrararreglo" data-v="${esc(v)}">${ico('trash-2')}Ya no hace falta</button></div></form>
      ${registrar('arreglada', v)}`;
  },
  modificar(v) {
    const { dia, max } = ritmo(), n = novedades().reduce((s, x) => s + x.ts.length, 0), con = S.items.filter(i => P.tareasDe(i).length);
    return cab('Actualizar o modificar el plan') + `
      <h3>Reacomodar fechas</h3><div class="campos">
        <label for="m-dia">Qué día te queda bien<select id="m-dia" data-ritmo="dia">${[1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}"${d === dia ? ' selected' : ''}>${DIAS[d][0].toUpperCase() + DIAS[d].slice(1)}</option>`).join('')}</select></label>
        <label for="m-max">Tareas por semana<select id="m-max" data-ritmo="porSemana">${[1, 2, 3, 4, 5].map(d => `<option${d === max ? ' selected' : ''}>${d}</option>`).join('')}</select></label></div>
      <div id="m-botones">${botonesPlan()}</div>
      <p class="nota">Lo de seguridad atrasado va primero, aunque se pase del límite. Si ya pasaste el plan al calendario, volvé a pasarlo.</p>
      ${n ? `<h3>Novedades</h3><p>Hay ${plural(n, 'mantenimiento nuevo', 'mantenimientos nuevos')} para lo que tenés cargado.</p><div class="acciones"><button class="btn sec" data-a="ponerse">Sumar al plan</button></div>` : ''}
      <h3>Tarea por tarea</h3><p class="nota">Destildá lo que no querés. Los cambios se guardan solos.</p>
      ${con.map(i => { const ts = P.tareasDe(i); return `<details${i.id === v ? ' open' : ''}><summary>${esc(i.nombre)} <small>${ts.filter(t => t.on).length} de ${ts.length}</small></summary>${ts.map(t => {
        const k = `${i.id}|${t.id}`, p = P.partes(t.cada) || { n: 6, u: 'm' }, q = esc(t.titulo);
        return `<fieldset class="deplan" data-plan="${esc(k)}"><legend class="oculto">${q}</legend><label class="check"><input type="checkbox" data-c="on"${t.on ? ' checked' : ''}>${q}</label>
          <div class="campos"${t.on ? '' : ' hidden'}><label>Cada<input type="number" min="1" max="600" required data-c="n" value="${p.n}"></label><label>Unidad<select data-c="u">${opU(p.u)}</select></label><label>Próxima vez<input type="date" required data-c="prox" value="${t.prox}"></label></div></fieldset>`; }).join('')}</details>`; }).join('')}
      <div class="acciones"><a class="btn sec" href="#agregar" data-cierra>${ico('plus')}Agregar elementos</a></div>`;
  },
  viviendas() {
    return cab('Tus viviendas') + `<ul class="mats">${viviendas().map(v => { const n = datosDe(v.viv, 'items').length, k = semanaDe(v.viv), si = v.viv === activa(); return `<li>${ico(icoViv(v))}<button class="abre" data-a="irviv" data-v="${esc(v.viv)}"${si ? ' aria-current="true"' : ''}><b>${esc(nomViv(v))}</b><span>${si ? 'Es la que estás viendo. ' : ''}${n ? `${plural(n, 'elemento', 'elementos')}, ${k ? plural(k, 'tarea', 'tareas') : 'nada'} esta semana` : 'Sin cargar'}</span></button>${si ? ico('check') : ''}</li>`; }).join('')}</ul>
      <form data-f="vivienda"><h3>Agregar otra</h3><div class="campos"><label for="nv-n">Nombre<input id="nv-n" maxlength="40" placeholder="Ej.: La quinta, Lo de mamá"></label><label for="nv-t">Qué es<select id="nv-t">${TIPOCASA.map(([k, t]) => `<option value="${k}"${k === 'quinta' ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <p class="nota">Cada una tiene sus elementos, su plan, sus compras y sus contactos.</p><button class="btn">Agregar</button></form>`;
  },
  borrarviv() {
    const v = viviendas().find(x => x.viv === activa()), n = datosDe(v.viv, 'items').length, l = datosDe(v.viv, 'log').length;
    return cab(`¿Borrar ${nomViv(v)}?`) + `<p>Se borra todo lo suyo: ${plural(n, 'elemento', 'elementos')}, ${plural(l, 'registro', 'registros')} del historial, compras, vencimientos y presupuestos. Tus otras viviendas quedan igual.</p><div class="acciones"><button class="btn sec rojo" data-a="borrarvivsi">${ico('trash-2')}Borrar</button><button class="btn sec" data-a="cerrar">No, dejarla</button></div>`;
  },
  editaraparato(v) {
    const a = (casa().consumo || []).find(x => x.id === v); if (!a) return '';
    return cab(a.n) + `<form class="gasta" data-f="editaraparato" data-v="${esc(v)}"><div class="campos"><label class="todo" for="gn1">Nombre<input id="gn1" required maxlength="60" value="${esc(a.n)}"></label>
      <label for="gw">Potencia (watts)<input id="gw" type="number" required min="1" max="20000" step="any" inputmode="decimal" value="${a.w}"></label><label for="gh">Horas por día<input id="gh" type="number" required min="0" max="24" step="any" inputmode="decimal" value="${a.h}"></label><label for="gd">Días por mes<input id="gd" type="number" required min="0" max="31" value="${a.d}"></label></div>
      <p class="nota">Media hora es 0,5. Heladera y freezer: dividí los kWh por año de la etiqueta por 8,76 y te da los watts.</p><p id="gr" role="status"></p>
      <div class="acciones"><button class="btn">Guardar</button><button type="button" class="btn sec rojo" data-a="borraraparato" data-v="${esc(v)}">${ico('trash-2')}Quitar</button></div></form>`;
  },
  acta(v) {
    const c = casa(), o = c.acta?.[v] || {}, otra = v === 'salida' ? c.acta?.entrada : null, x = { dir: otra?.dir, due: otra?.due, inq: otra?.inq, fecha: P.hoy(), ...o };
    const campo = (k, n, ph = '', t = 'text') => `<label for="ac-${k}">${n}<input id="ac-${k}" data-acta="${k}" type="${t}" maxlength="120" placeholder="${ph}" value="${esc(x[k])}"></label>`;
    return cab(v === 'salida' ? 'Acta de salida' : 'Acta de entrada', 'Se guarda sola mientras escribís') + `<form class="acta" data-f="nada" data-v="${v}"><div class="campos"><label class="todo" for="ac-dir">Dirección<input id="ac-dir" data-acta="dir" maxlength="120" value="${esc(x.dir)}"></label>${campo('due', 'Dueño o inmobiliaria')}${campo('inq', 'Inquilino')}${campo('fecha', 'Fecha', '', 'date')}</div>
      <h3>Estado de cada ambiente</h3><p class="nota">Recorré paredes, piso, techo, ventanas, luces, enchufes y canillas. Anotá lo que esté mal.</p><div class="campos">${ambientes().map(a => `<label class="todo" for="ac-amb-${esc(a.id)}">${esc(a.n)}<textarea id="ac-amb-${esc(a.id)}" data-acta="amb-${esc(a.id)}" rows="2" maxlength="600" placeholder="Ej.: mancha de humedad en el rincón, persiana trabada">${esc(x['amb-' + a.id])}</textarea>${otra?.['amb-' + a.id] ? `<small>Al entrar: ${esc(otra['amb-' + a.id])}</small>` : ''}</label>`).join('')}</div>
      <h3>Medidores y llaves</h3><div class="campos">${campo('luz', 'Luz')}${campo('gas', 'Gas')}${campo('agua', 'Agua')}${campo('llaves', 'Llaves', 'Ej.: 2 juegos')}</div>
      <div class="acciones"><button type="button" class="btn" data-a="copiaracta" data-v="${v}">${ico('copy')}Copiar el acta</button><a class="btn sec" id="ac-wa" target="_blank" rel="noopener">${ico('message-circle')}WhatsApp</a></div><p class="nota">Pegala en un documento para imprimir y firmar, o mandala y pedí que contesten que están de acuerdo. Las fotos van aparte.</p></form>`;
  },
  avisodueno() {
    const d = casa().acta?.entrada || {};
    return cab('Pedir un arreglo al dueño') + `<form class="avisodue" data-f="nada"><div class="campos"><label class="todo" for="ad-que">Qué pasa<textarea id="ad-que" rows="3" maxlength="600" placeholder="Ej.: el calefón se apaga solo y no hay agua caliente"></textarea></label>
      <label for="ad-a">A quién<input id="ad-a" maxlength="60" value="${esc(d.due)}"></label><label for="ad-desde">Desde cuándo<input id="ad-desde" type="date" max="${P.hoy()}"></label><label class="todo" for="ad-dir">Dirección<input id="ad-dir" maxlength="120" value="${esc(d.dir)}"></label></div>
      <label class="check" for="ad-urge"><input id="ad-urge" type="checkbox">Es urgente: hay riesgo o el daño crece</label>
      <h3>Mensaje</h3><p id="ad-msg" class="mensaje"></p><div class="acciones"><a class="btn" id="ad-wa" target="_blank" rel="noopener">${ico('message-circle')}Mandar por WhatsApp</a><button type="button" class="btn sec" data-a="copiaraviso">${ico('copy')}Copiar</button></div></form>`;
  },
  oferta(v) {
    const [id, trab, of] = v.split('|'), o = S.presus.find(x => x.id === id) || { trabajo: trab || '', oficio: of || 'otro', modo: 's', ok: [] };
    const num = (k, t, ph) => `<label for="p-${k}">${t}<input id="p-${k}" type="number" min="0" step="any" inputmode="decimal" placeholder="${ph}" value="${o[k] || ''}"></label>`;
    return cab('Revisar un presupuesto') + `<form class="oferta" data-f="oferta" data-v="${esc(o.id || '')}"><div class="campos">
        <label class="todo" for="p-trabajo">Qué trabajo es<input id="p-trabajo" required maxlength="90" list="p-tr" placeholder="Ej.: cambiar la membrana" value="${esc(o.trabajo)}"></label><datalist id="p-tr">${[...new Set(S.presus.map(x => x.trabajo))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
        <label for="p-quien">Quién lo pasó<input id="p-quien" maxlength="60" placeholder="Nombre" value="${esc(o.quien)}"></label><label for="p-oficio">Oficio<select id="p-oficio">${opOficio(o.oficio)}</select></label>
        <label for="p-total">Total<input id="p-total" type="number" required min="1" step="any" inputmode="decimal" value="${o.total || ''}"></label>${num('extra', 'Más IVA u otro (%)', '0 si es final')}</div>
      <h3>Materiales</h3><div class="campos"><label class="todo" for="p-modo">En ese total<select id="p-modo">${[['s', 'Van incluidos, sin detalle'], ['d', 'Van incluidos y dice cuánto son'], ['y', 'No van: los compro yo']].map(([k, n]) => `<option value="${k}"${k === o.modo ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        ${num('mat', 'Lo que te cobra', 'Si lo dice')}${num('tienda', 'Lo que salen en la tienda', 'Buscalos vos')}</div>
      <h3>Trabajo y pago</h3><div class="campos">${num('dias', 'Días de trabajo', 'Ej.: 2')}${num('gente', 'Personas', '1')}${num('adelanto', 'Adelanto que pide', '0')}${num('ref', 'Un día de ese oficio en tu zona', 'Opcional')}</div>
        <p class="nota"><a id="p-busca" target="_blank" rel="noopener">Buscar valores de referencia</a>. Los sitios se contradicen: mirá dos o tres.</p>
      <fieldset><legend>Qué dice por escrito</legend>${P.ESCRITO.map(([k, n]) => `<label class="check" for="pk-${k}"><input type="checkbox" id="pk-${k}" data-ok="${k}"${o.ok.includes(k) ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>
      <div id="p-res" role="status"></div>
      <div class="acciones"><button class="btn">Guardar y comparar</button>${o.id ? `<button type="button" class="btn sec rojo" data-a="borraroferta" data-v="${esc(o.id)}">${ico('trash-2')}Borrar</button>` : ''}</div></form>`;
  },
  item(v) {
    const i = S.items.find(x => x.id === v); if (!i) return '';
    const log = S.log.filter(l => l.item === v).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    return cab(i.nombre, esc(ambN(i.amb))) + `<h3>Mantenimientos</h3><ul class="mats">${P.tareasDe(i).map(t => `<li><button class="abre" data-a="ficha" data-v="${esc(i.id)}|${esc(t.id)}"><b>${esc(t.titulo)}</b><span>${P.textoCada(t.cada)}, ${t.on ? cuando(t.prox).toLowerCase() : 'desactivada'}</span></button></li>`).join('') || '<li>Todavía no tiene. Sumá uno acá abajo.</li>'}</ul>
      <details${P.tareasDe(i).length ? '' : ' open'}><summary>Sumar un mantenimiento propio</summary><form data-f="propia" data-v="${esc(v)}"><div class="campos"><label class="todo" for="pt">Qué hay que hacer<input id="pt" required maxlength="90"></label>
        <label for="pn">Cada<input id="pn" type="number" min="1" max="600" required value="6"></label><label for="pu">Unidad<select id="pu">${opU('m')}</select></label></div><button class="btn sec">Sumar</button></form></details>
      <form data-f="item" data-v="${esc(v)}"><h3>Datos</h3><div class="campos">
        <label for="in">Nombre<input id="in" required maxlength="60" value="${esc(i.nombre)}"></label>
        <label for="ia">Ambiente<select id="ia">${opAmb(i.amb)}</select></label>
        <label for="im">Marca y modelo<input id="im" maxlength="80" value="${esc(i.marca)}"></label>
        <label for="iy">Instalado en<input id="iy" type="number" min="1900" max="2100" placeholder="Año" value="${esc(i.anio)}"></label>
        <label for="ig">Garantía hasta<input id="ig" type="date" value="${esc(i.garantia)}"></label>
        ${i.tipo === 'auto' ? `<label for="ik">Kilómetros hoy<input id="ik" type="number" min="0" inputmode="numeric" placeholder="Ej.: 64000" value="${P.kmEn(i, P.hoy()) || ''}"></label><label for="iq">Km por mes, más o menos<input id="iq" type="number" min="0" inputmode="numeric" placeholder="Ej.: 1000" value="${esc(i.kmMes || '')}"></label>` : ''}
        <label class="todo" for="io">Notas<textarea id="io" rows="2" maxlength="1000" placeholder="Medidas de repuestos, número de serie, quién lo instaló">${esc(i.notas)}</textarea></label></div>
        <div class="acciones"><button class="btn">Guardar</button><button type="button" class="btn sec rojo" data-a="borraritem" data-v="${esc(v)}">${ico('trash-2')}Quitar de la casa</button></div></form>
      ${viviendas().length > 1 ? `<details><summary>Pasar a otra vivienda</summary><form data-f="mover" data-v="${esc(v)}"><p class="nota">Va con su historial y sus arreglos pendientes.</p><div class="campos"><label class="todo" for="mv">Vivienda<select id="mv">${viviendas().filter(x => x.viv !== activa()).map(x => `<option value="${esc(x.viv)}">${esc(nomViv(x))}</option>`).join('')}</select></label></div><button class="btn sec">Pasar</button></form></details>` : ''}
      ${log.length ? `<h3>Historial</h3><ul class="mats">${log.map(historia).join('')}</ul>` : ''}`;
  },
  casa() {
    const c = casa(), campo = ([k, n], ph) => `<label class="todo" for="c-${k}">${n}<input id="c-${k}" maxlength="120" placeholder="${ph}" value="${esc(c[k])}"></label>`;
    return cab(viviendas().length > 1 ? `Datos de ${nomViv(c)}` : 'Datos de la casa') + `<form data-f="casa"><div class="campos">
      <label for="c-nombre">Nombre<input id="c-nombre" maxlength="60" placeholder="${nomViv({ tipo: c.tipo })}" value="${esc(c.nombre)}"></label>
      <label for="c-pais">País<select id="c-pais">${Object.entries(PAIS).map(([k, p]) => `<option value="${k}"${k === c.pais ? ' selected' : ''}>${p[0]}</option>`).join('')}</select></label></div>
      <p class="nota">El país define las tiendas y la época del año de cada tarea.</p>
      <h3>Dónde se corta</h3><div class="campos">${CORTES.map(x => campo(x, 'Ej.: pasillo, detrás de la puerta')).join('')}</div>
      <h3>A quién llamar</h3><div class="campos">${GREMIOS.map(x => campo(x, 'Nombre y teléfono')).join('')}</div><button class="btn">Guardar</button></form>
      <h3>Tus viviendas</h3><div class="acciones"><button class="btn sec" data-a="viviendas">${viviendas().length > 1 ? 'Cambiar o agregar' : `${ico('plus')}Agregar otra casa o quinta`}</button>${viviendas().length > 1 ? `<button class="btn sec rojo" data-a="borrarviv">${ico('trash-2')}Borrar esta vivienda</button>` : ''}</div>
      ${usuario() ? `<h3>Tu cuenta</h3><p class="nota">${esc(usuario())}</p><div class="acciones"><button class="btn sec" data-a="salir">Cerrar sesión</button></div>
        ${CORREO ? `<label class="check" for="c-avisos"><input id="c-avisos" type="checkbox" data-correo${c.avisos ? ' checked' : ''}>Recibir un correo los lunes con lo que toca${viviendas().length > 1 ? ` en ${esc(nomViv(c))}` : ''}</label>` : ''}
        <details><summary>Borrar mi cuenta</summary><form data-f="borrarcuenta"><p class="nota">Se borran la cuenta y todos los datos${viviendas().length > 1 ? ' de todas tus viviendas' : ' de tu casa'}. No se puede deshacer.</p><div class="campos"><label class="todo" for="bk">Tu contraseña<input id="bk" type="password" autocomplete="current-password" required></label></div><p id="bk-e" class="error" role="alert"></p><button class="btn sec rojo">Borrar todo</button></form></details>` : ''}
      <h3>Copia de tus datos</h3><p class="nota">${soloAca() ? 'Tus datos están solo en este dispositivo. Guardá una copia cada tanto.' : 'Sirve de respaldo y para pasar tu casa a otro dispositivo.'}${viviendas().length > 1 ? ' Incluye todas tus viviendas.' : ''}</p>
      <div class="acciones"><button class="btn sec" data-a="copiardatos">${ico('copy')}Copiar mis datos</button></div>
      <details><summary>Traer una copia</summary><form data-f="restaurar"><div class="campos"><label class="todo" for="rd">Pegá acá los datos copiados<textarea id="rd" rows="4" required></textarea></label></div><button class="btn sec">Traer</button></form></details>
      ${usuario() ? '<p class="nota"><a href="privacidad.html">Privacidad</a></p>' : ''}`;
  },
};

const cambios = todo => P.repartir(tareas(), P.hoy(), norte(), { ...ritmo(), todo });
function botonesPlan() {
  const a = cambios(false).length, b = cambios(true).length;
  return `<div class="acciones"><button class="btn" data-a="reacomodar" data-v=""${a ? '' : ' disabled'}>${a ? `Reacomodar ${plural(a, 'atrasada', 'atrasadas')}` : 'No hay nada atrasado'}</button><button class="btn sec" data-a="reacomodar" data-v="todo"${b ? '' : ' disabled'}>${b ? `Repartir de nuevo los próximos 3 meses (${b === 1 ? 'cambia 1' : `cambian ${b}`})` : 'Los próximos 3 meses ya están repartidos'}</button></div>`;
}
// Un solo guardado por elemento, aunque cambien varias tareas suyas.
function aplicar(lista) {
  const antes = new Map();
  for (const { t, prox } of lista) {
    const id = t.item.id, x = S.items.find(i => i.id === id); if (!antes.has(id)) antes.set(id, x);
    poner('items', { ...x, plan: { ...x.plan, [t.id]: { ...x.plan?.[t.id], prox, ...conKm(x, t, prox) } } });
  }
  return () => antes.forEach(x => poner('items', x));
}
// Cambio hecho en la lista del editor del plan.
function editarPlan(e) {
  const f = e.closest('[data-plan]'), c = k => f.querySelector(`[data-c=${k}]`), t = buscarTarea(f.dataset.plan), antes = t.item, on = c('on').checked;
  if (!e.checkValidity()) return e.reportValidity();
  let prox = c('prox').value;
  if (e.dataset.c === 'on' && on && (!prox || prox < P.hoy())) c('prox').value = prox = P.primera(t, ocupados(), norte(), P.hoy(), ritmo());
  const cada = c('n').value + c('u').value;
  planear(t, { on, ...(prox && { prox }), ...((cada !== t.cada) && { cada }) });
  f.querySelector('.campos').hidden = !on;
  const ts = P.tareasDe(S.items.find(i => i.id === antes.id)); f.closest('details').querySelector('small').textContent = `${ts.filter(x => x.on).length} de ${ts.length}`;
  $('#m-botones').innerHTML = botonesPlan();
  avisar('Guardado.', () => { poner('items', antes); if (abierto?.[0] === 'modificar') mostrar('modificar', antes.id); });
}

function mostrar(tipo, v = '') {
  const h = FICHAS[tipo](v);
  if (!h) return dlg.close();
  const mismoD = abierto && abierto[0] === tipo && abierto[1] === v, y = dlg.scrollTop;
  document.body.append(toast); abierto = [tipo, v]; dlg.innerHTML = h;
  if (!toast.hidden) dlg.append(toast);
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = mismoD ? y : 0;
}
main.addEventListener('toggle', e => {
  if (!e.target.matches?.('.tema')) return;
  const k = +e.target.dataset.k;
  if (e.target.open) { tema = k; main.querySelectorAll('.tema[open]').forEach(x => { if (x !== e.target) x.open = false; }); } else if (tema === k) tema = -1;
}, true);
dlg.addEventListener('close', () => { abierto = null; document.body.append(toast); });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cierra]')) dlg.close(); });

function completar(v, f, costo, nota, presu, km) {
  const t = buscarTarea(v); if (!t) return;
  const antes = t.item, id = nuevoId(), prox = P.siguiente(t, f, norte());
  // El odómetro se actualiza solo si el dato es nuevo; el próximo vencimiento por km sale del valor al hacerlo.
  const base = km > 0 && f >= (antes.kmFecha || '') ? { ...antes, km, kmFecha: f } : antes, k = km || P.kmEn(base, f);
  poner('items', { ...base, plan: { ...antes.plan, [t.id]: { ...antes.plan?.[t.id], on: true, prox, ...(t.km && k > 0 && { kmProx: k + t.km }) } } });
  const vuelve = P.tareasDe(S.items.find(x => x.id === antes.id)).find(x => x.id === t.id).prox;
  poner('log', { id, item: antes.id, nombre: antes.nombre, tarea: t.id, titulo: t.titulo, fecha: f, costo: costo || 0, presu: presu || 0, nota: nota || '', ...(km > 0 && { km }) });
  avisar(`Hecha. Vuelve el ${corta(vuelve)}.`, () => { poner('items', antes); sacar('log', id); });
}

// Al mover la fecha a mano, el vencimiento por km se corre con ella.
const conKm = (item, t, prox) => (t.km && item.km > 0 ? { kmProx: P.kmEn(item, prox) } : {});
// Al cambiar de vivienda no queda nada a medias de la anterior, tampoco un «Deshacer».
function limpiarPantalla() { if (dlg.open) dlg.close(); toast.hidden = true; toast.innerHTML = ''; sel = []; semana = ''; texto = {}; guiaIA = null; }
const planear = (t, cambios) => poner('items', { ...t.item, plan: { ...t.item.plan, [t.id]: { ...t.item.plan?.[t.id], ...cambios, ...conKm(t.item, t, cambios.prox) } } });

const ACCION = {
  ficha: v => mostrar('ficha', v), item: v => mostrar('item', v), reparacion: v => mostrar('reparacion', v), guiaia: () => mostrar('guiaia'), casa: () => mostrar('casa'),
  cerrar: () => dlg.close(),
  hecho: v => completar(v, P.hoy()),
  semana: v => { semana = semana === v ? '' : v; pintar(); },
  modificar: () => mostrar('modificar'),
  aparato(n) {
    const a = APARATOS.find(x => x[0] === n) || ['Otro aparato', 100, 1, 30], c = casa(), x = { id: nuevoId(), n: a[0], w: a[1], h: a[2], d: a[3] };
    poner('casa', { ...c, consumo: [...(c.consumo || []), x] }); if (!n) ACCION.editaraparato(x.id);
  },
  editaraparato(v) { mostrar('editaraparato', v); verAparato(); },
  borraraparato(v) { const c = casa(); dlg.close(); poner('casa', { ...c, consumo: c.consumo.filter(x => x.id !== v) }); avisar('Quitado.', () => poner('casa', { ...casa(), consumo: c.consumo })); },
  acta(v) { mostrar('acta', v); $('#ac-wa').href = wa(textoActa(v)); },
  copiaracta(v) { guardarActa(v); copiarTexto(textoActa(v), 'Acta copiada.'); },
  avisodueno() { mostrar('avisodueno'); verAviso(); },
  copiaraviso: () => copiarTexto(textoAviso(), 'Mensaje copiado.'),
  reacomodar(v) {
    const l = cambios(!!v), volver = aplicar(l), ult = l.reduce((m, x) => (x.prox > m ? x.prox : m), '');
    dlg.close(); avisar(`${l.length === 1 ? 'Cambió 1 tarea' : `Cambiaron ${l.length} tareas`}. La última quedó para el ${corta(ult)}.`, volver);
  },
  posponer(v) {
    const t = buscarTarea(v), antes = t.item, base = t.prox < P.hoy() ? P.hoy() : t.prox, prox = P.masDias(base, 7);
    planear(t, { prox }); dlg.close(); avisar(`Pasó al ${corta(prox)}.`, () => poner('items', antes));
  },
  elegir(v) { const [tipo, a] = v.split('|'), n = sel.filter(s => s.tipo !== tipo || s.amb !== a); sel = n.length < sel.length ? n : [...sel, { tipo, nombre: TIPO[tipo].n, amb: a }]; pintar(); },
  dejar(v, b) {
    const a = { id: nuevoId(), n: b.dataset.n.slice(0, 90), oficio: oficio(v), guia: v, tarea: b.dataset.t, nota: '', desde: P.hoy() };
    poner('arreglos', a); mostrar(...abierto); avisar('Anotado en Reparar, Pendientes.', () => { sacar('arreglos', a.id); if (abierto) mostrar(...abierto); });
  },
  arreglo(v) { mostrar('arreglo', v); },
  oferta(v) { mostrar('oferta', v); revisarOferta(); },
  borraroferta(v) { const o = S.presus.find(x => x.id === v); dlg.close(); sacar('presus', v); avisar('Presupuesto borrado.', () => poner('presus', o)); },
  copiarpreguntas() { (navigator.clipboard ? navigator.clipboard.writeText(P.consulta(leerOferta())) : Promise.reject()).then(() => avisar('Preguntas copiadas.'), () => avisar('El navegador no deja copiar desde acá.')); },
  borrararreglo(v) { const a = S.arreglos.find(x => x.id === v); dlg.close(); sacar('arreglos', v); avisar('Quitado de pendientes.', () => poner('arreglos', a)); },
  sumarvisita(o) {
    const n = visita(o).map(t => ({ id: nuevoId(), n: `${t.titulo} (${t.item.nombre})`.slice(0, 90), oficio: o, guia: `${t.item.tipo}.${t.id}`, tarea: `${t.item.id}|${t.id}`, nota: '', desde: P.hoy() }));
    n.forEach(a => poner('arreglos', a)); avisar('Sumado al mismo pedido.', () => n.forEach(a => sacar('arreglos', a.id)));
  },
  copiarpedido(o) { (navigator.clipboard ? navigator.clipboard.writeText(P.pedido(S.arreglos.filter(a => a.oficio === o))) : Promise.reject()).then(() => avisar('Pedido copiado.'), () => avisar('El navegador no deja copiar desde acá.')); },
  comun(v) { sel = sel.some(s => s.tipo === v) ? sel.filter(s => s.tipo !== v) : [...sel, { tipo: v, nombre: TIPO[v].n, amb: ambPara(v) }]; pintar(); },
  calendario() {
    const h = P.hoy(), dias = P.agenda(S.items, S.vence, h, P.masDias(h, 365), norte());
    const u = URL.createObjectURL(new Blob([P.ics(dias, new Date().toISOString().replace(/[-:]|\.\d+/g, ''), viviendas().length > 1 ? nomViv(casa()) : 'Casa', activa())], { type: 'text/calendar' })), a = document.createElement('a');
    a.href = u; a.download = 'casa-al-dia.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    avisar(`${plural(dias.length, 'día', 'días')} con tareas. Abrí el archivo con tu calendario; si cambiás el plan, volvé a pasarlo.`);
  },
  sumaraca(v) { cargar([{ tipo: v, nombre: TIPO[v].n, amb: ambSel }], `${TIPO[v].n}: listo, con su plan.`); },
  viviendas: () => mostrar('viviendas'),
  irviv(v) {
    if (ocupado) return avisar('Esperá a que termine de reconocer.');
    limpiarPantalla(); elegir(v); ir('hoy');
  },
  borrarviv: () => mostrar('borrarviv'),
  borrarvivsi() { const n = nomViv(casa()); limpiarPantalla(); const volver = borrarVivienda(activa()); ir('hoy'); avisar(`${n} se borró.`, () => { limpiarPantalla(); volver(); ir('hoy'); }); },
  usoquinta(v) { poner('casa', { ...casa(), va: v }); pintar(); },
  tipocasa(v) {
    const antes = casa(), nueva = plantilla(v), previos = ambientes().filter(a => S.items.some(i => i.amb === a.id) || (a.id !== a.uso && a.n !== a.uso));
    if ((antes.tipo || 'casa') === v && antes.ambientes) return;
    poner('casa', { ...antes, tipo: v, ambientes: [...nueva.map(a => previos.find(p => p.id === a.id) || a), ...previos.filter(p => !nueva.some(a => a.id === p.id))] });
    sel = sel.map(s => (amb(s.amb) ? s : { ...s, amb: ambPara(s.tipo) })); pintar();
  },
  sumaramb(u) {
    const as = ambientes(), iguales = as.filter(a => a.uso === u).length; let n = iguales ? iguales + 1 : 0;
    while (n && as.some(a => mismo(a.n, `${u} ${n}`))) n++;
    poner('casa', { ...casa(), ambientes: [...as, { id: as.some(a => a.id === u) ? 'a' + nuevoId() : u, n: n ? `${u} ${n}` : u, uso: u }] });
  },
  quitaramb(v) {
    const as = ambientes(), a = amb(v), k = S.items.filter(i => i.amb === v).length, antes = casa();
    if (k) return avisar(`${a.n} tiene ${plural(k, 'elemento', 'elementos')}. Movelos o borralos primero.`);
    if (as.length === 1) return avisar('Tiene que quedar al menos un ambiente.');
    sel = sel.filter(s => s.amb !== v);
    poner('casa', { ...antes, ambientes: as.filter(x => x.id !== v) }); avisar(`${a.n} quitado.`, () => poner('casa', antes));
  },
  listoamb() { if (!casa().ambientes) poner('casa', { ...casa(), tipo: casa().tipo || 'casa', ambientes: ambientes() }); ir(S.items.length ? 'casa' : 'agregar'); },
  ponerse() {
    const o = ocupados(), n = novedades();
    for (const { i, tipo, ts } of n) poner('items', { ...i, tipo, plan: { ...i.plan, ...Object.fromEntries(ts.map(t => [t.id, { on: true, prox: P.primera(t, o, norte(), P.hoy(), ritmo()) }])) } });
    if (abierto) dlg.close();
    avisar('Sumados al plan.', () => n.forEach(x => poner('items', x.i)));
  },
  ignorar() {
    const n = novedades();
    for (const { i, tipo, ts } of n) poner('items', i.tipo === tipo ? { ...i, plan: { ...i.plan, ...Object.fromEntries(ts.map(t => [t.id, { on: false }])) } } : { ...i, sinGuia: true });
    avisar('Los podés activar desde cada elemento.', () => n.forEach(x => poner('items', x.i)));
  },
  repetir(i) {
    const s = sel[i], base = s.nombre.replace(/ \d+$/, ''); let n = 2;
    while (sel.some(x => mismo(x.nombre, `${base} ${n}`))) n++;
    sel.splice(+i + 1, 0, { ...s, nombre: `${base} ${n}` }); pintar();
  },
  quitar(i) { sel.splice(i, 1); pintar(); },
  armar() { cargar(sel, `Plan armado, repartido los ${DIAS[ritmo().dia].replace(/o$/, 'os')}.`); sel = []; texto.desc = ''; semana = ''; ir('hoy'); },
  sumar(_, b) { comprar(b.dataset.n, b.dataset.c, b.dataset.p); b.disabled = true; b.textContent = 'En la lista'; },
  sugerir: () => sugeridas().forEach(s => comprar(s.n, s.cant, s.para)),
  comprado(v) { const c = S.compras.find(x => x.id === v); poner('compras', { ...c, ok: !c.ok }); },
  borrarcompra(v) { const c = S.compras.find(x => x.id === v); sacar('compras', v); avisar('Borrado.', () => poner('compras', c)); },
  limpiarcompras() { const c = S.compras.filter(x => x.ok); c.forEach(x => sacar('compras', x.id)); avisar('Lista limpia.', () => c.forEach(x => poner('compras', x))); },
  preset(v) { const [n, c] = v.split('|'); Object.assign(texto, { vn: n, vc: c }); pintar(); $('#vf').focus(); },
  renovar(v) {
    const x = S.vence.find(y => y.id === v);
    if (!x.cada) { sacar('vence', v); return avisar('Listo.', () => poner('vence', x)); }
    let f = x.fecha, k = 0; do f = P.sumar(x.fecha, x.cada, ++k); while (f <= P.hoy());
    poner('vence', { ...x, fecha: f }); avisar(`Próximo vencimiento: ${corta(f)}.`, () => poner('vence', x));
  },
  borrarvence(v) { const x = S.vence.find(y => y.id === v); sacar('vence', v); avisar('Borrado.', () => poner('vence', x)); },
  reiniciar(v) { const x = S.listas.find(y => y.id === v); poner('listas', { id: v, ok: [] }); avisar('Lista reiniciada.', () => poner('listas', x)); },
  copiar() {
    const t = S.compras.filter(c => !c.ok).map(c => `- ${c.n}${c.cant ? ` (${c.cant})` : ''}`).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => avisar('Lista copiada.'), () => avisar('El navegador no deja copiar desde acá.'));
  },
  salir() { cerrarSesion(); },
  modoacceso() { nueva = !nueva; const c = val('ce'); verAcceso(); $('#ce').value = c; },
  async olvide() {
    const c = val('ce'); if (!c) { $('#ce').focus(); return avisar('Escribí tu correo primero.'); }
    try { await recuperar(c); avisar('Si esa cuenta existe, te llega un correo para cambiar la contraseña.'); } catch (e) { avisar(errorAcceso(e)); }
  },
  copiardatos() {
    (navigator.clipboard ? navigator.clipboard.writeText(respaldo()) : Promise.reject()).then(() => avisar('Copiado. Pegalo en una nota o en el otro dispositivo.'), () => {
      // Sin permiso para copiar: se muestra el texto, seleccionado.
      $('dialog details').open = true; const t = $('#rd'); t.value = respaldo(); t.focus(); t.select(); avisar('Copiá el texto seleccionado.');
    });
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
      try { r = await reconocer(d, guardadas, ambientes(), ambPara); } catch { r = P.detectar(d); avisar(guardadas.length ? 'No se pudieron leer las fotos. Usé solo el texto.' : 'Claude no respondió. Usé el catálogo.'); }
      ocupado = '';
    } else r = P.detectar(d);
    r = r.map(x => (amb(x.amb) ? x : { ...x, amb: ambPara(x.tipo) }));
    sel = [...sel, ...r.filter(x => !sel.some(s => s.tipo === x.tipo && mismo(s.nombre, x.nombre)))];
    pintar();
    if (!r.length) avisar('No reconocí nada del catálogo. Probá con el nombre del artefacto.');
  },
  otro() { const n = val('otro'); if (!n) return; texto.otro = ''; $('#otro').value = ''; sel.push({ tipo: 'otro', nombre: n, amb: ambPara('otro') }); pintar(); },
  async falla() {
    const d = val('falla'), fotos = [...($('#ffotos')?.files || [])];
    if (!ia.ok) return;
    if (!d && !fotos.length) return avisar('Contá qué pasa o sumá una foto.');
    ocupado = 'falla'; pintar();
    try { guiaIA = await diagnosticar(d, fotos); ocupado = ''; pintar(); mostrar('guiaia'); } catch { ocupado = ''; pintar(); avisar('Claude no pudo responder. Probá de nuevo en un rato.'); }
  },
  aca() {
    const n = val('aca'); if (!n) return;
    texto.aca = ''; $('#aca').value = '';
    const tipo = TIPOS.find(x => mismo(x.n, n))?.id || P.detectar(n)[0]?.tipo || 'otro';
    cargar([{ tipo, nombre: n, amb: ambSel }], tipo === 'otro' ? `${n}: sin guía propia. Abrilo para sumarle tareas.` : `${n}: listo, con su plan.`);
  },
  compra() { const n = val('cn'); if (!n) return; texto.cn = ''; $('#cn').value = ''; comprar(n); },
  hacer(v) { const f = val('hf'), c = parseFloat(val('hc')), n = val('hn'), p = parseFloat(val('hp')), k = $('#hk') ? parseInt(val('hk'), 10) || 0 : 0; dlg.close(); completar(v, f, c, n, p, k); },
  vence() { const x = { id: nuevoId(), n: val('vn'), fecha: val('vf'), cada: val('vc') }; Object.assign(texto, { vn: '', vf: '', vc: '' }); $('#vn').value = ''; poner('vence', x); avisar('Agregado.', () => sacar('vence', x.id)); },
  arreglo() {
    const n = val('gn'); if (!n) return;
    const g = P.buscarReparacion(n)[0], o = val('go') || (g ? oficio(g.id) : 'otro'), a = { id: nuevoId(), n, oficio: o, guia: '', tarea: '', nota: '', desde: P.hoy() };
    texto.gn = ''; $('#gn').value = ''; poner('arreglos', a); avisar(`Anotado en ${OFICIOS[o]}.`, () => sacar('arreglos', a.id));
  },
  oferta(v) { const o = { ...leerOferta(), id: v || nuevoId() }; poner('presus', o); dlg.close(); if (vista !== 'presupuestos') ir('presupuestos'); avisar('Presupuesto guardado.'); },
  nada() {},
  vivienda() {
    if (ocupado) return avisar('Esperá a que termine de reconocer.');
    const c = casa(), nombre = val('nv-n'), tipo = $('#nv-t').value; limpiarPantalla();
    crearVivienda({ nombre, tipo, pais: c.pais, ...(c.dia != null && { dia: c.dia }), ...(c.porSemana && { porSemana: c.porSemana }) }); ir('hoy');
  },
  mover(v) {
    const i = S.items.find(x => x.id === v), d = viviendas().find(x => x.viv === $('#mv').value), as = ambDe(d);
    const volver = mover(v, d.viv, (as.find(a => a.id === i.amb) || { id: ambPara(i.tipo, as) }).id); dlg.close(); avisar(`${i.nombre} pasó a ${nomViv(d)}.`, volver);
  },
  factura() { poner('casa', { ...casa(), factura: { total: +val('ft') || 0, kwh: +val('fk') || 0, meses: +val('fm') } }); avisar('Guardado.'); },
  editaraparato(v) { const c = casa(), n = { n: val('gn1'), w: +val('gw'), h: +val('gh'), d: +val('gd') }; dlg.close(); poner('casa', { ...c, consumo: c.consumo.map(x => (x.id === v ? { ...x, ...n } : x)) }); avisar('Guardado.'); },
  editararreglo(v) { const a = S.arreglos.find(x => x.id === v); poner('arreglos', { ...a, n: val('en'), oficio: val('eo'), nota: val('et') }); dlg.close(); avisar('Guardado.'); },
  arreglada(v) {
    const a = S.arreglos.find(x => x.id === v), d = [val('hf'), parseFloat(val('hc')) || 0, val('hn'), parseFloat(val('hp')) || 0];
    dlg.close();
    // Si venía del plan, se marca hecha ahí: así se reprograma.
    if (a.tarea && buscarTarea(a.tarea)) completar(a.tarea, ...d);
    else { const l = { id: nuevoId(), item: '', nombre: 'Reparación', tarea: '', titulo: a.n, fecha: d[0], costo: d[1], presu: d[3], nota: d[2] }; poner('log', l); avisar('Registrado en reparaciones hechas.', () => { sacar('log', l.id); poner('arreglos', a); }); }
    sacar('arreglos', v);
  },
  reparada(titulo) {
    const l = { id: nuevoId(), item: '', nombre: 'Reparación', tarea: '', titulo, fecha: val('hf'), costo: parseFloat(val('hc')) || 0, presu: parseFloat(val('hp')) || 0, nota: val('hn') };
    dlg.close(); poner('log', l);
    avisar(ahorro(l) > 0 ? `Listo. Ahorraste ${plata(ahorro(l))}.` : 'Reparación registrada.', () => sacar('log', l.id));
  },
  ajustar(v) { const t = buscarTarea(v), antes = t.item; planear(t, { cada: val('an') + val('au'), prox: val('ap'), on: $('#ao').checked, ...($('#ak') && { km: +val('ak') }) }); mostrar('ficha', v); avisar('Cambios guardados.', () => poner('items', antes)); },
  propia(v) {
    const i = S.items.find(x => x.id === v), id = 'p' + nuevoId(), cada = val('pn') + val('pu');
    poner('items', { ...i, extra: [...(i.extra || []), { id, titulo: val('pt'), cada }], plan: { ...i.plan, [id]: { on: true, prox: P.sumar(P.hoy(), cada) } } }); mostrar('item', v);
  },
  item(v) {
    const i = S.items.find(x => x.id === v), n = { ...i, nombre: val('in'), amb: val('ia'), marca: val('im'), anio: val('iy'), garantia: val('ig'), notas: val('io') };
    if ($('#ik')) {
      const km = parseInt(val('ik'), 10) || 0, kmMes = parseInt(val('iq'), 10) || 0;
      if (km !== P.kmEn(i, P.hoy()) || kmMes !== (i.kmMes || 0)) Object.assign(n, { km, kmMes, kmFecha: P.hoy() });
      n.plan = { ...n.plan };
      for (const t of P.tareasDe(n)) if (t.km && km && !t.kmProx && t.prox) n.plan[t.id] = { ...n.plan[t.id], ...conKm(n, t, t.prox) };
    }
    poner('items', n); dlg.close(); avisar('Guardado.');
  },
  async acceso() {
    const b = $('[data-f=acceso] .btn'), c = val('ce'), k = $('#cc').value; b.disabled = true;
    try { await (nueva ? crear : entrar)(c, k); location.reload(); } catch (e) { b.disabled = false; $('#acc-e').textContent = errorAcceso(e); }
  },
  async borrarcuenta() {
    const b = $('[data-f=borrarcuenta] .btn'); b.disabled = true;
    try { await borrarCuenta($('#bk').value); location.replace(location.pathname); } catch (e) { b.disabled = false; $('#bk-e').textContent = errorAcceso(e); }
  },
  restaurar() { try { const n = restaurar(val('rd')); dlg.close(); avisar(`Listo: ${plural(n, 'elemento', 'elementos')}.`); ir('hoy'); } catch { avisar('Ese texto no es una copia válida o está incompleto. No cambié nada.'); } },
  casa() { const c = casa(); for (const k of ['nombre', 'pais', ...CORTES.map(x => x[0]), ...GREMIOS.map(x => x[0])]) c[k] = val('c-' + k); poner('casa', c); dlg.close(); avisar('Guardado.'); },
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACCION[b.dataset.a](b.dataset.v, b); });
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.f]?.(e.target.dataset.v); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.sel) sel[t.dataset.sel][t.dataset.k] = t.value;
  if (['desc', 'otro', 'falla', 'cn', 'vn', 'vf', 'vc', 'aca', 'gn'].includes(t.id)) texto[t.id] = t.value;
  if (t.id === 'qc' || t.id === 'qm') cuenta();
  if (t.closest('.oferta')) revisarOferta();
  if (t.closest('.gasta')) verAparato();
  if (t.closest('.avisodue')) verAviso();
  if (t.dataset.acta) $('#ac-wa').href = wa(textoActa(t.form.dataset.v));
  if (t.id === 'falla') {
    const r = P.buscarReparacion(t.value), busca = !!t.value.trim();
    $('#fallas').innerHTML = busca ? fallas(r) : ''; $('#temas').hidden = busca;
    $('#rt').textContent = busca ? (r.length ? 'Esto puede ser' : 'No está entre las guías') : 'O elegí un tema';
  }
});
document.addEventListener('change', e => {
  const { lista, p } = e.target.dataset;
  if (lista) { const ok = (S.listas.find(x => x.id === lista)?.ok || []).filter(x => x !== p); poner('listas', { id: lista, ok: e.target.checked ? [...ok, p] : ok }); }
  if (e.target.dataset.acta) guardarActa(e.target.form.dataset.v);
  if (e.target.dataset.ritmo) { poner('casa', { ...casa(), [e.target.dataset.ritmo]: +e.target.value }); $('#m-botones').innerHTML = botonesPlan(); }
  if (e.target.dataset.c && e.target.closest('[data-plan]')) editarPlan(e.target);
  if ('correo' in e.target.dataset) {
    const on = e.target.checked; poner('casa', { ...casa(), avisos: on });
    if (!on) avisar('No te mandamos más el resumen.');
    else confirmarCorreo().then(m => avisar(m ? 'Te mandamos un correo para confirmar tu dirección. Sin eso no sale el resumen.' : 'Listo: te llega los lunes.'), () => avisar('No pudimos mandar la confirmación. Destildá y probá de nuevo.'));
  }
  if (e.target.dataset.amb) {
    const { amb: id, k } = e.target.dataset, v = e.target.value.trim();
    if (v) poner('casa', { ...casa(), ambientes: ambientes().map(a => (a.id === id ? { ...a, [k]: v } : a)) }); else pintar();
  }
  if (e.target.id === 'fotos' && e.target.files.length) FORM.contar();
  if (e.target.id === 'ffotos') $('#ffotos-t').textContent = e.target.files.length ? plural(e.target.files.length, 'foto', 'fotos') : 'Sumar foto';
});

function ir(v) { if (location.hash === '#' + v) ruta(); else location.hash = v; }
// Si el ambiente del enlace no existe, cae en la casa entera. Se resuelve al pintar porque los datos llegan después.
function leerRuta() {
  // Primera vez: se fija la dirección para que no salte de pantalla al ir guardando.
  if (['', '#hoy', '#casa'].includes(location.hash) && !S.items.length) location.replace('#inicio');
  if (location.hash === '#inicio' && S.items.length) location.replace('#hoy');
  const v = location.hash.slice(1), a = v.startsWith('amb-') && ambientes().find(x => slug(x.id) === v);
  ambSel = a ? a.id : ''; vista = a ? 'ambiente' : v.startsWith('amb-') ? 'casa' : VISTAS[v] && v !== 'ambiente' ? v : 'hoy';
}
function ruta() { pintar(); scrollTo(0, 0); }
addEventListener('hashchange', ruta);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !main.contains(document.activeElement)) pintar(); });

const ESTADO = { lento: 'No pude conectar con tus datos todavía. Sigo intentando.', caido: 'Se cortó la conexión con tus datos. Recargá la página.', local: 'Los datos se guardan solo en este navegador: iniciá sesión para tenerlos en todos lados.',
  sinred: 'Sin conexión: estás viendo la última copia. Podés seguir, y se guarda cuando vuelva.',
  rechazado: 'El servidor no aceptó algunos cambios. Siguen en este dispositivo: no cierres sesión y avisanos.' };

// Acceso con correo y contraseña, solo si hay cuentas configuradas.
let nueva = false;
const ERRORES = { EMAIL_EXISTS: 'Ya hay una cuenta con ese correo. Entrá con tu contraseña.', WEAK_PASSWORD: 'La contraseña necesita al menos 6 caracteres.', INVALID_EMAIL: 'Ese correo no es válido.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Demasiados intentos. Esperá unos minutos.', INVALID_LOGIN_CREDENTIALS: 'El correo o la contraseña no coinciden.', INVALID_PASSWORD: 'El correo o la contraseña no coinciden.', EMAIL_NOT_FOUND: 'El correo o la contraseña no coinciden.', USER_DISABLED: 'Esa cuenta está deshabilitada.', ADMIN_ONLY_OPERATION: 'Por ahora no se pueden crear cuentas nuevas.' };
const errorAcceso = e => ERRORES[e.message.split(' ')[0]] || (e.estado ? 'No se pudo completar. Probá de nuevo en un rato.' : 'Sin conexión. Revisá internet y probá de nuevo.');
function verAcceso() {
  document.body.classList.add('afuera');
  main.innerHTML = `<div class="band acceso"><h1>${nueva ? 'Creá tu cuenta' : 'Entrá a tu casa'}</h1>
    <p class="bajada">${nueva ? 'Cada cuenta tiene su propia casa, y la ves desde cualquier dispositivo.' : 'Con tu correo y tu contraseña.'}</p>
    <form data-f="acceso"><label for="ce">Correo<input id="ce" type="email" autocomplete="username" required></label>
      <label for="cc">Contraseña<input id="cc" type="password" minlength="${nueva ? 8 : 6}" autocomplete="${nueva ? 'new-password' : 'current-password'}" required></label>
      ${nueva ? '<p class="nota">Al menos 8 caracteres.</p>' : ''}<p id="acc-e" class="error" role="alert"></p>
      <button class="btn">${nueva ? 'Crear cuenta' : 'Entrar'}</button></form>
    ${nueva ? '<p class="nota">Al crearla aceptás cómo usamos tus datos: <a href="privacidad.html">privacidad</a>.</p>' : ''}
    <p><button class="link" data-a="modoacceso">${nueva ? 'Ya tengo cuenta' : 'Crear una cuenta'}</button>${nueva ? '' : '<button class="link" data-a="olvide">Olvidé mi contraseña</button>'}</p></div>`;
}

function arrancar(d = {}) {
  $('#ajustes').innerHTML = ico('settings');
  sel = d.sel || []; texto = d.texto || {}; guiaIA = d.guiaIA || null;
  let pend = d.abierto;
  abrir(pintar, e => avisar(e?.code === 'invalid_argument' ? 'No tenés permiso para cambiar esta casa.' : 'No se pudo guardar. Revisá la conexión.'), s => {
    const n = sinGuardar(), txt = s === 'pendiente' ? `Sin conexión: ${plural(n, 'cambio espera', 'cambios esperan')} en este dispositivo. Se ${n === 1 ? 'guarda' : 'guardan'} solos cuando vuelva.`.replace('guarda solos', 'guarda solo') : ESTADO[s] || '';
    $('#estado').textContent = txt; $('#estado').hidden = !txt;
    if (s === 'entrar') { listo = false; if (dlg.open) dlg.close(); return verAcceso(); }
    if (['pendiente', 'aldia', 'sinred', 'rechazado'].includes(s)) return;
    if (s === 'lento' || listo) return;
    listo = s !== 'caido'; pintar();
    if (listo && pend) { mostrar(...pend); for (const [k, v] of d.campos || []) { const c = document.getElementById(k); if (c) c.type === 'checkbox' ? (c.checked = v) : (c.value = v); } pend = null; }
  });
  iniciarIA(pintar);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ sel, texto, guiaIA, abierto, campos: abierto ? [...dlg.querySelectorAll('input,select,textarea')].map(c => [c.id, c.type === 'checkbox' ? c.checked : c.value]) : [] }));
if (hot?.ready) hot.ready(arrancar); else arrancar(hot?.data ?? {});
