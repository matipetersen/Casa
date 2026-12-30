// Cuentas y datos en Firebase, por sus API REST. Un documento por colección y un campo por registro:
// abrir la casa cuesta pocas lecturas y dos dispositivos no se pisan salvo en el mismo registro.
import { NUBE } from './config.js';
const CLAVE = 'casa:sesion';
let ses = null, renovando = null;
try { ses = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin sesión */ }

export const sesion = () => ses;
const fijar = s => { ses = s; if (s) localStorage.setItem(CLAVE, JSON.stringify(s)); else localStorage.removeItem(CLAVE); };

async function pedir(url, op) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000), ...op }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error?.message || 'HTTP ' + r.status), { estado: r.status });
  return d;
}
const cuenta = (accion, cuerpo) => pedir(`https://identitytoolkit.googleapis.com/v1/accounts:${accion}?key=${NUBE.clave}`,
  { method: 'POST', headers: { 'content-type': 'application/json', 'x-firebase-locale': 'es' }, body: JSON.stringify(cuerpo) });
const vence = seg => Date.now() + (seg - 120) * 1000;

async function identificar(accion, email, password) {
  const d = await cuenta(accion, { email, password, returnSecureToken: true });
  fijar({ uid: d.localId, email: d.email, token: d.idToken, refresco: d.refreshToken, vence: vence(d.expiresIn) });
}
export const entrar = (email, clave) => identificar('signInWithPassword', email, clave);
export const crear = (email, clave) => identificar('signUp', email, clave);
export const recuperar = email => cuenta('sendOobCode', { requestType: 'PASSWORD_RESET', email });
export const salir = () => fijar(null);
export const confirmarCorreo = async () => {
  const idToken = await token(), d = await cuenta('lookup', { idToken });
  if (d.users?.[0]?.emailVerified) return false;
  await cuenta('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken }); return true;
};
// Pide la contraseña de nuevo; borra primero los datos, que sin la cuenta ya no se podrían alcanzar.
export async function borrarCuenta(clave, cols) {
  await entrar(ses.email, clave);
  for (const c of cols) await base('/' + c, { method: 'DELETE' });
  await cuenta('delete', { idToken: ses.token }); fijar(null);
}

async function token() {
  if (!ses) throw Object.assign(new Error('sin sesión'), { estado: 401 });
  if (Date.now() < ses.vence) return ses.token;
  return renovando ||= pedir(`https://securetoken.googleapis.com/v1/token?key=${NUBE.clave}`, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: ses.refresco }) })
    .then(d => { fijar({ ...ses, token: d.id_token, refresco: d.refresh_token, vence: vence(d.expires_in) }); return d.id_token; })
    .catch(e => { throw e.estado === 400 ? Object.assign(e, { estado: 401 }) : e; }) // cuenta borrada o contraseña cambiada
    .finally(() => { renovando = null; });
}
async function base(ruta, op = {}) {
  const t = await token();
  return pedir(`https://firestore.googleapis.com/v1/projects/${NUBE.proyecto}/databases/(default)/documents/casas/${ses.uid}/datos${ruta}`, { ...op, headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' } });
}

export async function leer(cols) {
  const d = await base('?pageSize=100'), r = Object.fromEntries(cols.map(c => [c, []]));
  for (const x of d.documents || []) {
    const c = x.name.split('/').pop();
    if (r[c]) r[c] = Object.entries(x.fields || {}).map(([id, v]) => ({ ...JSON.parse(v.stringValue), id })).sort((a, b) => (a.id < b.id ? -1 : 1));
  }
  return r;
}
// Sin valor, el campo de la máscara se borra.
export const grabar = (c, id, v) => base(`/${c}?updateMask.fieldPaths=${encodeURIComponent('`' + id + '`')}`,
  { method: 'PATCH', body: JSON.stringify({ fields: v ? { [id]: { stringValue: JSON.stringify(v) } } : {} }) });
