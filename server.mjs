// Servidor local: sirve la app, guarda los datos en datos/casa.json y, si hay credenciales, habla con Claude.
import http from 'node:http';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { homedir, networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
try { process.loadEnvFile(path.join(RAIZ, '.env')); } catch { /* sin .env */ }
if (!process.env.ANTHROPIC_API_KEY) delete process.env.ANTHROPIC_API_KEY;

const RED = process.argv.includes('--red');
const PUERTO = +(process.env.PORT || 8080);
const ARCHIVO = process.env.CASA_DATOS || path.join(RAIZ, 'datos', 'casa.json');
const COLS = ['items', 'log', 'compras', 'casa', 'vence', 'listas', 'arreglos', 'presus'];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

// Si el archivo está dañado, esto corta el arranque: mejor eso que pisarlo.
const datos = Object.fromEntries(COLS.map(c => [c, new Map()]));
if (existsSync(ARCHIVO)) {
  const d = JSON.parse(readFileSync(ARCHIVO, 'utf8'));
  for (const c of COLS) for (const x of d[c] || []) datos[c].set(x.id, x);
}
const volcar = () => Object.fromEntries(COLS.map(c => [c, [...datos[c].values()]]));
let cola = Promise.resolve();
function guardar() {
  const p = cola.then(async () => {
    await mkdir(path.dirname(ARCHIVO), { recursive: true });
    await writeFile(ARCHIVO + '.tmp', JSON.stringify(volcar(), null, 1));
    await rename(ARCHIVO + '.tmp', ARCHIVO);
  });
  cola = p.catch(() => {});
  return p;
}

let claude = null;
if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE || existsSync(path.join(homedir(), '.config', 'anthropic'))) {
  try { claude = new (await import('@anthropic-ai/sdk')).default(); } catch (e) { console.warn('Claude no disponible (¿falta npm install?):', e.message); }
}

const obj = p => ({ type: 'object', additionalProperties: false, required: Object.keys(p), properties: p });
const s = { type: 'string' }, n = { type: 'integer' }, arr = items => ({ type: 'array', items });
const ESQUEMA = {
  reconocer: obj({ elementos: arr(obj({ tipo: s, nombre: s, amb: s, marca: s })) }),
  falla: obj({ titulo: s, porque: s, pasos: arr(s), materiales: arr(obj({ nombre: s, cantidad: s })), herramientas: arr(s), dificultad: n, minutos: n, ojo: s }),
};

async function preguntar({ tipo, texto, fotos }) {
  if (!Object.hasOwn(ESQUEMA, tipo) || typeof texto !== 'string' || !Array.isArray(fotos)) throw Object.assign(new Error('Pedido inválido'), { http: 400 });
  const r = await claude.beta.messages.create({
    model: process.env.CASA_MODELO || 'claude-opus-5-6',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: ESQUEMA[tipo] } },
    messages: [{ role: 'user', content: [
      ...fotos.slice(0, 4).map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: String(data) } })),
      { type: 'text', text: texto },
    ] }],
  });
  if (r.stop_reason !== 'end_turn') throw new Error('Respuesta incompleta: ' + r.stop_reason);
  const v = JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
  return tipo === 'reconocer' ? v.elementos : v;
}

async function cuerpo(req, max) {
  if (!/^application\/json/.test(req.headers['content-type'] || '')) throw Object.assign(new Error('Se espera JSON'), { http: 415 });
  const partes = []; let largo = 0;
  for await (const p of req) { if ((largo += p.length) > max) throw Object.assign(new Error('Muy grande'), { http: 413 }); partes.push(p); }
  try { return JSON.parse(Buffer.concat(partes).toString('utf8')); } catch { throw Object.assign(new Error('JSON inválido'), { http: 400 }); }
}

const ips = Object.values(networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address);
const HOSTS = new Set(['localhost', '127.0.0.1', ...(RED ? ips : [])].map(h => `${h}:${PUERTO}`));

const servidor = http.createServer(async (req, res) => {
  const enviar = (codigo, v, tipo = 'application/json') => {
    res.writeHead(codigo, { 'content-type': tipo === 'image/png' ? tipo : `${tipo}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    res.end(tipo === 'application/json' ? JSON.stringify(v) : v);
  };
  try {
    // Ningún otro sitio abierto en el navegador puede leer ni escribir acá.
    const { host, origin } = req.headers;
    if (!HOSTS.has(host) || (origin && origin !== `http://${host}`)) return enviar(403, { error: 'Origen no permitido' });
    const ruta = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);

    if (ruta === '/api/datos' && req.method === 'GET') return enviar(200, { ...volcar(), ia: !!claude });
    if (ruta === '/api/claude' && req.method === 'POST') {
      if (!claude) return enviar(503, { error: 'Sin credenciales' });
      return enviar(200, await preguntar(await cuerpo(req, 12e6)));
    }
    const m = /^\/api\/datos\/(items|log|compras|casa|vence|listas|arreglos|presus)\/([\w-]{1,60})$/.exec(ruta);
    if (m && req.method === 'PUT') {
      const d = await cuerpo(req, 256e3);
      if (!d || typeof d !== 'object' || Array.isArray(d)) return enviar(400, { error: 'Se espera un objeto' });
      datos[m[1]].set(m[2], { ...d, id: m[2] }); await guardar(); return enviar(200, {});
    }
    if (m && req.method === 'DELETE') { datos[m[1]].delete(m[2]); await guardar(); return enviar(200, {}); }

    // Solo la app: nunca .env ni datos/.
    const archivo = ruta === '/' ? '/index.html' : ruta;
    if (req.method === 'GET' && /^\/((index|privacidad)\.html|manifest\.webmanifest|(css|js|icons)\/[\w-]+\.(css|js|png|svg))$/.test(archivo) && existsSync(path.join(RAIZ, archivo)))
      return enviar(200, await readFile(path.join(RAIZ, archivo)), MIME[path.extname(archivo)]);
    enviar(404, { error: 'No existe' });
  } catch (e) {
    if (!e.http) console.error(e.message);
    enviar(e.http || 500, { error: e.http ? e.message : 'Error interno' });
  }
});
servidor.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `El puerto ${PUERTO} está ocupado. Cambialo con la variable PORT.` : e.message); process.exit(1); });
servidor.listen(PUERTO, RED ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Casa al día: http://localhost:${PUERTO}`);
  if (RED) console.log(ips.map(i => `Desde el celular, en el mismo wifi: http://${i}:${PUERTO}`).join('\n') + '\nCualquiera en este wifi puede ver y cambiar los datos.');
  console.log(`Datos: ${ARCHIVO}\nClaude: ${claude ? 'activado' : 'sin configurar (la app funciona igual con el catálogo)'}`);
});
