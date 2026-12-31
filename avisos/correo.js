// Correo semanal de Casa al día. Corre gratis en Google Apps Script, con la cuenta dueña del proyecto de Firebase.
// Codigo.gs se genera con: npm run armar. Editá este archivo, no aquel.
const PROYECTO = '@@PROYECTO@@', PAGINA = '@@PAGINA@@';

// Ejecutar una sola vez: pide permisos y deja programado el envío de los lunes a la mañana.
function instalar() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'enviar').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('enviar').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  Logger.log('Listo. Cuentas que reciben el correo hoy: ' + destinatarios().length);
}

function pedir(url) {
  const r = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROYECTO }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error(url.split('?')[0] + ': ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText());
}

function leerCasa(uid) {
  const d = pedir(`https://firestore.googleapis.com/v1/projects/${PROYECTO}/databases/(default)/documents/casas/${uid}/datos?pageSize=100`), r = {};
  for (const x of d.documents || []) r[x.name.split('/').pop()] = Object.entries(x.fields || {}).map(([id, v]) => ({ ...JSON.parse(v.stringValue), id }));
  return r;
}

// Solo quien lo activó y confirmó su correo: así nadie puede suscribir a otra persona.
function destinatarios() {
  const r = []; let sigue = '';
  do {
    const d = pedir(`https://identitytoolkit.googleapis.com/v1/projects/${PROYECTO}/accounts:batchGet?maxResults=500${sigue ? '&nextPageToken=' + encodeURIComponent(sigue) : ''}`);
    for (const u of d.users || []) if (u.email && u.emailVerified && !u.disabled) {
      const casa = leerCasa(u.localId), viviendas = (casa.casa || []).filter(c => c.avisos);
      if (viviendas.length) r.push({ correo: u.email, casa, viviendas, varias: casa.casa.length > 1 });
    }
    sigue = d.users && d.users.length ? d.nextPageToken : '';
  } while (sigue);
  return r;
}

const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const DIAS = 'domingo lunes martes miércoles jueves viernes sábado'.split(' ');
const limpio = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Lo de la primera vivienda (casa/casa) no lleva marca; lo de las demás lleva viv con su id.
function armarCorreo({ casa, viviendas, varias }, hoy) {
  const partes = viviendas.map(v => {
    const suyo = l => (l || []).filter(x => (x.viv || 'casa') === v.id);
    return { nombre: v.nombre || { casa: 'Mi casa', depto: 'Mi departamento', quinta: 'Mi quinta' }[v.tipo || 'casa'], dias: Casa.agenda(suyo(casa.items), suyo(casa.vence), hoy, Casa.masDias(hoy, 6), ['co', 'mx', 'es'].includes(v.pais)) };
  });
  const n = partes.reduce((s, p) => s + p.dias.reduce((k, d) => k + d.cosas.length, 0), 0);
  if (!n) return null;
  const dia = f => { const d = Casa.fecha(f); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const lista = partes.flatMap(p => p.dias.map(d => [(varias ? `${p.nombre}: ` : '') + dia(d.fecha), d.cosas.map(c => c.titulo + (c.de ? ` (${c.de})` : '') + (c.tarde ? ', atrasada' : '') + (c.dif === 4 ? ', para contratar' : ''))]));
  return {
    asunto: n === 1 ? 'Esta semana en tu casa: 1 cosa' : `Esta semana en tu casa: ${n} cosas`,
    texto: lista.map(([d, c]) => `${d}\n${c.map(x => '- ' + x).join('\n')}`).join('\n\n') + `\n\nVer cómo se hace: ${PAGINA}\nPara no recibirlo más: engranaje, Tu cuenta.`,
    html: `<div style="font:16px/1.5 Arial,sans-serif;color:#14161f;max-width:560px"><h1 style="font-size:24px;color:#1b3fb5">Esta semana en tu casa</h1>${lista.map(([d, c]) => `<h2 style="font-size:16px;margin:20px 0 4px;border-top:4px solid #ffd426;padding-top:8px">${limpio(d)}</h2><ul style="margin:0;padding-left:20px">${c.map(x => `<li>${limpio(x)}</li>`).join('')}</ul>`).join('')}<p style="margin:28px 0"><a href="${PAGINA}" style="background:#1b3fb5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">Ver cómo se hace</a></p><p style="font-size:13px;color:#5a5f6e">Lo recibís porque lo activaste. Para no recibirlo más: engranaje, Tu cuenta.</p></div>`,
  };
}

function enviar() {
  for (const d of destinatarios()) {
    if (MailApp.getRemainingDailyQuota() < 1) { Logger.log('Se terminó la cuota de correos de hoy.'); return; }
    try { const c = armarCorreo(d, Casa.hoy()); if (c) MailApp.sendEmail(d.correo, c.asunto, c.texto, { name: 'Casa al día', htmlBody: c.html }); } catch (e) { Logger.log(e); } // uno con problemas no frena al resto
  }
}
