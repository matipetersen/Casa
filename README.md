# Casa al día

App web para llevar el mantenimiento de una casa: qué hay, qué hay que hacerle, cuándo, cómo y con qué materiales.

- **Mi casa**: elementos por ambiente. Se cargan tocando el dibujo, con una descripción o con fotos.
- **Hoy / Plan**: próximas 12 semanas y 12 meses. Reparte tareas nuevas en sábados y ubica lo estacional según el hemisferio.
- **Ficha**: pasos, dificultad, tiempo, materiales, herramientas, advertencias, registro de costo y enlace a Google Calendar.
- **Reparar**: guías para fallas comunes, buscables por síntoma.
- **Compras**: lista con búsquedas en Mercado Libre (o Amazon en España) y Google Shopping.

## Usarla

Sin build ni dependencias:

    npm start    # http://localhost:8080
    npm test     # Node 22

## Archivos

| Archivo | Qué tiene |
| --- | --- |
| `js/catalogo.js` | Elementos, mantenimientos y reparaciones. Para sumar uno, se edita acá |
| `js/plan.js` | Fechas, frecuencias y búsqueda (lógica pura, con tests) |
| `js/store.js` | Guardado |
| `js/ia.js` | Reconocer fotos y diagnosticar fallas con Claude |
| `js/app.js`, `css/app.css` | Pantallas y estilo |
| `js/iconos.js` | Íconos de Lucide (ISC) |

## Dónde corre

- **Servida como archivos estáticos**: guarda en `localStorage`, o sea en ese navegador. Sin fotos ni preguntas a Claude: la descripción y las fallas se resuelven con el catálogo.
- **Publicada como artifact en Claude**: guarda en la base del artifact, disponible en todos los dispositivos de la cuenta, y habilita las funciones con Claude. Las fotos se analizan y no se guardan. Capacidades: `{"db": {}, "sample": {"images": true}}`.

Las frecuencias son orientativas: manda el manual de cada equipo y la norma local.
