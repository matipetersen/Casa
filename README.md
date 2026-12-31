# Casa al día

App web para llevar el mantenimiento de una casa: qué hay, qué hay que hacerle, cuándo, cómo y con qué materiales.

- **Ambientes**: casa, departamento o quinta, con los ambientes que quieras, su nombre y su uso. Cada uno tiene su modo propio con tareas, elementos y altas.
- **Mi casa**: elementos por ambiente, incluidos jardín y auto. Se cargan tocando el dibujo, con una descripción o con fotos.
- **Hoy / Plan**: próximas 12 semanas y 12 meses. Reparte tareas nuevas en sábados y ubica lo estacional según el hemisferio.
- **Vencimientos y listas**: VTV, seguros y garantías avisan 30 días antes; listas para viaje, invierno, verano, mudanza y alquiler.
- **Ficha**: pasos, dificultad, tiempo, materiales, herramientas, advertencias, registro de costo y enlace a Google Calendar.
- **Reparar**: guías para fallas comunes y para instalar cosas, buscables por síntoma u ordenadas por tema.
- **Actualizar o modificar el plan**: reacomoda lo atrasado según el día y la cantidad por semana que se elija, y edita todas las tareas desde un lugar.
- **Pendientes y presupuestos**: arreglos agrupados por oficio para pagar una sola visita, y un calculador para revisar y comparar lo que pasa cada contratista.
- **Consumo**: qué aparato gasta más luz, en kWh y en pesos según la última factura.
- **Alquiler**: actas de entrada y de salida, mensaje al dueño y guías.
- **Quinta y jardín**: elementos de campo, visitas de fin de semana, listas de llegada y salida, y qué sembrar cada mes.
- **Varias viviendas**: una cuenta puede tener casa, departamento y quinta, cada una con lo suyo.
- **Avisos**: los próximos 12 meses como archivo de calendario, y un correo semanal opcional.
- **Compras**: lista con búsquedas en Mercado Libre (o Amazon en España) y Google Shopping.

Para quien quiere ahorrar: cada ficha dice si conviene hacerlo o contratar, y al registrar una tarea se anota cuánto se gastó y cuánto cobraban.

## Usarla en tu computadora

Hace falta [Node](https://nodejs.org) 20.12 o más nuevo.

    npm start        # http://localhost:8080
    npm run red      # además, desde el celular en el mismo wifi
    npm test

Con `npm run red`, cualquiera conectado a ese wifi puede ver y cambiar los datos: usalo solo en una red de confianza.

Todo queda en `datos/casa.json`. Copiar ese archivo es hacer un backup.

### Fotos y preguntas a Claude (opcional)

Sin esto la app funciona igual, con su catálogo. Para activarlo:

    npm install
    ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart

La clave también puede ir en un archivo `.env` (ver `.env.ejemplo`). Cada consulta se cobra en esa cuenta. El modelo se cambia con `CASA_MODELO`; el que viene por defecto requiere retención de datos de 30 días.

## Página web con usuario y contraseña

Usa Firebase (Authentication y Firestore, plan gratuito Spark):

1. En https://console.firebase.google.com crear un proyecto.
2. Authentication → Sign-in method: activar **Correo electrónico/contraseña**.
3. Firestore Database: crear la base en modo producción y pegar `firestore.rules` en la pestaña Reglas.
4. Configuración del proyecto → agregar una app web, y copiar `apiKey` y `projectId` a `js/config.js`. Son públicos por diseño; lo que protege los datos son las reglas.
5. En GitHub: Settings → Pages → Deploy from a branch → la rama de trabajo. Cada cambio que se sube lo ven los usuarios: probar antes.

Los cambios quedan anotados en el dispositivo hasta que Firebase los confirma, así no se pierden sin señal.

Con `js/config.js` completo, `npm start` también usa las cuentas en vez de `datos/casa.json`. Para llevar datos de una versión a otra: engranaje → Copiar mis datos, y en la otra, Traer una copia.

### Correo semanal

Lo manda Google Apps Script, gratis, desde el Gmail de quien lo instala (cuota: 100 destinatarios por día en una cuenta común). Sale los lunes a la mañana, solo a quien lo activó y confirmó su dirección.

1. Con la cuenta dueña del proyecto de Firebase, entrar a https://script.google.com y crear un proyecto.
2. Pegar `avisos/Codigo.gs` en `Código.gs`.
3. Configuración del proyecto → mostrar `appsscript.json`, y reemplazarlo por `avisos/appsscript.json`.
4. Ejecutar `instalar` una vez y aceptar los permisos.
5. Poner `CORREO = true` en `js/config.js`: recién ahí aparece la opción en la app.

Al cambiar el catálogo, correr `npm run armar` y volver a pegar `Codigo.gs`.

### Revisión profesional

`revision/index.html` junta las guías de gas y electricidad en una hoja para imprimir. Al aprobarse una, se saca su clave de `REVISAR` en `js/catalogo.js` y desaparece el aviso de la ficha.

## Archivos

| Archivo | Qué tiene |
| --- | --- |
| `js/catalogo.js` | Elementos, mantenimientos y reparaciones. Para sumar uno, se edita acá |
| `js/plan.js` | Fechas, frecuencias y búsqueda (lógica pura, con tests) |
| `server.mjs` | Servidor local: archivos, datos y Claude |
| `js/store.js` | Guardado |
| `js/nube.js`, `js/config.js`, `firestore.rules` | Cuentas y datos en Firebase |
| `js/ia.js` | Reconocer fotos y diagnosticar fallas con Claude |
| `js/app.js`, `css/app.css` | Pantallas y estilo |
| `js/iconos.js` | Íconos de Lucide (ISC) |

## Dónde corre

- **Servidor local (`npm start`)**: guarda en `datos/casa.json`. Las fotos salen de la computadora solo si las subís, y van a la API de Claude.
- **Página web (GitHub Pages u otro hosting estático)**: con cuentas si `js/config.js` está completo; si no, guarda en `localStorage`. Sin funciones de Claude.
- **Publicada como artifact en Claude**: guarda en la base del artifact, disponible en todos los dispositivos de la cuenta, y habilita las funciones con Claude. Las fotos se analizan y no se guardan. Capacidades: `{"db": {}, "sample": {"images": true}}`.

Las frecuencias son orientativas: manda el manual de cada equipo y la norma local.
