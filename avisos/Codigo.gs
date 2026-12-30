// GENERADO por herramientas/armar.mjs. No editar a mano.
const Casa = (() => {
// Catálogo de elementos, mantenimientos y reparaciones.
// t(id, título, frecuencia, dificultad, minutos, porqué, pasos, materiales, extra)
//   frecuencia: "14d" días o "6m" meses · dificultad: 1 fácil, 2 media, 3 difícil, 4 profesional
//   materiales: [nombre, cantidad] · extra: {h: herramientas, ojo: advertencia, mes: mes ideal en hemisferio sur, urge: seguridad,
//   tabla: [título, texto, color opcional] para comparar, llama: cuándo parar y contratar,
//   temp: [mes desde, mes hasta] fuera de los cuales se pausa (hemisferio sur), km: intervalo en kilómetros, lo que llegue antes}
const t = (id, titulo, cada, dif, min, porque, pasos, mat = [], x = {}) =>
  ({ id, titulo, cada, dif, min, porque, pasos, mat, h: x.h || [], ojo: x.ojo || '', mes: x.mes || 0, urge: !!x.urge, temp: x.temp || null, km: x.km || 0, ...(x.tabla && { tabla: x.tabla }), ...(x.llama && { llama: x.llama }) });

const DIFICULTAD = ['', 'Fácil', 'Media', 'Difícil', 'Profesional'];

// Usos posibles de un ambiente. Los que no están en ZONAS toman lo suyo de EXTRA.
const USOS = ['Living', 'Cocina', 'Dormitorio', 'Baño', 'Lavadero', 'Escritorio', 'Balcón', 'Quincho', 'Pasillo', 'Cochera', 'Techo', 'Exterior', 'Jardín', 'Otro'];
const PLANTILLA = {
  casa: ['Techo', 'Baño', 'Cocina', 'Living', 'Dormitorio', 'Lavadero', 'Cochera', 'Exterior', 'Jardín'],
  depto: ['Living', 'Cocina', 'Dormitorio', 'Baño', 'Balcón'],
};
const COMUN = ['ventanas', 'persianas', 'puertas', 'paredes', 'pisomadera', 'aire', 'calefactor', 'ventilador', 'interior'];
const EXTRA = {
  Dormitorio: ['aire', 'calefactor', 'interior', 'instrumentos', 'zapatillas'],
  Living: ['ventanas', 'persianas', 'puertas', 'paredes', 'pisomadera', 'ventilador', 'tablero'],
  Baño: ['ventanas', 'paredes', 'calefactor', 'termotanque', 'lavarropas'],
  Cocina: ['lavarropas', 'calefon', 'termotanque', 'tablero', 'griferia', 'desagues', 'silicona', 'matafuego', 'detector', 'freezer', 'ventanas', 'plagas'],
  Lavadero: ['griferia', 'desagues', 'ventanas'],
  Escritorio: [...COMUN, 'instrumentos', 'wifi', 'smart', 'zapatillas'],
  Balcón: ['macetas', 'desagues', 'parrilla', 'deck', 'cubierta', 'ventanas', 'plagas'],
  Quincho: ['parrilla', 'heladera', 'freezer', 'griferia', 'desagues', 'deck', 'matafuego', 'ventilador', 'plagas'],
  Pasillo: ['puertas', 'paredes', 'tablero', 'detector', 'matafuego', 'alarma'],
  Cochera: ['matafuego'], Exterior: ['macetas', 'desagues'],
  Otro: COMUN,
};

// Lo más común, para armar el primer plan en una sola pantalla.
const COMUNES = {
  casa: ['heladera', 'cocina', 'termotanque', 'aire', 'lavarropas', 'inodoro', 'tablero', 'cubierta'],
  depto: ['heladera', 'cocina', 'termotanque', 'aire', 'lavarropas', 'inodoro', 'tablero', 'ventanas'],
};
// Guías donde un error lastima. Se avisa en la ficha hasta que un matriculado las revise: al aprobarlas, se sacan de acá.
const REVISAR = {
  gasista: ['cocina.quemadores', 'cocina.manguera', 'calefactor.service', 'calefon.service', 'termotanque.purgar', 'termotanque.anodo', 'caldera.service', 'caldera.purgar', 'secarropas.conducto', 'pellet.service', 'generador.probar', 'r-piloto', 'r-hornalla'],
  electricista: ['tablero.disyuntor', 'tablero.revision', 'r-termica', 'r-toma', 'r-termotanque', 'zapatillas.control', 'i-colores', 'i-zapatilla', 'i-pasacables', 'i-luz', 'i-tecla', 'i-enchufe', 'ventilador.limpiar', 'bomba.control', 'generador.probar', 'porton.lubricar', 'solar.limpiar'],
};
const revisor = clave => Object.keys(REVISAR).filter(k => REVISAR[k].includes(clave));

const ZONAS = ['Techo', 'Baño', 'Cocina', 'Living', 'Dormitorio', 'Lavadero', 'Cochera', 'Exterior', 'Jardín'];

// En orden de zona: así se dibujan en la casa.
const TIPOS = [
  // Techo
  { id: 'cubierta', n: 'Techo o terraza', i: 'umbrella', z: 'Techo', k: 'techo terraza membrana tejas losa cubierta azotea chapa', t: [
    t('inspeccion', 'Revisar el techo', '12m', 2, 45, 'Una grieta chica se arregla en una tarde; la filtración que deja, no.',
      ['Hacelo con el techo seco, de día y con alguien cerca.', 'Barré hojas y tierra, sobre todo en rejillas y rincones.', 'Buscá membrana despegada o ampollada, tejas corridas, fisuras y óxido.', 'Mirá los encuentros con paredes, caños y chimeneas: ahí empieza la mayoría de las filtraciones.', 'Sacá fotos de lo que encuentres y comparalas el año que viene.'],
      [['Sellador poliuretánico', '1 cartucho'], ['Banda autoadhesiva asfáltica', '1 rollo']], { h: ['Escalera', 'Escobillón', 'Calzado antideslizante'], ojo: 'No subas solo, ni con viento o superficie mojada. Si es inclinado o de chapa, que lo haga un techista.', mes: 3 }),
    t('pintura', 'Renovar la membrana líquida', '48m', 3, 480, 'El sol degrada la capa impermeable. La duración real depende del producto: mirá el envase.',
      ['Lavá la superficie y dejala secar por completo.', 'Repará grietas y partes flojas antes de pintar.', 'Aplicá una primera mano diluida según el envase, como imprimación.', 'Reforzá encuentros y grietas con venda, embebida en producto.', 'Dá las manos que indique el fabricante, cruzadas y respetando el secado.'],
      [['Membrana líquida', 'según m² y rendimiento'], ['Venda para membrana', '1 rollo']], { h: ['Rodillo', 'Pincel', 'Hidrolavadora o cepillo'], ojo: 'Necesitás varios días sin lluvia. Trabajá lejos del borde.', mes: 11 })] },
  { id: 'canaletas', n: 'Canaletas y desagües pluviales', i: 'cloud-rain', z: 'Techo', k: 'canaleta canaletas pluvial zingueria bajada lluvia embudo', t: [
    t('limpiar', 'Limpiar canaletas', '6m', 2, 60, 'Una canaleta tapada desborda hacia la pared y el cielorraso.',
      ['Apoyá la escalera en piso firme, nunca sobre la canaleta.', 'Sacá hojas y barro a mano y metelos en un balde.', 'Tirá agua con la manguera desde el extremo opuesto a la bajada.', 'Si el agua no baja, destapá la bajada desde arriba con manguera o cinta.', 'Mirá si gotea en las uniones y sellalas en seco.'],
      [['Sellador para zinguería', '1 cartucho'], ['Rejilla protectora de hojas', '1 por bajada']], { h: ['Escalera', 'Guantes', 'Balde', 'Manguera'], ojo: 'Trabajo en altura: pedile a alguien que sostenga la escalera y alejate de los cables.', mes: 5 })] },
  { id: 'tanque', n: 'Tanque de agua', i: 'container', z: 'Techo', k: 'tanque cisterna reserva agua potable flotante', t: [
    t('limpiar', 'Limpiar y desinfectar el tanque', '6m', 3, 180, 'El sedimento y las algas terminan en el agua que tomás.',
      ['Cerrá la entrada de agua y usá el agua del tanque hasta que queden unos 15 cm.', 'Tapá la salida para que la suciedad no baje a los caños.', 'Cepillá paredes, fondo y tapa solo con agua. Sin detergente ni cepillo de metal.', 'Sacá el agua sucia con balde y trapo limpio.', 'Desinfectá con lavandina apta para agua potable en la dosis y el tiempo que indique el envase.', 'Hacé correr esa agua por todas las canillas, vaciá, enjuagá y volvé a llenar.', 'Comprobá que la tapa cierre bien y que el flotante corte.'],
      [['Lavandina apta para agua potable', '1 L'], ['Cepillo plástico de uso exclusivo', '1']], { h: ['Balde', 'Trapos limpios', 'Guantes', 'Escalera'], ojo: 'Nunca mezcles lavandina con otros productos. No te metas en un tanque cerrado: es un espacio sin ventilación. Si es grande o alto, contratá una empresa.', mes: 10 })] },
  { id: 'solar', n: 'Paneles solares', i: 'sun', z: 'Techo', k: 'panel paneles solar solares fotovoltaico inversor', t: [
    t('limpiar', 'Limpiar los paneles', '6m', 2, 45, 'El polvo y los excrementos de aves bajan la generación.',
      ['Hacelo temprano, con los paneles fríos.', 'Mojá con manguera a baja presión.', 'Pasá un cepillo blando con mango largo y enjuagá.', 'Compará la generación en la app del inversor antes y después.'],
      [], { h: ['Cepillo blando extensible', 'Manguera'], ojo: 'No pises los paneles ni toques conectores: generan tensión siempre que hay luz.', mes: 10 })] },

  // Baño
  { id: 'griferia', n: 'Canillas y ducha', i: 'shower-head', z: 'Baño', k: 'canilla canillas grifo griferia ducha duchador flor monocomando', t: [
    t('sarro', 'Sacar el sarro de duchador y aireadores', '4m', 1, 30, 'El sarro baja la presión y desgasta los cierres.',
      ['Desenroscá el aireador de la canilla y la flor de la ducha.', 'Dejalos en vinagre blanco tibio 30 minutos.', 'Cepillá los orificios con un cepillo de dientes viejo.', 'Enjuagá, volvé a enroscar a mano y mirá si gotea.'],
      [['Vinagre blanco', '500 ml'], ['Cinta de teflón', '1 rollo']], { h: ['Llave ajustable', 'Cepillo de dientes'], ojo: 'No uses vinagre sobre mármol ni acabados dorados o negros: los marca.' })] },
  { id: 'inodoro', n: 'Inodoro', i: 'toilet', z: 'Baño', k: 'inodoro mochila deposito water baño bidet', t: [
    t('perdida', 'Probar si pierde la mochila', '6m', 1, 20, 'Una pérdida silenciosa puede tirar cientos de litros por día.',
      ['Echá unas gotas de colorante de cocina en el depósito.', 'Esperá 15 minutos sin tirar la cadena.', 'Si aparece color en la taza, la tapa del fondo no cierra: limpiala o cambiala.', 'Cerrá y abrí la llave de paso para que no se trabe.'],
      [['Colorante alimentario', '1'], ['Tapa o flapper para mochila', '1, solo si pierde']])] },
  { id: 'desagues', n: 'Desagües y rejillas', i: 'pipette', z: 'Baño', k: 'desague desagues rejilla rejillas sifon bacha cañeria', t: [
    t('limpiar', 'Limpiar rejillas y sifones', '3m', 1, 30, 'Pelo, jabón y grasa se acumulan de a poco hasta que se tapa.',
      ['Levantá la rejilla y sacá los residuos a mano, con guantes.', 'Poné un balde bajo el sifón, desenroscalo y lavalo.', 'Revisá la junta de goma antes de cerrarlo.', 'Abrí el agua un minuto y tocá las uniones para detectar pérdidas.'],
      [['Junta de goma para sifón', '1 juego'], ['Filtro atrapapelos', '1 por desagüe']], { h: ['Guantes', 'Balde'], ojo: 'No desarmes el sifón si antes echaste destapacañerías químico: quema.' })] },
  { id: 'silicona', n: 'Juntas y silicona', i: 'droplets', z: 'Baño', k: 'silicona junta juntas pastina bañera mampara azulejos ceramica', t: [
    t('revisar', 'Revisar juntas de silicona', '6m', 1, 15, 'Una junta abierta mete agua detrás del revestimiento.',
      ['Recorré bañera, mampara, bacha y mesada.', 'Presioná con el dedo: no tiene que despegarse ni tener huecos.', 'Limpiá el moho superficial y secá.', 'Si está negra por dentro o despegada, anotá el recambio (está en Reparar).'],
      [['Limpiador antihongos', '1']], { ojo: 'Ventilá, y no mezcles lavandina con otros limpiadores.' })] },

  // Cocina
  { id: 'heladera', n: 'Heladera', i: 'refrigerator', z: 'Cocina', k: 'heladera nevera refrigerador frigorifico', t: [
    t('condensador', 'Limpiar condensador y burletes', '6m', 1, 40, 'Con polvo en la rejilla, el motor trabaja más y dura menos.',
      ['Desenchufala y separala de la pared.', 'Aspirá la rejilla negra de atrás o de abajo con cepillo blando.', 'Limpiá los burletes con agua tibia y detergente, y secalos.', 'Probá el cierre: un papel atrapado en la puerta tiene que ofrecer resistencia.', 'Dejá aire atrás según el manual y volvé a enchufar.'],
      [], { h: ['Aspiradora con cepillo', 'Trapo'], ojo: 'Desenchufá siempre antes. Si el condensador va oculto en los laterales, limpiá solo los burletes.' })] },
  { id: 'cocina', n: 'Cocina, horno o anafe', i: 'cooking-pot', z: 'Cocina', k: 'cocina horno anafe hornalla hornallas estufa gas induccion', t: [
    t('quemadores', 'Limpiar quemadores y mirar la llama', '2m', 1, 30, 'Una llama amarilla indica mala combustión.',
      ['Con todo frío, sacá rejillas y quemadores.', 'Lavá con agua caliente y desengrasante, y destapá los orificios con un alfiler.', 'Secá por completo antes de armar.', 'Encendé: la llama tiene que ser azul y pareja.'],
      [['Desengrasante', '1'], ['Esponja no abrasiva', '1']], { ojo: 'Si sentís olor a gas: cerrá la llave, ventilá, no toques interruptores y llamá desde afuera a la distribuidora.' }),
    t('manguera', 'Revisar conexión y llave de gas', '12m', 4, 45, 'Las conexiones flexibles envejecen y tienen vencimiento.',
      ['Mirá la fecha impresa en el flexible, si tiene.', 'Pasá agua con detergente por las uniones: si hace burbujas, hay pérdida.', 'Cualquier cambio de conexión lo hace un gasista matriculado.'],
      [], { ojo: 'Nunca busques pérdidas con fuego.', urge: true })] },
  { id: 'campana', n: 'Campana o extractor', i: 'air-vent', z: 'Cocina', k: 'campana extractor grasa', t: [
    t('metalico', 'Lavar filtros metálicos', '2m', 1, 30, 'La grasa acumulada baja la extracción y puede prenderse fuego.',
      ['Apagá la campana y sacá los filtros.', 'Remojalos 15 minutos en agua muy caliente con desengrasante.', 'Cepillá, enjuagá y dejá secar del todo.', 'Limpiá el interior accesible con un trapo húmedo.'],
      [['Desengrasante', '1']], { h: ['Cepillo blando', 'Guantes'] }),
    t('carbon', 'Cambiar filtro de carbón', '6m', 1, 10, 'Solo si la campana recircula aire: el carbón se satura y no se lava.',
      ['Buscá el modelo en la etiqueta interior.', 'Girá o destrabá el filtro viejo.', 'Colocá el nuevo hasta que trabe.'],
      [['Filtro de carbón para campana', '1, según modelo']])] },
  { id: 'lavavajillas', n: 'Lavavajillas', i: 'utensils', z: 'Cocina', k: 'lavavajillas lavaplatos', t: [
    t('filtro', 'Limpiar filtro y brazos', '1m', 1, 15, 'Si lava mal, casi siempre es el filtro.',
      ['Sacá la bandeja inferior y girá el filtro para extraerlo.', 'Lavalo bajo la canilla con cepillo blando.', 'Destapá los orificios de los brazos con un palillo.', 'Reponé sal y abrillantador si tu modelo los usa.'],
      [['Sal para lavavajillas', '1'], ['Abrillantador', '1']])] },
  { id: 'filtroagua', n: 'Filtro o purificador de agua', i: 'glass-water', z: 'Cocina', k: 'filtro purificador agua osmosis dispenser', t: [
    t('cartucho', 'Cambiar el cartucho', '6m', 1, 15, 'Vencido deja de filtrar y puede juntar bacterias. Manda el plazo del fabricante.',
      ['Cerrá el paso de agua y abrí la canilla para sacar presión.', 'Desenroscá la carcasa y sacá el cartucho.', 'Lavá la carcasa y revisá el o-ring.', 'Poné el nuevo y descartá los primeros litros según el envase.'],
      [['Cartucho para filtro de agua', '1, según modelo']])] },

  // Living
  { id: 'aire', n: 'Aire acondicionado', i: 'wind', z: 'Living', k: 'aire acondicionado split aires inverter climatizador', t: [
    t('filtros', 'Lavar los filtros', '2m', 1, 20, 'Filtros sucios enfrían menos y gastan más. En pleno uso, mejor una vez por mes.',
      ['Apagalo y cortá la corriente.', 'Levantá la tapa y sacá los filtros.', 'Aspiralos y lavalos con agua tibia. Nada de agua caliente.', 'Secalos a la sombra y volvé a colocarlos bien secos.', 'Pasá un trapo por las aletas de salida.'],
      [], { h: ['Aspiradora', 'Trapo'] }),
    t('service', 'Service completo', '12m', 4, 90, 'Limpieza profunda, desagüe, presión de gas y conexiones.',
      ['Pedilo antes de la temporada: en verano hay demora.', 'Que limpien turbina, serpentinas y bandeja de condensado.', 'Que prueben el desagüe y midan la presión.', 'Si «le falta gas», hay una fuga: que la reparen antes de recargar.'],
      [], { ojo: 'No abras el circuito de refrigerante ni trabajes sobre la unidad exterior en altura.', mes: 10 })] },
  { id: 'calefactor', n: 'Calefactor a gas', i: 'heater', z: 'Living', k: 'calefactor calefactores tiro balanceado estufa gas eskabe orbis', t: [
    t('service', 'Service de gasista', '12m', 4, 60, 'Una mala combustión genera monóxido de carbono, que no se ve ni se huele.',
      ['Llamá a un gasista matriculado antes del frío.', 'Que limpie quemador y piloto y controle la llama.', 'Que revise ventilación, conducto y salida al exterior.', 'Controlá que no haya nada tapando las rejillas.'],
      [], { ojo: 'Llama amarilla, manchas de hollín o dolor de cabeza: apagalo, ventilá, salí y pedí ayuda.', mes: 4, urge: true })] },
  { id: 'hogar', n: 'Hogar o salamandra', i: 'flame-kindling', z: 'Living', k: 'hogar chimenea salamandra leña tiraje', t: [
    t('deshollinar', 'Deshollinar el conducto', '12m', 4, 120, 'El hollín acumulado se prende fuego dentro del conducto.',
      ['Contratá un deshollinador antes del invierno.', 'Que revise sombrerete, conducto y uniones.', 'Usá leña seca: la húmeda genera mucho más depósito.', 'Guardá cenizas frías en un recipiente metálico, afuera.'],
      [], { ojo: 'Un detector de monóxido en ese ambiente es indispensable.', mes: 4, urge: true })] },
  { id: 'detector', n: 'Detector de humo o monóxido', i: 'bell-ring', z: 'Living', k: 'detector detectores humo monoxido incendio co', t: [
    t('probar', 'Probar la alarma', '1m', 1, 5, 'Es la única forma de saber que va a sonar.',
      ['Mantené apretado el botón de test hasta que suene.', 'Pasale un pincel o aspiradora suave por las rejillas.', 'Mirá la fecha de vencimiento: los de humo se cambian a los 10 años; los de CO, según fabricante.'],
      [], { urge: true }),
    t('pila', 'Cambiar la pila', '12m', 1, 10, 'No esperes al pitido de batería baja.',
      ['Abrí la tapa y sacá la pila.', 'Colocá una alcalina nueva y probá la alarma.', 'Si es sellado con batería de 10 años, no se abre: se reemplaza entero.'],
      [['Pila alcalina', '1, tipo según modelo']])] },
  { id: 'matafuego', n: 'Matafuego', i: 'fire-extinguisher', z: 'Living', k: 'matafuego matafuegos extintor extinguidor', t: [
    t('mirar', 'Mirar presión y precinto', '3m', 1, 5, 'Sin presión, no sirve.',
      ['La aguja tiene que estar en la zona verde.', 'Controlá precinto, traba y manguera.', 'Tiene que estar a mano y a la vista, no detrás de algo.'], []),
    t('recarga', 'Control anual autorizado', '12m', 4, 30, 'La carga y el recipiente tienen vencimiento.',
      ['Mirá la tarjeta para saber la fecha.', 'Llevalo a un servicio autorizado.', 'Pedí que actualicen la tarjeta y te presten uno mientras tanto.'],
      [], { urge: true })] },

  // Dormitorio
  { id: 'ventanas', n: 'Ventanas', i: 'app-window', z: 'Dormitorio', k: 'ventana ventanas ventanal aluminio corrediza burlete mosquitero mosquiteros', t: [
    t('rieles', 'Limpiar y lubricar rieles', '6m', 1, 40, 'La tierra gasta los rodamientos y tapa los desagües del marco.',
      ['Aspirá el riel y despegá la tierra con un pincel.', 'Destapá los orificios de drenaje con un alambre.', 'Pasá un trapo húmedo y secá.', 'Aplicá silicona en aerosol. La grasa común atrapa tierra.', 'Lavá los mosquiteros con agua y jabón.'],
      [['Lubricante de silicona en aerosol', '1']], { h: ['Aspiradora', 'Pincel'] }),
    t('burletes', 'Revisar burletes y sellado', '12m', 1, 40, 'Por ahí se va la calefacción y entra el agua.',
      ['Pasá la mano por el contorno un día de viento.', 'Sacá los burletes aplastados o duros.', 'Limpiá con alcohol y pegá los nuevos sin estirarlos.', 'Afuera, revisá el sellador entre marco y pared.'],
      [['Burlete autoadhesivo', 'según contorno'], ['Sellador exterior', '1 cartucho']], { h: ['Cinta métrica', 'Trincheta'], mes: 4 })] },
  { id: 'persianas', n: 'Persianas', i: 'blinds', z: 'Dormitorio', k: 'persiana persianas cortina enrollar cinta postigo postigon', t: [
    t('revisar', 'Limpiar y revisar la cinta', '12m', 2, 40, 'Una cinta deshilachada se corta con la persiana arriba.',
      ['Bajala y limpiá las tablillas con agua y detergente.', 'Buscá zonas deshilachadas en toda la cinta.', 'Limpiá las guías y poné un poco de silicona en aerosol.', 'Si hay que cambiar la cinta, trabá antes el eje.'],
      [['Cinta para persiana', 'según altura'], ['Lubricante de silicona en aerosol', '1']], { ojo: 'El enrollador tiene resorte y el eje carga el peso de la persiana: trabalos antes de desarmar.' })] },
  { id: 'puertas', n: 'Puertas y cerraduras', i: 'door-closed', z: 'Dormitorio', k: 'puerta puertas cerradura cerraduras bisagra bisagras llave', t: [
    t('lubricar', 'Lubricar cerraduras y bisagras', '12m', 1, 20, 'Las cerraduras secas terminan rompiendo la llave adentro.',
      ['Poné grafito en polvo en el cilindro y girá la llave varias veces.', 'Aplicá unas gotas de lubricante en las bisagras y limpiá el sobrante.', 'Ajustá los tornillos flojos.'],
      [['Grafito en polvo', '1'], ['Lubricante multiuso', '1']], { h: ['Destornillador'], ojo: 'No pongas aceite en el cilindro: junta polvo y lo traba.' })] },
  { id: 'paredes', n: 'Paredes y pintura', i: 'paint-roller', z: 'Dormitorio', k: 'pared paredes pintura humedad revoque cielorraso', t: [
    t('humedad', 'Recorrida de humedad y grietas', '6m', 1, 20, 'Detectar temprano dice de dónde viene el agua.',
      ['Mirá zócalos, esquinas, cielorrasos y detrás de los muebles.', 'Marcá con lápiz el borde de cada mancha o fisura, con fecha.', 'Si creció en la próxima recorrida, buscá la causa antes de pintar.', 'Una grieta en diagonal, que crece o deja pasar una moneda, la ve un profesional.'], [], { h: ['Lápiz', 'Linterna'] })] },
  { id: 'pisomadera', n: 'Piso de madera', i: 'layout-grid', z: 'Dormitorio', k: 'piso parquet madera entablonado flotante plastificado', t: [
    t('cuidar', 'Revisar y proteger el piso', '12m', 1, 60, 'Cuidar la capa protectora evita pulir.',
      ['Tirá unas gotas de agua: si las absorbe, la protección se gastó.', 'Aspirá y limpiá con un paño apenas húmedo.', 'Aplicá el producto para tu terminación (encerado o plastificado).', 'Renová los fieltros de sillas y muebles.'],
      [['Limpiador para piso de madera', '1'], ['Fieltros autoadhesivos', '1 plancha']])] },

  // Lavadero
  { id: 'lavarropas', n: 'Lavarropas', i: 'washing-machine', z: 'Lavadero', k: 'lavarropas lavadora lavarropa', t: [
    t('filtro', 'Limpiar el filtro', '3m', 1, 20, 'Monedas y pelusa bloquean la bomba de desagote.',
      ['Desenchufalo y cerrá el agua.', 'Poné trapos y una bandeja bajo la tapita inferior.', 'Aflojá el filtro de a poco: va a salir agua.', 'Sacá los residuos, lavalo y cerralo firme.'],
      [], { h: ['Bandeja', 'Trapos'], ojo: 'Esperá a que el agua esté fría. Los de carga superior suelen tener el filtro en el tambor.' }),
    t('tambor', 'Lavado de tambor en caliente', '1m', 1, 10, 'Saca jabón acumulado, olor y hongos.',
      ['Corré un ciclo vacío a 60 °C o más, con limpiador de lavarropas.', 'Secá la goma de la puerta, también en los pliegues.', 'Lavá el cajón del jabón.', 'Dejá la puerta entreabierta entre lavados.'],
      [['Limpiador para lavarropas', '1 dosis']]),
    t('mangueras', 'Cambiar manguera de entrada', '60m', 2, 30, 'Si revienta, inunda la casa. Revisala una vez por año igual.',
      ['Cerrá la canilla y desenchufá.', 'Desenroscá la vieja con un balde abajo.', 'Colocá la nueva con sus juntas y ajustá a mano, más un cuarto de vuelta.', 'Abrí y esperá 10 minutos mirando las uniones.'],
      [['Manguera de entrada para lavarropas', '1']], { h: ['Pinza', 'Balde'] })] },
  { id: 'secarropas', n: 'Secarropas', i: 'shirt', z: 'Lavadero', k: 'secarropas secadora', t: [
    t('conducto', 'Limpiar conducto y sensor', '6m', 2, 40, 'La pelusa es muy inflamable. El filtro, además, se limpia en cada uso.',
      ['Desenchufalo y separalo de la pared.', 'Desconectá el conducto y aspirá la pelusa.', 'Limpiá la salida exterior y comprobá que abra.', 'Pasá alcohol por el sensor de humedad, si tiene.'],
      [], { h: ['Aspiradora', 'Destornillador'], ojo: 'Si es a gas, no lo muevas: que lo haga un gasista.', urge: true })] },
  { id: 'calefon', n: 'Calefón', i: 'flame', z: 'Lavadero', k: 'calefon calentador', t: [
    t('service', 'Service de gasista', '12m', 4, 60, 'Controla combustión, evacuación de gases y pérdidas.',
      ['Llamá a un gasista matriculado antes del frío.', 'Que limpie quemador, piloto y serpentina.', 'Que revise conducto y ventilación.', 'Entre services, mirá que la llama sea azul y pareja.'],
      [], { ojo: 'Nunca tapes las rejillas de ventilación. Sumá un detector de monóxido.', mes: 4, urge: true })] },
  { id: 'termotanque', n: 'Termotanque', i: 'cylinder', z: 'Lavadero', k: 'termotanque termo boiler rheem', t: [
    t('purgar', 'Purgar el sedimento', '6m', 2, 40, 'El sarro del fondo aísla el calor: tarda más y gasta más.',
      ['Eléctrico: cortá la corriente. A gas: apagalo del todo, piloto incluido.', 'Esperá a que el agua se enfríe y cerrá la entrada de agua fría.', 'Conectá una manguera a la válvula de purga hasta un desagüe.', 'Abrí una canilla de agua caliente y después la válvula, hasta que salga clara.', 'Cerrá, llená con la canilla abierta hasta que no salga aire, y recién ahí encendé.'],
      [], { h: ['Manguera', 'Destornillador'], ojo: 'El agua sale hirviendo si no esperás. Encenderlo vacío lo arruina.' }),
    t('anodo', 'Controlar el ánodo y la válvula', '24m', 4, 90, 'El ánodo se gasta para que no se oxide el tanque.',
      ['Pedí a un técnico que mida el ánodo y lo cambie si está consumido.', 'Que pruebe la válvula de seguridad.', 'Si es a gas, que lo haga un gasista y controle también la combustión, una vez por año.'],
      [['Ánodo de magnesio para termotanque', '1, según modelo']], { mes: 4, urge: true })] },
  { id: 'caldera', n: 'Caldera y radiadores', i: 'thermometer', z: 'Lavadero', k: 'caldera radiador radiadores losa radiante calefaccion central', t: [
    t('service', 'Service anual de caldera', '12m', 4, 90, 'Seguridad, consumo y garantía dependen de esto.',
      ['Contratá al servicio técnico de la marca o a un matriculado.', 'Que controle combustión, conducto, vaso de expansión y válvula de seguridad.', 'Pedí el informe por escrito.'], [], { mes: 4, urge: true }),
    t('purgar', 'Purgar los radiadores', '12m', 1, 40, 'Si se calienta abajo y no arriba, tiene aire.',
      ['Con la calefacción apagada y fría, empezá por el radiador más cercano a la caldera.', 'Abrí el purgador con un recipiente abajo.', 'Cerralo cuando salga agua sin burbujas.', 'Al final controlá la presión en el manómetro; el valor correcto está en el manual.'],
      [], { h: ['Llave de purga', 'Vaso'], mes: 5 })] },
  { id: 'tablero', n: 'Tablero eléctrico', i: 'zap', z: 'Lavadero', k: 'tablero electrico disyuntor termica termicas diferencial luz fusible electricidad', t: [
    t('disyuntor', 'Probar el disyuntor', '1m', 1, 5, 'Es lo que te salva de una descarga, y se puede trabar.',
      ['Avisá: se corta la luz un momento.', 'Apretá el botón T o Test: tiene que saltar en el acto.', 'Volvé a levantarlo.', 'Si no salta, no lo uses así: llamá a un electricista.'],
      [], { urge: true }),
    t('revision', 'Revisión de electricista', '60m', 4, 120, 'Conexiones flojas y cables viejos son causa de incendio.',
      ['Contratá un electricista matriculado.', 'Que ajuste borneras y mida la puesta a tierra.', 'Que controle que cada térmica corresponda a la sección del cable.', 'Pedí que rotule cada circuito.'],
      [], { ojo: 'No abras el tablero: hay partes con tensión aunque cortes la llave general.', urge: true })] },

  { id: 'termosolar', n: 'Termotanque solar', i: 'sunrise', z: 'Techo', k: 'termosolar', t: [
    t('limpiar', 'Limpiar tubos y revisar pérdidas', '6m', 2, 60, 'El polvo baja el rendimiento y una pérdida chica termina en el techo.',
      ['Hacelo temprano o nublado, con los tubos fríos.', 'Lavá los tubos con agua y un paño blando.', 'Buscá goteo en las gomas y conexiones.', 'Controlá que la estructura esté firme.'],
      [], { h: ['Escalera', 'Paño', 'Balde'], ojo: 'Nunca tires agua fría sobre tubos calientes: estallan. El agua del tanque puede salir hirviendo.', mes: 10 }),
    t('anodo', 'Controlar ánodo y sarro', '12m', 4, 90, 'El ánodo se gasta para que no se oxide el tanque.',
      ['Pedí que midan el ánodo y lo cambien si está consumido.', 'Que purguen el sedimento del tanque.', 'Si hay heladas en tu zona, que revisen la protección de los caños.'],
      [['Ánodo de magnesio para termotanque solar', '1, según modelo']], { mes: 4 })] },
  { id: 'freezer', n: 'Freezer', i: 'snowflake', z: 'Lavadero', k: 'freezer congelador', t: [
    t('descongelar', 'Descongelar y revisar burletes', '6m', 1, 120, 'Con más de medio centímetro de hielo gasta de más.',
      ['Pasá la comida a una conservadora con hielo.', 'Desenchufalo y dejá la puerta abierta, con trapos abajo.', 'Sacá el hielo flojo a mano o con espátula plástica.', 'Limpiá con agua y bicarbonato, secá y revisá el burlete.', 'Enchufalo y esperá a que enfríe antes de volver a cargarlo. Si es no frost, limpiá solo burletes y rejilla.'],
      [['Bicarbonato de sodio', '1']], { h: ['Conservadora', 'Trapos', 'Espátula plástica'], ojo: 'No uses cuchillos ni nada con punta: una perforación del circuito lo arruina.' })] },
  { id: 'ventilador', n: 'Ventilador de techo', i: 'fan', z: 'Dormitorio', k: 'ventilador ventiladores', t: [
    t('limpiar', 'Limpiar aspas y ajustar tornillos', '6m', 1, 25, 'Si bambolea, se va aflojando solo.',
      ['Cortá la térmica del circuito.', 'Envolvé cada aspa con una funda vieja y arrastrá la tierra hacia adentro.', 'Ajustá los tornillos de aspas y soporte.', 'Encendelo en baja y mirá que no oscile ni haga ruido.'],
      [], { h: ['Escalera', 'Destornillador', 'Funda de almohada vieja'], ojo: 'Si el soporte se mueve en el techo, no lo uses hasta fijarlo.', mes: 10 })] },
  { id: 'microondas', n: 'Microondas', i: 'microwave', z: 'Cocina', k: 'microondas', t: [
    t('limpiar', 'Limpiar interior y revisar la puerta', '1m', 1, 15, 'La grasa pegada puede chispear.',
      ['Calentá una taza de agua con limón, con un palito de madera adentro, 2 a 3 minutos.', 'Esperá 5 minutos y pasá un trapo.', 'Lavá el plato y el aro.', 'Mirá que la puerta cierre bien y que el burlete no esté roto. Si está dañada, no lo uses.'],
      [], { ojo: 'Nunca lo abras: el capacitor puede dar una descarga mortal aun desenchufado.' })] },
  { id: 'cafetera', n: 'Cafetera', i: 'coffee', z: 'Cocina', k: 'cafetera nespresso espresso', t: [
    t('descalcificar', 'Descalcificar', '3m', 1, 40, 'El sarro enfría el café y tapa la máquina.',
      ['Prepará el descalcificador en la dosis del envase.', 'Hacelo pasar con el programa de la máquina o en tandas, sin café.', 'Enjuagá con dos tanques de agua limpia.', 'Lavá bandeja, tanque y portafiltro.'],
      [['Descalcificador para cafetera', '1']], { ojo: 'Usá el producto que indica el manual: en algunas, el vinagre daña las gomas.' })] },
  { id: 'aspiradora', n: 'Aspiradora o robot', i: 'bot', z: 'Living', k: 'aspiradora aspiradoras robot', t: [
    t('limpiar', 'Limpiar filtro, cepillo y sensores', '1m', 1, 20, 'Con el filtro tapado, aspira poco y fuerza el motor.',
      ['Apagala o desenchufala.', 'Golpeá el filtro, y lavalo solo si dice que es lavable.', 'Cortá el pelo enroscado en cepillo y ruedas.', 'En robots, pasá un paño seco por sensores y contactos de carga.', 'Secá todo por completo antes de armar.'],
      [], { h: ['Tijera', 'Paño seco'] }),
    t('filtro', 'Cambiar filtro y cepillo', '12m', 1, 10, 'Los plazos cambian según uso y modelo.',
      ['Buscá el modelo en la etiqueta.', 'Cambiá el filtro y el cepillo gastados.', 'Reiniciá el contador en la app si es robot.'],
      [['Filtro para aspiradora', '1, según modelo'], ['Cepillo para aspiradora', '1, según modelo']])] },
  { id: 'alarma', n: 'Alarma y cámaras', i: 'cctv', z: 'Living', k: 'alarma alarmas camaras cctv videoportero', t: [
    t('probar', 'Probar sensores, sirena y cámaras', '3m', 1, 20, 'Una alarma sin batería no avisa que no anda.',
      ['Avisá a la central de monitoreo, si tenés.', 'Activala y disparala desde cada sensor.', 'Cortá la corriente un momento y comprobá que siga con batería.', 'Limpiá los lentes y verificá que se esté grabando.', 'Sacá los usuarios y claves que ya no correspondan.'],
      [['Pilas para sensores', 'según modelo']])] },
  { id: 'pecera', n: 'Pecera', i: 'fish', z: 'Living', k: 'pecera acuario peces', t: [
    t('agua', 'Cambio parcial de agua', '14d', 1, 40, 'Los desechos se acumulan aunque el agua se vea limpia.',
      ['Desenchufá calentador, filtro y luz antes de meter la mano.', 'Sacá un cuarto del agua sifonando el fondo. Nunca la cambies toda.', 'Prepará agua a la misma temperatura, con anticloro en la dosis del envase.', 'Agregala despacio y volvé a enchufar cuando el calentador esté cubierto.', 'Mirá que los peces coman y naden normal.'],
      [['Anticloro para acuario', '1'], ['Sifón para pecera', '1']], { h: ['Balde de uso exclusivo'] }),
    t('filtro', 'Enjuagar el filtro', '1m', 1, 20, 'Las bacterias buenas viven ahí: se enjuaga, no se desinfecta.',
      ['Desenchufá el filtro.', 'Enjuagá la esponja en el agua que sacaste de la pecera, no bajo la canilla: el cloro mata las bacterias.', 'Limpiá la turbina.', 'No cambies todo el material filtrante a la vez.'],
      [['Material filtrante para acuario', '1, según modelo']])] },
  { id: 'instrumentos', n: 'Instrumentos de música', i: 'guitar', z: 'Living', k: 'instrumento instrumentos musica guitarra piano violin teclado', t: [
    t('limpiar', 'Limpiar y controlar la humedad', '1m', 1, 15, 'La humedad fuera de rango despega y raja la madera.',
      ['Pasá un paño seco y suave después de tocar, también por las cuerdas.', 'Mantené el ambiente entre 40 y 60 % de humedad.', 'Alejalos de estufa, aire y sol directo.', 'Guardalos en su estuche si no los usás.'],
      [['Higrómetro', '1'], ['Paño de microfibra', '1']]),
    t('cuerdas', 'Cambiar cuerdas', '4m', 1, 40, 'Oxidadas suenan opacas y se cortan. Si no tenés instrumentos de cuerda, desactivala.',
      ['Cambialas de a una para no soltar toda la tensión.', 'Aprovechá para limpiar el diapasón.', 'Usá el mismo calibre.', 'Estirá suave y afiná varias veces.'],
      [['Juego de cuerdas', '1, según instrumento']], { h: ['Afinador', 'Alicate'] }),
    t('ajuste', 'Ajuste o afinación profesional', '12m', 4, 90, 'Un piano se afina al menos una vez por año.',
      ['Contratá un luthier o afinador.', 'Pedí que revise trastes, puente, clavijas o mecánica.', 'Preguntá qué conviene hacer ahora y qué puede esperar.'], [])] },
  { id: 'wifi', n: 'Wifi y router', i: 'router', z: 'Living', k: 'wifi router modem mesh internet repetidor', t: [
    t('actualizar', 'Actualizar y revisar quién está conectado', '3m', 1, 20, 'Un router sin actualizar es la puerta de entrada a todo lo demás.',
      ['Entrá a la app o a la página del router.', 'Instalá la actualización pendiente y activá la automática.', 'Mirá la lista de conectados y sacá lo que no reconozcas.', 'Usá clave larga y seguridad WPA2 o WPA3. Cambiá también la clave de administrador, que suele venir de fábrica.', 'Dejá una red de invitados para visitas y aparatos inteligentes.'],
      []),
    t('ubicar', 'Limpiar y medir la señal', '12m', 1, 20, 'Tierra y calor lo cuelgan. Mover un router un metro a veces resuelve lo que ibas a comprar.',
      ['Desenchufalo y soplá las rejillas.', 'Dejalo en alto, a la vista y lejos de microondas, metal y peceras.', 'Medí la velocidad al lado del router y en cada ambiente.', 'Si al lado anda bien y lejos no, mirá la guía para instalar wifi mesh en Reparar. Si anda mal al lado, reclamá al proveedor.'],
      [])] },
  { id: 'smart', n: 'Aparatos inteligentes', i: 'lightbulb', z: 'Living', k: 'domotica smart inteligente inteligentes alexa', t: [
    t('revisar', 'Actualizar, cambiar pilas y dar de baja', '6m', 1, 30, 'Los aparatos olvidados dejan de andar cuando los necesitás y quedan sin parches.',
      ['Actualizá cada aparato desde su app.', 'Cambiá las pilas de sensores y cerraduras antes de que avisen.', 'Tocá los enchufes inteligentes en uso: tibios está bien, calientes no.', 'Borrá de la app lo que ya no usás y restablecelo antes de regalarlo.', 'Activá la verificación en dos pasos en la cuenta.'],
      [['Pilas para sensores', 'según modelo']])] },
  { id: 'zapatillas', n: 'Zapatillas y alargues', i: 'cable', z: 'Living', k: 'zapatilla zapatillas alargue alargues prolongador adaptador adaptadores', t: [
    t('control', 'Revisar zapatillas y qué tienen enchufado', '6m', 1, 20, 'Es una causa clásica de incendio y se controla con la mano.',
      ['Tocá la ficha y el cable con todo en uso: si están calientes, desenchufá y repartí la carga.', 'Sacá de la zapatilla heladera, aire, lavarropas, microondas, horno y estufa: van directo a la pared.', 'Desarmá las cadenas: nunca una zapatilla enchufada en otra.', 'Sacá cables de abajo de alfombras, puertas y muebles.', 'Tirá las que tengan plástico amarillento, marcas negras, cable pelado o no tengan pata de tierra.'],
      [['Zapatilla con tierra y corte térmico', '1, sello de seguridad eléctrica']], { ojo: 'Olor a plástico quemado o chispas: cortá la llave general antes de tocarla.', urge: true })] },
  { id: 'pellet', n: 'Estufa a pellet', i: 'flame-kindling', z: 'Living', k: 'pellet pellets', t: [
    t('cenizas', 'Limpiar brasero y cenizas', '7d', 1, 15, 'Con el brasero tapado enciende mal y ensucia el vidrio.',
      ['Esperá a que esté fría y apagada.', 'Aspirá cenizas con aspiradora apta.', 'Destapá los orificios del brasero.', 'Limpiá el vidrio con papel húmedo.'],
      [], { h: ['Aspiradora de cenizas'], temp: [5, 9] }),
    t('service', 'Service anual y conducto', '12m', 4, 120, 'Controla ventiladores, juntas y salida de humos.',
      ['Contratá el servicio técnico antes del frío.', 'Que limpie el conducto y el intercambiador.', 'Que revise juntas y sensores.'], [], { ojo: 'Poné un detector de monóxido en ese ambiente.', mes: 4, urge: true })] },
  { id: 'ablandador', n: 'Ablandador de agua', i: 'filter', z: 'Lavadero', k: 'ablandador', t: [
    t('sal', 'Controlar y reponer la sal', '1m', 1, 10, 'Sin sal deja de ablandar.',
      ['Abrí el depósito y mirá el nivel.', 'Rompé la costra de sal, si se formó.', 'Completá sin pasar la marca del fabricante.'],
      [['Sal para ablandador', '1 bolsa']])] },
  { id: 'generador', n: 'Grupo electrógeno o UPS', i: 'battery-charging', z: 'Exterior', k: 'generador electrogeno ups', t: [
    t('probar', 'Arranque de prueba', '1m', 2, 25, 'Un generador que no se usa no arranca el día del corte.',
      ['Ponelo afuera, lejos de puertas y ventanas.', 'Mirá aceite y combustible.', 'Hacelo andar 15 minutos con algo enchufado.', 'Si es UPS, cortá la entrada y medí cuánto aguanta.'],
      [['Aceite para motor 4 tiempos', 'según manual']], { ojo: 'Nunca adentro ni en un garage: el monóxido mata. Tampoco lo enchufes a un tomacorriente de la casa: hace falta una llave conmutadora instalada por un electricista.', urge: true })] },

  // Cochera
  { id: 'auto', n: 'Auto', i: 'car', z: 'Cochera', k: 'auto autos coche camioneta vehiculo', t: [
    t('neumaticos', 'Presión y estado de neumáticos', '1m', 1, 15, 'Con baja presión gastás más nafta y frenás peor.',
      ['Medí con los neumáticos fríos.', 'Usá la presión de la etiqueta de la puerta o del manual, no la del costado de la goma.', 'Incluí el auxilio.', 'Mirá cortes, globos y el testigo de desgaste: el mínimo es 1,6 mm.'],
      [['Medidor de presión de neumáticos', '1']], { ojo: 'Un globo en el costado se cambia ya: puede reventar.', urge: true }),
    t('niveles', 'Niveles de aceite y líquidos', '1m', 1, 15, 'Quedarse sin aceite o refrigerante rompe el motor.',
      ['En piso plano y con el motor frío, sacá la varilla, limpiala y volvé a medir.', 'El aceite va entre mínimo y máximo. Completá de a poco, del tipo que dice el manual.', 'Mirá el refrigerante por afuera del depósito.', 'Si bajó el líquido de frenos, no lo completes y listo: hacé revisar los frenos.', 'Llená el lavaparabrisas.'],
      [['Aceite de motor', 'según manual'], ['Líquido refrigerante', 'según manual']], { h: ['Trapo', 'Embudo'], ojo: 'Nunca abras el circuito de refrigerante caliente: sale a presión y quema.' }),
    t('aceite', 'Cambio de aceite y filtro', '12m', 4, 45, 'Lo que llegue antes, meses o kilómetros. Manda el manual de tu auto.',
      ['Averiguá en el manual la viscosidad y la norma exactas.', 'Pedí precio con y sin materiales: a veces conviene llevar aceite y filtro.', 'Pedí que te muestren el filtro viejo.', 'Que anoten kilómetros y fecha.'], [], { km: 10000 }),
    t('filtroaire', 'Cambiar filtro de aire del motor', '12m', 1, 15, 'Es de lo más fácil del auto y en el taller se cobra aparte.',
      ['Con el motor apagado, abrí las trabas de la caja del filtro.', 'Sacá el viejo mirando cómo va puesto.', 'Limpiá la caja con un trapo, sin que caiga nada al conducto.', 'Poné el nuevo en la misma posición y cerrá.'],
      [['Filtro de aire para auto', '1, según modelo']], { h: ['Destornillador'], km: 15000 }),
    t('habitaculo', 'Cambiar filtro de habitáculo', '12m', 1, 20, 'Mejora el aire y el olor. Suele estar detrás de la guantera.',
      ['Buscá la ubicación en el manual.', 'Destrabá la guantera o la tapa.', 'Fijate la flecha de flujo antes de sacarlo.', 'Colocá el nuevo con la flecha igual.'],
      [['Filtro de habitáculo', '1, según modelo']], { km: 15000 }),
    t('escobillas', 'Cambiar escobillas', '12m', 1, 10, 'Si dejan rayas o chillan, ya están.',
      ['Medí las dos: suelen ser distintas.', 'Levantá el brazo y poné un trapo sobre el vidrio.', 'Apretá la traba y sacá la vieja.', 'Calzá la nueva hasta el clic y probá con agua.'],
      [['Escobillas limpiaparabrisas', '1 par, según modelo']], { h: ['Cinta métrica', 'Trapo'] }),
    t('bateria', 'Revisar la batería', '6m', 2, 20, 'Suele avisar antes: arranque lento y luces flojas.',
      ['Con el auto apagado hace horas, medí la tensión: cerca de 12,6 V es buena; por debajo de 12,2 V está muy descargada.', 'Mirá si hay sulfato blanco en los bornes.', 'Para limpiarlos, desconectá primero el negativo y después el positivo.', 'Cepillá, y conectá al revés: positivo y después negativo.'],
      [], { h: ['Multímetro', 'Llave para bornes', 'Cepillo de alambre', 'Antiparras'], ojo: 'Guantes y nada de chispas ni fuego. En autos con start-stop, consultá el manual antes de desconectar.' }),
    t('ruedas', 'Rotación, alineación y balanceo', '12m', 4, 60, 'Las gomas duran más y el auto no se va para un lado.',
      ['Pedí la hoja con los valores de alineación antes y después.', 'Preguntá qué rotación corresponde a tus neumáticos.', 'Que ajusten las ruedas al torque indicado.'], [], { km: 10000 }),
    t('frenos', 'Control de frenos y suspensión', '12m', 4, 60, 'Esto no se hace en casa ni se posterga.',
      ['Pedí que midan pastillas y discos, y que te digan cuánto queda.', 'Que controlen el líquido de frenos y su fecha de cambio.', 'Pedí ver la pieza gastada antes de aprobar el cambio.', 'Si es caro, buscá un segundo presupuesto.'], [], { km: 20000, urge: true, ojo: 'Chillido metálico, pedal blando o vibración al frenar: taller ya.' }),
    t('distribucion', 'Correa de distribución', '60m', 4, 240, 'Si se corta, puede romper el motor. El plazo cambia mucho según el modelo.',
      ['Buscá el intervalo exacto en el manual y cargalo acá.', 'Si tu motor usa cadena, desactivá esta tarea.', 'Preguntá si conviene cambiar tensores y bomba de agua a la vez.', 'Si compraste el auto usado sin comprobante, consultalo ahora.'], [], { km: 60000 })] },

  // Exterior
  { id: 'plagas', n: 'Plagas y mosquitos', i: 'bug', z: 'Exterior', k: 'fumigacion fumigar plagas plaga cucarachas hormigas mosquitos ratas roedores dengue', t: [
    t('agua', 'Vaciar recipientes con agua', '7d', 1, 15, 'El mosquito del dengue pasa de huevo a adulto en más o menos una semana.',
      ['Recorré patio, balcón y terraza.', 'Vaciá y cepillá portamacetas, baldes y bebederos: los huevos quedan pegados.', 'Da vuelta o tapá lo que junte lluvia.', 'Mirá canaletas, rejillas y la tapa del tanque.'], [], { temp: [10, 5], urge: true }),
    t('recorrida', 'Buscar rastros y sellar entradas', '3m', 1, 40, 'Sellar sirve más que fumigar.',
      ['Mirá detrás de heladera y cocina, bajo mesada y rejillas.', 'Guardá la comida en recipientes cerrados y no dejes platos de noche.', 'Sellá grietas y pasos de caños.', 'Poné gel cucarachicida en puntos chicos, lejos de comida, chicos y mascotas.', 'Si hay roedores o vuelve al mes, contratá una empresa habilitada.'],
      [['Gel cucarachicida', '1 jeringa'], ['Sellador acrílico pintable', '1 cartucho']], { ojo: 'No mezcles insecticidas y respetá la etiqueta. El excremento de roedor no se barre en seco: ventilá, mojalo con lavandina diluida y usá guantes y barbijo.' })] },
  { id: 'pileta', n: 'Pileta', i: 'waves', z: 'Exterior', k: 'pileta piscina alberca natacion cloro', t: [
    t('agua', 'Medir cloro y pH', '7d', 1, 20, 'En temporada, por lo menos una vez por semana.',
      ['Tomá la muestra a unos 30 cm de profundidad.', 'Llevá primero el pH a 7,2–7,6.', 'Después ajustá el cloro libre a 1–3 ppm.', 'Sacá hojas y limpiá los canastos.', 'Esperá el tiempo del envase antes de bañarte.'],
      [['Kit de medición cloro y pH', '1'], ['Cloro para pileta', 'según volumen'], ['Reductor de pH', '1']], { temp: [11, 3], ojo: 'Agregá el producto al agua, nunca al revés, y no mezcles productos entre sí.' }),
    t('filtro', 'Retrolavar el filtro', '1m', 2, 20, 'Hacelo cuando el manómetro sube respecto del filtro limpio.',
      ['Apagá la bomba.', 'Girá la válvula a retrolavado y encendé hasta que el visor salga claro.', 'Apagá, pasá a enjuague unos segundos, apagá y volvé a filtrar.'],
      [], { temp: [11, 3], ojo: 'Nunca muevas la válvula con la bomba encendida.' })] },
  { id: 'deck', n: 'Deck y muebles de madera', i: 'fence', z: 'Exterior', k: 'deck madera pergola muebles exterior reposera', t: [
    t('proteger', 'Limpiar y proteger la madera', '12m', 2, 240, 'Sin protección se agrisa, se abre y se astilla.',
      ['Barré y lavá con cepillo. Dejá secar 48 horas.', 'Hundí los clavos o tornillos salidos.', 'Lijá en el sentido de la veta.', 'Aplicá dos manos finas de protector y retirá el exceso.'],
      [['Protector para madera exterior', 'según m²'], ['Lija grano 80 y 120', '4 hojas']], { h: ['Lijadora', 'Pincel', 'Barbijo'], ojo: 'Los trapos con aceite pueden prenderse solos: extendelos afuera hasta que sequen.', mes: 10 })] },
  { id: 'porton', n: 'Portón automático', i: 'warehouse', z: 'Cochera', k: 'porton garage garaje cochera automatico', t: [
    t('lubricar', 'Lubricar y probar la seguridad', '6m', 2, 30, 'Un portón que no frena puede aplastar a alguien.',
      ['Cortá la corriente.', 'Limpiá guías y lubricá bisagras y rodamientos.', 'Devolvé la corriente y tapá la fotocélula mientras cierra: tiene que frenar.', 'Probá el destrabe manual.'],
      [['Grasa de litio', '1']], { ojo: 'No toques resortes ni cables de contrapeso: tienen mucha tensión.' })] },
  { id: 'bomba', n: 'Bomba de agua', i: 'gauge', z: 'Exterior', k: 'bomba presurizadora elevadora pozo', t: [
    t('control', 'Controlar bomba y arranque', '12m', 2, 30, 'El ruido y los arranques cortos avisan antes de la rotura.',
      ['Escuchala arrancar: no tiene que vibrar ni golpear.', 'Buscá goteo en el sello y las uniones.', 'Si arranca y para seguido, revisá pérdidas y presión del pulmón.', 'Limpiá el filtro de entrada con la corriente cortada.'], [], { ojo: 'Agua y electricidad: cortá la térmica antes de tocarla.' })] },
  { id: 'fachada', n: 'Fachada y rejas', i: 'brick-wall', z: 'Exterior', k: 'fachada frente reja rejas exterior muro medianera ladrillo', t: [
    t('revisar', 'Revisar frente y óxido', '12m', 2, 60, 'El óxido tomado a tiempo se resuelve con lija y un pincel.',
      ['Buscá fisuras, pintura soplada y óxido.', 'Lijá el óxido hasta metal firme y sacá el polvo.', 'Aplicá convertidor o antióxido y después esmalte.', 'Sellá las fisuras finas con sellador pintable.'],
      [['Esmalte antióxido', '1 L'], ['Lija al agua y tela esmeril', '4 hojas'], ['Sellador acrílico pintable', '1 cartucho']], { h: ['Cepillo de alambre', 'Pincel'], mes: 10 })] },
  { id: 'cloaca', n: 'Cloaca y tapas de inspección', i: 'circle-dot', z: 'Exterior', k: 'cloaca cloacas cloacal inspeccion', t: [
    t('tapas', 'Abrir y mirar las cámaras', '6m', 2, 30, 'Una cámara que se está llenando avisa semanas antes de que el agua vuelva por la rejilla del baño.',
      ['Ubicá todas las tapas: suelen estar en el patio, el pasillo o la vereda. Anotá dónde en las notas de este elemento.', 'Levantá la tapa con dos ganchos o una barreta, de costado, sin meter los dedos.', 'Esperá unos minutos, sin asomarte, para que ventile.', 'Pedí que tiren la cadena: el agua tiene que pasar y seguir de largo. Si queda estancada, el tapón está después de esa cámara.', 'Mirá que no haya raíces, grasa pegada, revoque caído ni la tapa rajada.', 'Volvé a apoyarla bien nivelada y sellá el borde con masilla o silicona, para que no salgan olor ni cucarachas.'],
      [['Masilla o silicona neutra', '1'], ['Tapa de inspección', '1, solo si está rajada, misma medida']], { h: ['Ganchos para tapa o barreta', 'Guantes', 'Linterna'], ojo: 'Nunca entres ni metas la cabeza: los gases de cloaca desmayan y matan. No la dejes abierta sin alguien al lado, y no fumes cerca.' }),
    t('limpieza', 'Limpieza con máquina', '24m', 4, 90, 'Conviene si hay árboles cerca, caños viejos o si ya se tapó más de una vez. Si nunca dio problemas, desactivala.',
      ['Pedí destape con máquina o agua a presión, desde la cámara hacia la calle.', 'Si se repite, pedí que pasen una cámara de video: muestra raíces, roturas y contrapendiente.', 'Exigí ver la cámara limpia y el agua corriendo antes de pagar.', 'Si el tapón está en la vereda o la calle, reclamá primero a la empresa de agua: puede corresponderle.'],
      [])] },
  { id: 'septica', n: 'Cámara séptica o pozo', i: 'cylinder', z: 'Exterior', k: 'septica pozo ciego camara biodigestor', t: [
    t('desagote', 'Control y desagote', '24m', 4, 90, 'El plazo depende de cuántos viven y del tamaño. Ajustalo con lo que te digan.',
      ['Contratá un camión atmosférico habilitado.', 'Preguntá el nivel de barro y cada cuánto conviene.', 'No tires toallitas, grasa ni químicos fuertes.'], [], { ojo: 'Nunca te asomes ni entres: los gases pueden matar en segundos.' })] },
  { id: 'parrilla', n: 'Parrilla', i: 'beef', z: 'Exterior', k: 'parrilla asador quincho bbq barbacoa', t: [
    t('limpiar', 'Limpieza a fondo', '6m', 1, 45, 'Saca grasa vieja y frena el óxido.',
      ['Calentala, cepillala y dejala enfriar.', 'Sacá cenizas y grasa de la bandeja.', 'Pasá una capa muy fina de aceite sobre el hierro.', 'Mirá que no queden cerdas de metal del cepillo.'],
      [['Cepillo para parrilla', '1']])] },

  // Jardín. Meses pensados para clima templado del hemisferio sur.
  { id: 'jardin', n: 'Césped y riego', i: 'sprout', z: 'Jardín', k: 'jardin pasto cesped riego patio parque cortadora aspersor', t: [
    t('cesped', 'Cortar el pasto', '14d', 1, 60, 'En pleno verano puede hacer falta cada semana.',
      ['Sacá piedras, ramas y juguetes.', 'Cortá solo el tercio superior de la hoja: al ras se seca.', 'En ola de calor, dejalo más alto.', 'Repasá los bordes.', 'Limpiá la máquina apagada y desenchufada.'],
      [], { h: ['Cortadora', 'Bordeadora', 'Antiparras', 'Calzado cerrado'], temp: [9, 5] }),
    t('malezas', 'Sacar malezas', '1m', 1, 45, 'Antes de que semillen es mucho más fácil.',
      ['Hacelo con la tierra húmeda.', 'Sacalas con la raíz entera, haciendo palanca.', 'No tires al compost las que ya tienen semilla.', 'Cubrí la tierra desnuda con 5 cm de mulch o corteza.'],
      [['Corteza o chips para mulch', 'según superficie']], { h: ['Sacayuyos', 'Guantes'], temp: [9, 4] }),
    t('fertilizar', 'Airear y fertilizar el césped', '12m', 2, 120, 'En primavera arranca el crecimiento.',
      ['Rastrillá para sacar pasto muerto.', 'Pinchá el suelo con una horquilla cada 10 a 15 cm donde esté duro.', 'Esparcí el fertilizante en la dosis del envase, con el pasto seco.', 'Regá enseguida para que no queme.'],
      [['Fertilizante para césped', 'según m²']], { h: ['Rastrillo', 'Horquilla'], mes: 9 }),
    t('resembrar', 'Resembrar los claros', '12m', 2, 90, 'En otoño hay calor en el suelo y menos evaporación.',
      ['Rastrillá el claro hasta aflojar 1 a 2 cm.', 'Sembrá la misma variedad, o ryegrass si querés verde en invierno.', 'Tapá con una capa fina de tierra o compost.', 'Regá suave todos los días hasta que nazca y no lo pises.', 'Si es gramilla o bermuda, resembrala en primavera.'],
      [['Semillas de césped', 'según m²'], ['Tierra fértil', '1 bolsa']], { h: ['Rastrillo'], mes: 3 }),
    t('riego', 'Revisar y ajustar el riego', '1m', 1, 30, 'Un pico roto se nota en la factura antes que en el pasto.',
      ['Encendé cada sector y mirá picos tapados, rotos o torcidos.', 'Limpiá los filtros.', 'Regá temprano, pocas veces y profundo, en lugar de un poco todos los días.', 'Ajustá el programador a la estación y saltealo si llovió.'],
      [['Goteros y picos de riego', 'los que falten']], { temp: [10, 3] }),
    t('helada', 'Vaciar el riego antes de las heladas', '12m', 1, 40, 'El agua congelada rompe caños y válvulas. Si en tu zona no hiela, desactivala.',
      ['Cerrá la llave que alimenta el riego.', 'Abrí los puntos bajos y dejá salir el agua.', 'Guardá mangueras y programador a pilas.', 'Aislá las canillas exteriores.'],
      [['Aislante para caños', 'según largo']], { mes: 5 })] },
  { id: 'frutales', n: 'Frutales y cítricos', i: 'apple', z: 'Jardín', k: 'frutal frutales citricos limonero naranjo mandarino duraznero ciruelo manzano peral higuera vid parra palta', t: [
    t('poda', 'Podar frutales de hoja caduca', '12m', 2, 120, 'Entra luz, y la fruta sale mejor y más a mano.',
      ['Esperá a que no tengan hojas, y elegí un día seco.', 'Sacá primero lo seco, lo enfermo y lo que se cruza.', 'Abrí el centro para que entre luz.', 'Cortá sobre una yema que mire hacia afuera, sin dejar tocón.', 'No saques más de un cuarto de la copa por año.', 'Cerezo y damasco: mejor después de la cosecha, por las enfermedades.'],
      [], { h: ['Tijera de podar', 'Serrucho de poda', 'Guantes', 'Alcohol'], ojo: 'Desinfectá la tijera entre planta y planta. Con escalera, siempre acompañado.', mes: 7 }),
    t('citricos', 'Podar cítricos', '12m', 2, 45, 'Se podan poco, después de cosechar y cuando ya no hiela.',
      ['Sacá ramas secas y las que nacen por debajo del injerto.', 'Cortá los chupones verticales del centro.', 'Levantá apenas las ramas que tocan el suelo.', 'No los peles: el sol quema la corteza.'],
      [], { h: ['Tijera de podar', 'Guantes'], ojo: 'Tienen espinas.', mes: 9 }),
    t('curar', 'Tratamiento de invierno', '12m', 2, 60, 'Previene hongos como el torque del duraznero y cochinillas.',
      ['Juntá y tirá hojas y frutos caídos: guardan hongos.', 'Aplicá fungicida cúprico con la planta sin hojas, en la dosis del envase.', 'Repetí antes de que hinchen las yemas.', 'No apliques con viento, lluvia cercana ni en flor.'],
      [['Fungicida cúprico', '1'], ['Pulverizador', '1']], { h: ['Guantes', 'Antiparras', 'Barbijo'], ojo: 'Respetá la etiqueta, incluido el tiempo de espera antes de cosechar.', mes: 6 }),
    t('ralear', 'Ralear y fertilizar', '12m', 1, 60, 'Menos fruta, pero más grande, y no se quiebran ramas.',
      ['Cuando la fruta tenga el tamaño de una nuez, sacá las más chicas y dañadas.', 'Dejá un puño de distancia entre una y otra.', 'Agregá compost alrededor, sin tocar el tronco.', 'Regá profundo.'],
      [['Compost', '1 bolsa por planta']], { mes: 11 })] },
  { id: 'rosales', n: 'Rosales', i: 'flower-2', z: 'Jardín', k: 'rosal rosales rosa rosas', t: [
    t('poda', 'Poda de invierno', '12m', 2, 40, 'De acá depende la floración de primavera. Si hiela fuerte en tu zona, esperá a fines de agosto.',
      ['Sacá madera seca, enferma y ramas finas.', 'Dejá de 3 a 5 ramas fuertes, abiertas en forma de copa.', 'Cortalas a 3 a 5 yemas, en bisel, medio centímetro sobre una que mire afuera.', 'A los trepadores no les cortes las guías principales: solo las laterales.', 'Juntá todas las hojas caídas.'],
      [], { h: ['Tijera de podar', 'Guantes de cuero', 'Alcohol'], mes: 7 }),
    t('flores', 'Cortar flores marchitas', '14d', 1, 15, 'Así vuelve a florecer en lugar de hacer semilla.',
      ['Cortá sobre la primera hoja de cinco folíolos.', 'Sacá los brotes que nacen por debajo del injerto.', 'Mirá pulgones en los brotes y manchas en las hojas.'],
      [], { h: ['Tijera de podar', 'Guantes'], temp: [10, 4] }),
    t('fertilizar', 'Fertilizar y prevenir hongos', '2m', 1, 25, 'Mancha negra y oídio aparecen con humedad y poco aire.',
      ['Regá al pie, a la mañana, sin mojar las hojas.', 'Sacá las hojas manchadas y tiralas a la basura, no al compost.', 'Fertilizá con la tierra húmeda.', 'Si vuelve, usá un fungicida para rosales según la etiqueta.'],
      [['Fertilizante para rosales', '1'], ['Fungicida para rosales', '1, solo si hay manchas']], { temp: [9, 3] })] },
  { id: 'arbustos', n: 'Arbustos y cercos', i: 'leaf', z: 'Jardín', k: 'arbusto arbustos cerco ligustro ligustrina hortensia hortensias azalea jazmin laurel buxus', t: [
    t('cerco', 'Recortar el cerco', '2m', 2, 90, 'Poco y seguido queda más tupido que una poda grande.',
      ['Fijate antes que no haya nidos.', 'Tendé un hilo para que quede derecho.', 'Cortá la base un poco más ancha que arriba, así le llega luz.', 'No recortes con heladas ni en plena ola de calor.'],
      [], { h: ['Cortacerco o tijera', 'Hilo', 'Guantes', 'Antiparras'], ojo: 'Si es eléctrico, pasá el cable por el hombro y usá disyuntor.', temp: [9, 4] }),
    t('primavera', 'Podar los que florecen en primavera', '12m', 2, 45, 'Azalea, corona de novia, forsitia: si los podás en invierno, perdés la flor.',
      ['Esperá a que termine la floración.', 'Sacá desde la base un tercio de las ramas más viejas.', 'Acortá las que se escapan de la forma.'], [], { h: ['Tijera de podar'], mes: 11 }),
    t('verano', 'Podar hortensias y los que florecen en verano', '12m', 2, 45, 'Al final del invierno, cuando ya se ven las yemas.',
      ['Hortensia común: cortá la flor seca sobre el primer par de yemas gordas. No más abajo, porque ahí está la flor.', 'Sacá desde la base alguna rama vieja.', 'En los que florecen en ramas nuevas, podá más fuerte.'], [], { h: ['Tijera de podar'], mes: 8 })] },
  { id: 'arboles', n: 'Árboles', i: 'trees', z: 'Jardín', k: 'arbol arboles pino eucalipto fresno jacaranda', t: [
    t('revisar', 'Revisar ramas y raíces', '6m', 1, 20, 'Conviene verlo antes de la tormenta.',
      ['Buscá ramas secas, rajadas o colgando sobre techo, autos y cables.', 'Mirá huecos, hongos en la base o inclinación nueva.', 'Controlá raíces cerca de caños, veredas y paredes.', 'Si algo te preocupa, consultá a un ingeniero agrónomo o arborista.'], []),
    t('poda', 'Podar en reposo', '12m', 4, 180, 'Vos podés sacar ramas finas desde el piso. El resto, contratalo.',
      ['Pedí poda selectiva, no «desmoche»: deja el árbol débil y peligroso.', 'Pedí seguro de los trabajadores y que se lleven las ramas.', 'Que no saquen más de un cuarto de la copa.', 'El corte va junto al cuello de la rama, sin dejar tocón ni pintarlo.'],
      [], { ojo: 'Nunca cerca de cables. Los árboles de la vereda suelen ser del municipio: pedí autorización.', mes: 7 }),
    t('plantar', 'Plantar o trasplantar', '12m', 2, 90, 'En invierno, dormidos, sufren menos. Si no vas a plantar, desactivala.',
      ['Averiguá el tamaño adulto y alejalo de casa, caños y cables.', 'Hacé un pozo del doble del ancho del pan de tierra, y no más hondo.', 'El cuello queda al nivel del suelo, nunca enterrado.', 'Rellená, apisoná suave y poné tutor flojo.', 'Regá 20 litros por semana el primer verano.'],
      [['Tutor de madera', '1 por árbol'], ['Compost', '1 bolsa por árbol']], { h: ['Pala'], mes: 7 })] },
  { id: 'trepadoras', n: 'Enredaderas', i: 'clover', z: 'Jardín', k: 'enredadera enredaderas trepadora trepadoras glicina bignonia hiedra buganvilla', t: [
    t('poda', 'Podar y guiar', '12m', 2, 90, 'Al final del invierno para la mayoría.',
      ['Santa rita: después de la última helada, acortá las ramas largas. Tiene espinas.', 'Glicina: dejá 2 o 3 yemas en cada rama lateral.', 'Jazmín y las que florecen en primavera: recién después de la flor.', 'Atá las guías con cinta blanda, sin ahorcarlas.'],
      [['Cinta para atar plantas', '1 rollo']], { h: ['Tijera de podar', 'Guantes', 'Escalera'], mes: 8 }),
    t('control', 'Despejar canaletas, tejas y cables', '4m', 2, 40, 'Se meten bajo tejas y persianas y levantan revoques.',
      ['Cortá lo que llegue a techo, canaletas, ventanas y cables.', 'Mirá si hay grietas o humedad detrás.', 'La hiedra se despega de a poco: tirar fuerte arranca el revoque.'], [], { h: ['Tijera de podar', 'Escalera'], ojo: 'Si tocan un cable de luz, no cortes: llamá a la distribuidora.' })] },
  { id: 'macetas', n: 'Macetas y balcón', i: 'flower', z: 'Jardín', k: 'maceta macetas balcon suculentas cactus malvon', t: [
    t('regar', 'Controlar riego y sacar hojas secas', '7d', 1, 15, 'En verano, al sol, pueden necesitar agua todos los días.',
      ['Meté el dedo 2 cm: si está seco, regá hasta que salga agua abajo.', 'Vaciá los platos a la media hora: pudren raíces y crían mosquitos.', 'Sacá flores y hojas secas.', 'Mirá el revés de las hojas por si hay bichos.'], [['Regadera', '1']]),
    t('fertilizar', 'Fertilizar', '1m', 1, 15, 'La maceta se queda sin nutrientes rápido.',
      ['Regá primero: sobre tierra seca, quema.', 'Usá la dosis del envase o menos.', 'No fertilices plantas enfermas o recién trasplantadas.'], [['Fertilizante líquido para plantas', '1']], { temp: [9, 3] }),
    t('trasplante', 'Trasplantar a una maceta más grande', '24m', 1, 60, 'Si salen raíces por abajo o el agua pasa de largo, ya es hora.',
      ['Elegí una maceta solo 3 a 5 cm más ancha y con agujeros.', 'Sacá la planta sosteniéndola de la base.', 'Aflojá las raíces enroscadas y cortá las podridas.', 'Ponela a la misma altura, completá con sustrato y regá.', 'Dejala una semana sin sol fuerte.'],
      [['Sustrato para macetas', '1 bolsa'], ['Maceta', 'una medida más']], { mes: 9 })] },
  { id: 'interior', n: 'Plantas de interior', i: 'vegan', z: 'Living', k: 'interiores potus monstera ficus helecho sansevieria orquidea', t: [
    t('regar', 'Controlar el riego', '7d', 1, 10, 'Se mueren más por exceso de agua que por falta.',
      ['Tocá la tierra: regá solo si los primeros 2 a 3 cm están secos.', 'Suculentas y sansevieria: dejala secar del todo.', 'No dejes agua en el plato.', 'En invierno, espaciá.'], []),
    t('limpiar', 'Limpiar hojas y buscar plagas', '1m', 1, 20, 'El polvo tapa la luz y esconde cochinillas.',
      ['Pasá un paño húmedo por los dos lados de la hoja.', 'Buscá algodoncitos blancos, telitas o melaza pegajosa.', 'Si hay plaga, separá la planta y limpiala con jabón potásico.', 'Girala un cuarto de vuelta hacia la luz.'], [['Jabón potásico', '1, solo si hay plaga']], { ojo: 'Potus, monstera y otras son tóxicas si las mastican mascotas o chicos: ponelas en alto.' }),
    t('trasplante', 'Trasplantar y renovar sustrato', '24m', 1, 45, 'En primavera se recuperan más rápido.',
      ['Elegí una maceta apenas más grande, con agujeros.', 'Sacudí la tierra vieja y cortá raíces podridas.', 'Completá con sustrato aireado y regá.', 'Las orquídeas van en corteza, no en tierra.'],
      [['Sustrato para plantas de interior', '1 bolsa']], { mes: 9 })] },
  { id: 'huerta', n: 'Huerta y aromáticas', i: 'shovel', z: 'Jardín', k: 'huerta aromaticas albahaca romero lavanda tomates compost compostera verduras', t: [
    t('semana', 'Regar, atar y cosechar', '7d', 1, 30, 'Cosechar seguido hace que siga dando.',
      ['Regá al pie, temprano.', 'Atá tomates y sacales los brotes de las axilas.', 'Cosechá lo que esté a punto.', 'Mirá pulgones, orugas y caracoles, y sacalos a mano.'], [['Tutores y cinta para atar', 'según plantas']], { temp: [9, 5] }),
    t('verano', 'Sembrar la huerta de verano', '12m', 1, 120, 'Tomate, morrón, zapallito, albahaca y chaucha.',
      ['Sacá los restos de invierno y mezclá 3 a 5 cm de compost.', 'Empezá tomate y morrón en almácigo, bajo techo.', 'Pasalos afuera cuando ya no haya riesgo de heladas.', 'No repitas la familia en el mismo lugar que el año anterior.'],
      [['Semillas de huerta de primavera y verano', '1 juego'], ['Compost', 'según m²']], { mes: 9 }),
    t('invierno', 'Sembrar la huerta de invierno', '12m', 1, 90, 'Lechuga, acelga, espinaca, habas, arvejas y ajo.',
      ['Sacá las plantas agotadas de verano.', 'Agregá compost y emparejá.', 'Sembrá en líneas y raleá cuando nazcan.', 'Plantá el ajo en otoño, con la punta hacia arriba.'],
      [['Semillas de huerta de otoño e invierno', '1 juego']], { mes: 3 }),
    t('aromaticas', 'Podar lavanda, romero y salvia', '12m', 1, 25, 'Sin poda se hacen leñosas y se abren.',
      ['Hacelo después de la flor.', 'Cortá un tercio, siempre dejando hojas verdes.', 'No cortes hasta la madera vieja: ahí no rebrotan.'], [], { h: ['Tijera de podar'], mes: 3 }),
    t('compost', 'Mover y equilibrar el compost', '1m', 1, 15, 'Sin aire huele mal; sin humedad se frena.',
      ['Dalo vuelta con una horquilla.', 'Si está húmedo o huele, agregá hojas secas o cartón.', 'Si está seco, mojalo.', 'No tires carne, lácteos ni aceite.'], [])] },
];

const TIPO = Object.fromEntries(TIPOS.map(x => [x.id, x]));

// Qué puede haber en un ambiente según su uso: lo propio y lo que a veces va ahí.
const propios = uso => TIPOS.filter(x => x.z === uso);
const posibles = uso => [...propios(uso), ...(EXTRA[uso] || []).map(id => TIPO[id])];

// Reparaciones frecuentes: misma ficha, sin frecuencia.
const REPARACIONES = [
  ['droplets', 'canilla gotea goteo pierde perdida grifo cuerito', t('r-canilla', 'Canilla que gotea', '', 2, 45, 'Casi siempre es el cuerito, el o-ring o el cartucho.',
    ['Cerrá la llave de paso y abrí la canilla para vaciarla.', 'Tapá el desagüe para no perder piezas.', 'Sacá la tapita, el tornillo y el volante.', 'De dos volantes: cambiá el cuerito. Monocomando: cambiá el cartucho entero.', 'Llevá la pieza vieja a la ferretería para comprar la misma.', 'Armá, abrí el paso de a poco y controlá.'],
    [['Cueritos y o-rings surtidos', '1 juego'], ['Cartucho monocomando', '1, misma medida']], { h: ['Llave ajustable', 'Destornillador', 'Llave Allen'] })],
  ['toilet', 'inodoro mochila corre pierde agua constante ruido', t('r-inodoro', 'Inodoro que no para de cargar', '', 2, 40, 'O no cierra la tapa del fondo, o el flotante no corta.',
    ['Levantá la tapa y mirá el nivel del agua.', 'Si pasa por el tubo de rebalse, bajá el flotante con su tornillo.', 'Si el nivel baja solo, limpiá o cambiá la tapa del fondo.', 'Si sigue, cerrá el paso y cambiá el mecanismo completo.'],
    [['Kit de mecanismo para mochila', '1']], { h: ['Llave ajustable', 'Esponja'] })],
  ['shower-head', 'tapado tapada desague pileta bacha ducha drena lento agua estancada', t('r-tapado', 'Desagüe tapado', '', 1, 30, 'Primero lo mecánico; el químico daña caños y es peligroso.',
    ['Sacá lo que se vea con guantes y un gancho.', 'Tapá el rebalse con un trapo y usá sopapa 10 a 15 veces, con algo de agua.', 'Desarmá y limpiá el sifón, con balde abajo.', 'Si sigue, pasá una cinta de destapar.', 'Si se tapan varios desagües a la vez, el problema es la cloaca: plomero.'],
    [['Sopapa', '1'], ['Cinta destapacañerías', '1 de 5 m']], { h: ['Guantes', 'Balde'], ojo: 'No mezcles destapacañerías con lavandina ni con otro producto.' })],
  ['toilet', 'inodoro tapado destapar rebalsa sube agua sopapa cinta', t('r-destapar', 'Destapar el inodoro', '', 1, 30, 'Con sopapa sale la mayoría. Si se tapa más de un artefacto a la vez, el problema es la cloaca.',
    ['No tires más la cadena. Cerrá la llave de paso de la mochila y poné trapos en el piso.', 'Si está por rebalsar, sacá agua con un balde. Tiene que quedar cubierta la goma de la sopapa.', 'Usá sopapa de inodoro, la que tiene una lengüeta abajo. Apoyala bien y empujá suave la primera vez, para sacar el aire.', 'Dale 15 o 20 golpes firmes sin despegarla, y al final tirá de golpe. Repetí tres o cuatro veces.', 'Si es papel, echá un chorro de detergente y un balde de agua tibia desde la altura de la cintura, y esperá 15 minutos. Hirviendo no: raja la loza.', 'Si sigue, pasá una cinta destapacañerías para inodoro: girá la manija mientras empujás y, al encontrar el tapón, enganchalo y traelo.', 'Probá con un balde de agua antes de abrir la llave y tirar la cadena.', 'Si cayó un juguete u otra cosa dura, no lo empujes: hay que desmontar el inodoro.'],
    [['Sopapa para inodoro', '1, con lengüeta'], ['Cinta destapacañerías para inodoro', '1, con funda de goma']], { h: ['Guantes', 'Balde', 'Trapos'], ojo: 'No uses soda cáustica ni ácido: si no destapa, queda un inodoro lleno de químico que salpica. Y nunca lo mezcles con lavandina.' })],
  ['circle-dot', 'cloaca tapada vuelve agua rejilla olor camara inspeccion tapa rebalsa', t('r-cloaca', 'Vuelve agua por la rejilla (cloaca tapada)', '', 3, 60, 'Si tirás la cadena y sube agua en la ducha o la rejilla, el tapón está en el caño principal.',
    ['Dejá de usar agua en toda la casa: lo que baje va a salir por la rejilla más baja.', 'Levantá la tapa de inspección más cercana a la casa y esperá unos minutos a que ventile.', 'Cámara llena: el tapón está hacia la calle. Cámara vacía: está entre la casa y la cámara. Con eso ya sabés dónde trabajar.', 'Desde la cámara, pasá la cinta destapacañerías hacia el tapón, girando siempre en el mismo sentido.', 'Cuando baje, tirá varios baldes de agua y mirá que siga de largo.', 'Si no cede en media hora, o vuelve en pocos días, llamá a un destapador con máquina.', 'Edificio: avisá a la administración, el caño principal suele ser común. Tapón en la calle: reclamá a la empresa de agua.'],
    [['Cinta destapacañerías', '1 de 10 m o más'], ['Lavandina', '1 L, para limpiar al final']], { h: ['Guantes largos', 'Botas', 'Antiparras', 'Ganchos para tapa'], ojo: 'Nunca entres en la cámara ni metas la cabeza. Lavate bien y desinfectá lo que se haya mojado. Si alguien echó químico, avisale al destapador.', urge: true })],
  ['zap', 'termica disyuntor salta corta luz electricidad baja llave', t('r-termica', 'Salta la térmica o el disyuntor', '', 2, 30, 'La térmica avisa sobrecarga o corto; el disyuntor, una fuga a tierra.',
    ['Desenchufá todo lo de ese circuito.', 'Levantá la llave. Si vuelve a saltar sin nada enchufado, el problema es la instalación: electricista.', 'Si aguanta, enchufá los aparatos de a uno hasta que salte: ese es el culpable.', 'Si salta con varios prendidos, es sobrecarga: repartilos.'],
    [], { ojo: 'Nunca pongas una térmica más grande para que «no salte»: el cable se prende fuego. Si hay olor a quemado, cortá la general.', urge: true })],
  ['plug', 'enchufe tomacorriente flojo chispa quemado toma', t('r-toma', 'Enchufe flojo o quemado', '', 3, 30, 'Un contacto flojo recalienta y puede iniciar un incendio.',
    ['Cortá la llave general. Probá el buscapolo en un enchufe que ande antes de cortar, y después acá: no tiene que marcar nada en ningún borne.', 'Sacá la tapa y fotografiá las conexiones.', 'Si hay cables negros, duros o cortos, pará y llamá a un electricista.', 'Pasá cada cable al mismo borne del módulo nuevo y ajustá bien. El verde y amarillo es tierra.', 'Armá, levantá la térmica y probá.'],
    [['Módulo tomacorriente', '1'], ['Bastidor y tapa', '1']], { h: ['Buscapolo', 'Destornillador aislado', 'Pelacables'], ojo: 'Si no estás seguro de haber cortado la corriente, no lo hagas.' })],
  ['hammer', 'agujero agujeros pared clavo clavos taco tornillo tornillos yeso durlock revoque hueco tapar', t('r-agujero', 'Tapar agujeros de clavos, tornillos y tacos', '', 1, 60, 'Son diez minutos de trabajo; lo demás es secado.',
    ['Sacá el clavo o el tornillo. El taco: poné un tornillo a medio enroscar y tirá con pinza. Si no sale, cortalo al ras o hundilo un poco.', 'Raspá el reborde levantado con la espátula y sacá el polvo.', 'Clavo: una pasada de enduido apretando con la espátula, y otra cruzada para sacar el sobrante.', 'Tornillo o taco: rellená en dos veces. La primera se hunde al secar; la segunda la empareja.', 'Hueco de más de 1 cm de hondo en ladrillo: primero revoque fino o mezcla, con la pared apenas húmeda, y al secar el enduido.', 'Durlock con un agujero de más de 3 cm: pegá malla autoadhesiva, y masilla para juntas en dos o tres manos, cada una más ancha. Si pasa de 10 cm, va un parche de placa.', 'Lijá suave cuando esté seco y parejo de color, y sacá el polvo.', 'Fijador en el parche y dos manos de pintura. Si la pared tiene años, el parche se va a notar: pintá el paño entero.', 'Si vas a volver a colgar ahí, corré el agujero 3 o 4 cm: en el enduido no agarra nada.'],
    [['Enduido interior', '1 pote'], ['Lija grano 180', '2 hojas'], ['Malla autoadhesiva para juntas', '1, solo en durlock'], ['Fijador al agua', '1']], { h: ['Espátula', 'Pinza', 'Pincel'], ojo: 'Afuera o en el baño, enduido exterior: el común se ablanda con el agua.', llama: 'El revoque suena a hueco alrededor o se cae en placas, o aparece una grieta que sigue más allá del agujero.' })],
  ['brick-wall', 'cemento borde esquina escalon vereda roto rota hormigon revoque albañil mezcla reparar canto umbral', t('r-cemento', 'Arreglar un borde de cemento roto', '', 2, 150, 'Un borde, un escalón o un umbral los podés hacer vos en una tarde. Sale mal por dos cosas: pegar sobre material flojo y dejar que se seque rápido.',
    ['Golpeá alrededor con el mango del martillo. Donde suena a hueco está suelto: picalo hasta llegar a lo firme, aunque el agujero quede más grande.', 'Dejá el corte con al menos 1 cm de profundidad y los bordes rectos. Un parche que termina en filo se salta.', 'Cepillá y sacá todo el polvo. Pintura, grasa o musgo no pueden quedar.', 'Armá el molde: una tabla recta bien apretada contra la cara, con el canto a la altura final. Untala con aceite para que no se pegue.', 'Mojá el cemento viejo y esperá a que no queden charcos: húmedo, no chorreando.', 'Pasá el puente de adherencia, y poné la mezcla mientras sigue fresco o pegajoso, según el envase.', 'Usá mortero de reparación en bolsa, solo con el agua que indica. Si lo hacés vos: 1 parte de cemento y 3 de arena, con consistencia de masa que no se cae de la cuchara.', 'Apretá fuerte contra el fondo y los rincones. Capas de hasta 2 cm, o lo que diga el envase, dejando rayada la de abajo.', 'Emparejá con la tabla de guía. Cuando empiece a tirar, alisá, o pasale una esponja húmeda para igualar la textura.', 'Tapalo con un nailon y mojalo dos o tres veces por día durante tres días. Es lo que evita que se raje.', 'Sacá la tabla al día siguiente, corriéndola de costado. No lo pises ni lo golpees por una semana, y pintá recién después del plazo del envase: suele ser cerca de un mes.'],
    [['Mortero de reparación', '1 bolsa chica'], ['Puente de adherencia', '1 L'], ['Tabla recta para molde', '1, del largo del borde'], ['Nailon', '1 m²']], { h: ['Cortafierro y maza', 'Cepillo de alambre', 'Cuchara de albañil', 'Balde', 'Guantes de goma', 'Antiparras', 'Barbijo'], ojo: 'El cemento fresco quema la piel y los ojos: guantes de goma y antiparras, y lavate enseguida con mucha agua. No trabajes con menos de 5 °C, a pleno sol ni si va a llover.',
      llama: 'Se ve hierro oxidado; está en una columna, una viga, el borde de un balcón o un alero; la grieta sigue por la pared, crece o entra una moneda; o vuelve a romperse en el mismo lugar. Ahí el borde es el síntoma: que lo mire un arquitecto o ingeniero, no solo un albañil. Tampoco lo hagas arriba de una escalera.' })],
  ['ruler', 'mesa silla banco pata patas renga coja baila tambalea mueve balancear nivelar', t('r-mesa', 'Mesa o silla que baila', '', 1, 30, 'Puede ser el piso, una pata corta o una unión floja. Se arregla distinto, así que primero mirá cuál.',
    ['Girala un cuarto de vuelta. Si deja de bailar, el desparejo es el piso: alcanza con regatones regulables o un taco de fieltro.', 'Agarrala del borde y hamacala. Si se mueven las patas contra la tapa, es una unión floja: seguí en el paso 3. Si está rígida y golpea una pata, pasá al 5.', 'Dala vuelta sobre una manta y ajustá todos los tornillos y tuercas, de a poco y en cruz.', 'Unión de madera encolada que se mueve: separala, raspá la cola vieja, poné cola nueva y apretala con prensa o soga retorcida 24 horas. Sobre cola vieja no pega.', 'Pata corta: apoyala en un lugar plano, y metele cartones finos debajo hasta que no baile. Ese espesor es lo que falta.', 'Suplementá esa pata con fieltro, goma o un regatón regulable. Es mejor que cortar las otras tres: cortando se termina con una mesa ratona.', 'Si falta mucho, revisá si la pata está vencida o torcida antes de suplementar.', 'Probala con peso, y volvé a ajustar los tornillos al mes.'],
    [['Regatones regulables', '1 juego de 4'], ['Fieltro autoadhesivo', '1 plancha'], ['Cola vinílica', '1, solo si es de madera encolada']], { h: ['Destornillador o llave Allen', 'Prensa o soga'], ojo: 'Silla con una pata rajada: no la uses hasta arreglarla. En mesa de vidrio, sacá primero la tapa entre dos.', llama: 'La pata está rajada a lo largo, o la mesa vale más que el arreglo: ahí conviene un carpintero.' })],
  ['volume-2', 'ruido ruidos rechina rechinar chilla cruje crujido vibra vibracion golpea piso cama madera bisagra silbido', t('r-ruido', 'Algo que rechina, cruje o vibra', '', 1, 30, 'Casi todo ruido es dos cosas que se rozan. Encontrar cuáles es el 90 % del trabajo.',
    ['Reproducilo: que alguien camine, abra o se siente mientras vos escuchás de cerca. Apretá con la mano en cada unión; donde se calla, es ahí.', 'Bisagras: sacá el perno, limpialo y poné lubricante siliconado o grasa. El aflojatodo solo limpia: a la semana chilla de nuevo.', 'Cama o silla: ajustá los tornillos. Si sigue, poné fieltro o cera de vela entre las maderas que se tocan.', 'Piso de madera: echá talco o grafito en la junta y pisá para que entre. Si la tabla se mueve, fijala con un tornillo fino hacia el tirante, después de ver que no pasen caños ni cables.', 'Ventanas y corredizas: aspirá el riel y poné lubricante siliconado, nunca aceite ni grasa, que juntan tierra.', 'Lavarropas que vibra: nivelalo con las patas y trabá las contratuercas. Si es nuevo, fijate que no le hayan quedado los tornillos de transporte.', 'Heladera que vibra: separala de la pared y nivelala.', 'Caño que golpea al cerrar una canilla: es golpe de ariete. Fijá el caño suelto con grampas y cerrá más despacio. Si sigue, un plomero le pone un amortiguador.', 'Ventilador de techo: cortá la térmica y ajustá aspas y soporte.'],
    [['Lubricante siliconado en aerosol', '1'], ['Fieltro autoadhesivo', '1 plancha'], ['Grafito o talco', '1']], { h: ['Destornillador', 'Llave ajustable', 'Nivel'],
      llama: 'Zumbido, chisporroteo o calor en un enchufe, tecla o tablero: cortá la llave general y llamá a un electricista. Silbido cerca de un artefacto de gas, con o sin olor: cerrá la llave, ventilá y llamá a un gasista. Crujidos nuevos en paredes o techo junto con grietas: arquitecto o ingeniero.' })],
  ['cloud-rain', 'humedad mancha moho hongos pared techo filtracion salitre', t('r-humedad', 'Humedad: ¿condensación, cimientos o filtración?', '', 1, 30, 'Cada una se arregla distinto. Pintar encima sin saber cuál es dura semanas.',
    ['Mirá dónde está y qué forma tiene, y comparala con la tabla.', 'Prueba del aluminio: secá la zona, pegá un cuadrado de 40 cm sellado en todo el borde y esperá 48 horas. Gotas del lado del ambiente: condensación. Mojado del lado de la pared: el agua viene del muro.', 'Prueba del medidor: cerrá todas las canillas. Si el medidor de agua se mueve, hay un caño roto.', 'Anotá cuándo empeora: con lluvia, con frío y ventanas cerradas, o siempre igual.', 'Con la causa clara, abrí la guía de condensación o la de cimientos. Si es techo o caño, arreglá eso primero.', 'Puede haber dos causas juntas. Si las pruebas no cierran, pagá un diagnóstico antes que una pintura.'],
    [['Papel de aluminio', '1'], ['Cinta de aluminio o de pintor', '1']], { ojo: 'Si el agua está cerca de luces o enchufes, cortá ese circuito.', tabla: [
      ['Condensación', 'Rincones fríos, techo, detrás de muebles, marcos de ventana. Puntos negros de moho. Empeora en invierno, sin ventilar.'],
      ['Cimientos', 'Desde el piso hacia arriba, en franja, casi siempre a menos de 1 metro. Salitre blanco, pintura y revoque que se caen. Está todo el año.'],
      ['Filtración', 'Mancha con borde marcado en techo o pared exterior. Aparece o crece después de llover.'],
      ['Caño roto', 'Mancha localizada cerca de baño o cocina. Crece sin que llueva, y el medidor se mueve.']] })],
  ['wind', 'humedad condensacion moho hongos vidrio empañado rincon negro ventilar', t('r-condensacion', 'Humedad por condensación', '', 1, 90, 'Es el vapor de la casa que se hace agua en la pared más fría. Se arregla con aire, no con pintura cara.',
    ['Ventilá 10 minutos, dos veces por día, con ventanas enfrentadas. También en invierno.', 'Cociná con tapa y extractor. Duchate con la puerta cerrada, y después ventilá el baño.', 'No seques ropa adentro sin una ventana abierta. Las estufas a gas sin salida al exterior largan mucho vapor, además de monóxido.', 'Separá los muebles 5 a 10 cm de las paredes que dan afuera.', 'Con guantes, barbijo y la ventana abierta, limpiá el moho con un producto antihongos. Dejá actuar según el envase, enjuagá y secá bien. No lo cepilles en seco: desparrama las esporas.', 'Cuando esté seco, pintá con látex antihongos si quedó mancha.', 'Medí con un higrómetro: lo sano es entre 40 y 60 %. Si no bajás de 65 %, sumá un extractor o un deshumidificador.', 'Si vuelve siempre en la misma pared, le falta aislación: consultá por un revestimiento térmico.'],
    [['Limpiador antihongos', '1'], ['Higrómetro', '1'], ['Látex antihongos', '1 L']], { h: ['Guantes', 'Barbijo', 'Antiparras'], ojo: 'No mezcles lavandina con detergente amoniacal, vinagre ni otro limpiador: larga gas tóxico. Nunca tapes una rejilla de ventilación de gas para que no entre frío.' })],
  ['arrow-up-from-line', 'humedad cimientos ascendente salitre zocalo revoque piso capa aisladora', t('r-cimientos', 'Humedad de cimientos', '', 4, 60, 'El agua sube del suelo por la pared porque falta o falló la capa aisladora. No se arregla con pintura antihumedad: la tapa unos meses y después sale más arriba.',
    ['Descartá primero un caño roto con la prueba del medidor, y un desagüe o cantero que moje la pared desde afuera. Eso lo resolvés vos.', 'Mirá afuera: la tierra o la vereda no tienen que estar más altas que el piso de adentro.', 'Pedí al menos dos diagnósticos, con medición de humedad a distintas alturas.', 'Las soluciones de fondo son rehacer la capa aisladora por tramos, o inyectar una barrera química en la base. Preguntá cuál, por qué, y qué garantía escrita dan.', 'Después hay que picar el revoque con salitre hasta medio metro por encima de la marca, y rehacerlo con hidrófugo.', 'Dejá secar la pared antes de pintar: lleva meses. Usá pintura que respire, a la cal o al silicato, y no un látex plástico.', 'Mientras tanto: cepillá el salitre, separá los muebles y no pongas zócalos ni revestimientos que lo escondan.'],
    [['Cepillo de cerda dura', '1'], ['Pintura a la cal o al silicato', 'al final, según m²']], { ojo: 'Desconfiá de quien ofrece pintura o un aparato enchufado como solución única. Si hay enchufes en la zona mojada, cortá ese circuito.' })],
  ['door-open', 'puerta roza traba arrastra no cierra bisagra chilla golpea ajustar placard corrediza', t('r-puerta', 'Ajustar una puerta que roza o no cierra', '', 2, 45, 'Probá tornillos antes que cepillo: casi siempre se cayó, no se hinchó.',
    ['Cerrala despacio y mirá dónde toca. Marcá con lápiz, o pasá un papel por el borde: donde se traba, roza.', 'Roza arriba del lado del picaporte: se venció la bisagra de arriba. Calzá la puerta con una cuña abajo y ajustá sus tornillos.', 'Si el tornillo gira en falso, rellená el agujero con palillos y cola, dejá secar y volvé a atornillar. O poné uno más largo, que llegue a la pared.', 'Si sigue rozando abajo, poné un cartón fino detrás de la bisagra de abajo: la levanta de ese lado.', 'Cierra pero no traba: pintá el pestillo con lápiz, cerrá y mirá dónde marca en la chapita del marco. Corré la chapita o agrandá apenas el agujero con lima.', 'Chilla: sacá el perno de la bisagra, limpialo y ponele lubricante. No uses aceite de cocina.', 'Corrediza o placard: aspirá el riel y ajustá el tornillo de las ruedas de abajo, que sube o baja la hoja.', 'Recién al final, y solo si roza con las bisagras firmes, lijá o cepillá esa zona de a poco. Sellá la madera, o se vuelve a hinchar.', 'Si se atascó solo en días húmedos, esperá a que se seque antes de cepillar: después queda con luz.'],
    [['Cola vinílica', '1'], ['Tornillos para bisagra', '1 juego, más largos'], ['Lubricante en aerosol', '1'], ['Lija grano 80', '2 hojas']], { h: ['Destornillador', 'Cuña de madera', 'Lima', 'Cepillo de carpintero'], ojo: 'Puerta pesada o de vidrio: entre dos. Las cortafuego y las blindadas no se cepillan ni se tocan.' })],
  ['door-closed', 'alacena alacenas puerta mueble cocina bajomesada placard torcida desalineada bisagra cazoleta cajon ajustar', t('r-alacena', 'Alinear puertas de alacena y bajomesada', '', 1, 30, 'Las bisagras de cazoleta tienen tornillos para eso: no hay que sacar la puerta.',
    ['Abrí la puerta y mirá la bisagra: suele tener dos tornillos en el brazo y dos más que la fijan al mueble.', 'Ajustá primero los que fijan la base. Muchas veces ya con eso alcanza.', 'Más a la izquierda o a la derecha: el tornillo de adelante, el más cercano a la puerta. Si está torcida, girá uno en la bisagra de arriba y al revés en la de abajo.', 'Más adentro o más afuera, si no apoya bien: el tornillo de atrás del brazo. En algunas se afloja, se corre y se aprieta.', 'Más arriba o más abajo: aflojá los dos de la base, corré la puerta y apretá. Que alguien la sostenga.', 'De a media vuelta, cerrando y mirando cada vez. Con dos puertas, alineá primero una con el mueble y después la otra con esa.', 'Se salió el tornillo del aglomerado: rellená con palillos y cola, o usá una placa de reparación para bisagras.', 'Si golpea al cerrar, pegá topes de goma o sumá un freno. Si la bisagra está floja o rota, cambiala por una de la misma medida de cazoleta: la común es de 35 mm.'],
    [['Bisagra cazoleta 35 mm', '1 par, solo si está rota'], ['Placa de reparación para bisagra', '1 por bisagra vencida'], ['Topes de goma autoadhesivos', '1 plancha']], { h: ['Destornillador Phillips', 'Nivel'], ojo: 'Antes de irte, tirá del mueble alto con la mano: si se mueve de la pared, vacialo y refijalo antes de alinear nada.' })],
  ['pipette', 'silicona negra bañera mampara despegada moho junta', t('r-silicona', 'Cambiar la silicona', '', 2, 60, 'Sobre silicona vieja, la nueva no pega.',
    ['Cortá y sacá toda la vieja con trincheta y raspador.', 'Limpiá con alcohol y secá bien.', 'Poné cinta de pintor a ambos lados.', 'Aplicá un cordón continuo y alisá con el dedo mojado en agua jabonosa.', 'Sacá la cinta enseguida y no mojes por 24 horas.'],
    [['Silicona sanitaria antihongos', '1 cartucho'], ['Cinta de pintor', '1 rollo'], ['Alcohol isopropílico', '1']], { h: ['Trincheta', 'Pistola aplicadora'] })],
  ['wind', 'aire acondicionado gotea no enfria adentro split agua', t('r-aire', 'Aire que gotea o enfría poco', '', 2, 40, 'Empezá por filtros y desagüe: es lo más común.',
    ['Apagalo y cortá la corriente.', 'Lavá los filtros y dejalos secar.', 'Buscá la manguera de desagüe afuera: que no esté doblada ni tapada.', 'Aspirá la punta con aspiradora de líquidos para destaparla.', 'Si forma hielo o sigue sin enfriar, llamá a un técnico.'],
    [], { h: ['Aspiradora de líquidos', 'Trapo'] })],
  ['washing-machine', 'lavarropas desagota centrifuga agua tambor lleno queda', t('r-lavarropas', 'Lavarropas que no desagota o no centrifuga', '', 1, 40, 'Lo más común es el filtro tapado. Si no saca el agua, tampoco centrifuga.',
    ['Desenchufalo y esperá a que el agua esté fría.', 'Mirá que la manguera de desagüe no esté doblada ni tapada.', 'Abrí el filtro de a poco, con bandeja y trapos, y sacá lo que haya.', 'Repartí la ropa: con poca carga o desbalanceada, muchos no centrifugan.', 'Probá un ciclo de desagote. Si la bomba zumba y no saca agua, o no suena, es la bomba: service.'],
    [['Bomba de desagote para lavarropas', '1, solo si falla']], { h: ['Bandeja', 'Trapos'] })],
  ['refrigerator', 'heladera freezer no enfria agua abajo pierde hielo', t('r-heladera', 'Heladera que no enfría o junta agua', '', 1, 45, 'Antes del service, descartá suciedad, burletes y desagüe.',
    ['Controlá que el termostato no se haya movido y que haya aire atrás.', 'Desenchufala y aspirá la rejilla del condensador.', 'Probá el burlete con un papel: tiene que ofrecer resistencia.', 'Si hay agua abajo de los cajones, destapá el orificio de desagüe del fondo con agua tibia y un alambre forrado.', 'Si hay hielo en la pared del fondo, descongelala 24 horas.', 'Si el motor no arranca o sigue igual, técnico.'],
    [['Burlete para heladera', '1, según modelo, solo si no cierra']], { h: ['Aspiradora', 'Trapos'] })],
  ['cylinder', 'termotanque electrico agua caliente fria no calienta', t('r-termotanque', 'Termotanque eléctrico sin agua caliente', '', 3, 60, 'Puede ser la térmica, el termostato o la resistencia.',
    ['Fijate si saltó la térmica. Si vuelve a saltar, no insistas: electricista.', 'Controlá la perilla de temperatura.', 'Esperá: después de vaciarse puede tardar más de una hora.', 'Con la térmica cortada, buscá el botón de rearme del termostato en el manual.', 'Cambiar la resistencia exige cortar la corriente, comprobar que no hay tensión, vaciarlo y cambiar la junta. Si no lo hiciste antes, contratá.'],
    [['Resistencia para termotanque', '1, según modelo'], ['Junta para termotanque', '1, según modelo']], { h: ['Buscapolo', 'Multímetro', 'Manguera'], ojo: 'Agua y 220 V. Este paso a paso es solo para termotanques eléctricos: si es a gas, gasista.' })],
  ['flame', 'calefon calefactor termotanque gas no enciende prende piloto apaga', t('r-piloto', 'Calefón o calefactor a gas que no enciende', '', 4, 15, 'Hay tres cosas para mirar. El resto es de gasista.',
    ['Si hay olor a gas, no sigas: cerrá la llave, ventilá, no toques interruptores y llamá desde afuera.', 'Fijate si las hornallas prenden: así sabés si hay gas.', 'Si usa pilas para la chispa, cambialas.', 'Seguí el encendido del manual una vez. Si no prende, esperá 5 minutos con la perilla cerrada antes de repetir, para que se vaya el gas. Si el piloto no queda prendido, llamá a un gasista matriculado.', 'Contale al gasista qué probaste y pedí presupuesto antes de que lo abra.'],
    [['Pilas para encendido', '2, según modelo']], { ojo: 'No desarmes, no puentees la válvula de seguridad y no tapes ventilaciones.', urge: true })],
  ['wind', 'aire acondicionado split no enciende prende control remoto', t('r-airenoprende', 'Aire que no enciende', '', 1, 15, 'Muchas veces es el control o la térmica.',
    ['Cambiá las pilas del control.', 'Mirá el emisor con la cámara del celular mientras apretás un botón: tiene que verse una luz.', 'Probá el botón manual del equipo, debajo de la tapa.', 'Revisá la térmica de ese circuito.', 'Controlá modo y temperatura, y esperá 5 minutos: el compresor arranca con demora.', 'Si titila un código, buscalo en el manual y pasáselo al técnico.'],
    [['Pilas AAA', '2'], ['Control remoto universal para aire', '1, solo si falla']])],
  ['utensils', 'lavavajillas lava mal sucio platos restos', t('r-lavavajillas', 'Lavavajillas que lava mal', '', 1, 30, 'Filtro, brazos y carga explican casi todo.',
    ['Limpiá el filtro bajo la canilla.', 'Destapá los orificios de los brazos y comprobá que giren sin chocar.', 'Reponé sal y abrillantador.', 'No encimes platos y sacá los restos antes de cargar.', 'Corré un ciclo vacío y caliente con limpiador.'],
    [['Limpiador para lavavajillas', '1'], ['Sal para lavavajillas', '1']])],
  ['cooking-pot', 'hornalla cocina anafe no prende enciende chispa quemador', t('r-hornalla', 'Hornalla que no prende', '', 1, 25, 'Suele estar húmeda, tapada o mal apoyada.',
    ['Cerrá la llave de esa hornalla y esperá a que se enfríe.', 'Sacá la tapa y el quemador, lavalos y destapá los orificios con un alfiler.', 'Secá todo, incluida la bujía, y limpiala con un cepillo suave.', 'Armá con la tapa bien centrada.', 'Si no hay chispa en ninguna, mirá pilas o enchufe. Si no sale gas en una sola, gasista.'],
    [], { h: ['Alfiler', 'Cepillo de dientes'], ojo: 'Si sentís olor a gas que no se va: cerrá la llave general, ventilá y no enciendas nada.' })],
  ['car', 'auto coche no arranca bateria puentear cables', t('r-auto', 'Auto que no arranca por batería', '', 2, 20, 'Si las luces están flojas y hace «clic», casi seguro es la batería.',
    ['Acercá otro auto de 12 V sin que se toquen, los dos apagados.', 'Cable rojo: positivo de la descargada, después positivo de la buena.', 'Cable negro: negativo de la buena, y la otra punta a un metal sin pintar del motor descargado, lejos de la batería.', 'Encendé el auto bueno, esperá 5 minutos y probá el otro.', 'Sacá los cables en orden inverso y manejá al menos 30 minutos.', 'Si vuelve a pasar, hacé medir batería y alternador antes de comprar.'],
    [['Cables para puentear batería', '1 juego']], { ojo: 'Invertir los cables quema la electrónica. Si la batería está hinchada, rota o congelada, no lo intentes. En híbridos y eléctricos, seguí solo el manual.' })],
  ['leaf', 'planta hojas amarillas amarilla marchita caidas seca triste muere', t('r-amarilla', 'Planta amarilla o decaída', '', 1, 20, 'Lo más común es exceso de riego.',
    ['Tocá la tierra a 3 cm. Mojada y con mal olor: exceso de agua. Seca y despegada de la maceta: falta.', 'Exceso: dejá de regar, vaciá el plato y, si no mejora, sacala y cortá las raíces negras y blandas.', 'Falta: sumergí la maceta 15 minutos y dejá escurrir.', 'Amarillas con nervaduras verdes: le falta hierro, frecuente en cítricos y jazmines.', 'Puntas marrones: aire seco, exceso de fertilizante o sales.', 'Cambiá una sola cosa por vez y esperá dos semanas.'],
    [['Quelato de hierro', '1, solo con nervaduras verdes'], ['Sustrato para macetas', '1 bolsa, si hay raíces podridas']])],
  ['bug', 'bichos planta pulgon pulgones cochinilla hojas pegajosas arañuela mosca blanca hormigas plaga hongos manchas', t('r-plaga', 'Bichos u hongos en las plantas', '', 1, 30, 'Empezá por lo menos tóxico: alcanza la mayoría de las veces.',
    ['Separá la planta de las demás.', 'Pulgones: sacalos con un chorro de agua.', 'Cochinilla: pasale un hisopo con alcohol.', 'Repetí jabón potásico cada 5 a 7 días, tres veces, al atardecer y también bajo la hoja.', 'Polvo blanco o manchas: sacá esas hojas, dale aire y no mojes el follaje. Si avanza, fungicida.', 'Si hay hormigas, controlalas también: protegen a los pulgones.'],
    [['Jabón potásico', '1'], ['Pulverizador', '1'], ['Fungicida para plantas', '1, solo si hay hongos']], { h: ['Guantes'], ojo: 'No apliques en flor, por las abejas, ni a pleno sol. En comestibles, respetá los días de espera de la etiqueta.' })],
  ['sprout', 'cesped pasto seco manchas amarillo pelado claros jardin', t('r-cesped', 'Césped seco o con manchas', '', 1, 40, 'El patrón de la mancha dice la causa.',
    ['Manchas chicas y redondas, con borde verde fuerte: suele ser orina de perro. Regá mucho ese lugar.', 'Se levanta como una alfombra: buscá gusanos blancos en la raíz.', 'Círculos que crecen con humedad: hongos. Regá menos y de mañana.', 'Parejo y amarillento: falta agua, fertilizante o lo cortaste muy bajo.', 'Corregí la causa y resembrá en otoño o primavera.'],
    [['Semillas de césped', 'según m²']], { h: ['Pala chica', 'Rastrillo'] })],
  // Instalar y mejorar: los id empiezan con "i-".
  ['refrigerator', 'burlete cinta goma puerta heladera freezer cambiar iman no cierra', t('i-burlete', 'Cambiar el burlete de la heladera', '', 2, 60, 'Es la cinta de goma con imán que rodea la puerta. Si no sella, el motor no para nunca.',
    ['Probá antes: cerrá la puerta con un papel atrapado. Si sale sin esfuerzo en algún tramo, no sella ahí.', 'Lavalo con agua tibia y detergente. Si está deformado pero sano, calentalo con secador a baja temperatura y dale forma con la mano: a veces alcanza.', 'Para cambiarlo, buscá el modelo en la etiqueta interna y medí alto y ancho de la puerta.', 'Desenchufá la heladera. Mirá cómo va sujeto: a presión en una ranura, o con tornillos debajo del labio de goma.', 'Sacalo empezando por una esquina. Si lleva tornillos, aflojalos sin sacarlos del todo.', 'Dejá el nuevo en agua tibia unos minutos para que se estire, y secalo.', 'Colocá primero las cuatro esquinas, después el centro de cada lado, y recién ahí el resto.', 'Repetí la prueba del papel en todo el borde. Un tramo abierto se corrige con secador.'],
    [['Burlete para heladera', '1, según modelo']], { h: ['Destornillador', 'Secador de pelo', 'Cinta métrica'], ojo: 'Desenchufada durante todo el trabajo. No pegues el burlete con adhesivo instantáneo.' })],
  ['zap', 'colores color cable cables fase vivo neutro tierra celeste marron electricidad precauciones seguridad norma', t('i-colores', 'Colores de cables y precauciones', '', 1, 10, 'En Argentina los fija la reglamentación AEA 90364. Sirven para orientarte, no para confiar: en casas viejas o mal hechas, cualquier color puede tener tensión.',
    ['Antes de tocar: cortá la llave general, no solo la tecla. La tecla puede cortar el neutro y dejar tensión en la lámpara.', 'Avisá en casa y poné un cartel o cinta en la llave, para que nadie la levante.', 'Probá el buscapolo en un enchufe que ande, cortá, y comprobá después cada cable que vas a tocar.', 'Manos secas, calzado con suela de goma, escalera de madera o fibra y nunca de aluminio.', 'Sacá una foto antes de desconectar nada.', 'Que no quede cobre a la vista fuera del borne. Los empalmes, con bornera o conector y dentro de una caja: nunca en el caño ni solo con cinta.', 'Respetá la sección: 1,5 mm² como mínimo para luces y 2,5 mm² para enchufes. La térmica protege al cable, así que no pongas una más grande.', 'Probá el disyuntor todos los meses con el botón Test. Si no tenés disyuntor o puesta a tierra, eso va antes que cualquier otra mejora.', 'Llamá a un electricista matriculado si hay que abrir el tablero, si los colores no coinciden, si ves cables de tela o aluminio, o si algo huele a quemado.'],
    [['Buscapolo', '1'], ['Conectores para empalme', '1 juego'], ['Cinta aisladora', '1']], { ojo: 'Si alguien queda pegado, no lo toques: cortá la llave general y llamá a emergencias.', tabla: [
      ['Verde y amarillo', 'Tierra. Solo tierra, nunca otra cosa.', 'linear-gradient(135deg,#2f9e44 50%,#ffd426 50%)'],
      ['Celeste', 'Neutro.', '#5bb8f0'],
      ['Marrón', 'Fase (vivo). La habitual en una casa.', '#7a4a21'],
      ['Negro', 'Fase. Segunda, en trifásica.', '#111'],
      ['Rojo', 'Fase. Tercera, en trifásica.', '#c4261d'],
      ['Blanco u otro', 'Retorno de la tecla a la luz. Con la luz prendida tiene tensión.', '#fff']] })],
  ['plug', 'zapatilla alargue prolongador enchufe nuevo sobrecarga triple adaptador instalar tomacorriente', t('i-zapatilla', '¿Zapatilla o enchufe nuevo?', '', 1, 15, 'La zapatilla suma lugares, no potencia: todo pasa por un solo enchufe de la pared.',
    ['Sirve para poco consumo: tele, router, computadora, cargadores, lámparas.', 'No sirve para heladera, freezer, lavarropas, aire, microondas, horno, pava, termotanque ni estufa. Cada uno va directo a la pared.', 'Hacé la cuenta: sumá los watts de las etiquetas. Un enchufe común de 10 A da hasta 2200 W entre todo; no pases de 1800 W si queda prendido horas.', 'Elegila con pata de tierra, corte térmico y sello de seguridad eléctrica. Que diga «protección contra sobretensión» solo si trae ese componente: no toda zapatilla lo tiene.', 'Una sola por enchufe, a la vista, sin tapar y nunca enchufada en otra.', 'Si vive ahí hace meses o le falta lugar a un aparato grande, ya no es una zapatilla lo que necesitás: pedí un enchufe nuevo.', 'Qué pedirle al electricista: enchufes de 10 A con cable de 2,5 mm² y tierra; de 20 A y circuito propio para aire, horno o termotanque; térmica acorde al cable y disyuntor de 30 mA.'],
    [['Zapatilla con tierra y corte térmico', '1, sello de seguridad eléctrica']], { ojo: 'No cortes la pata de tierra ni uses adaptadores que la anulen: es la que te salva si hay una fuga.' })],
  ['spline', 'pasacables cinta pasar cable cañeria corrugado instalar tirar', t('i-pasacables', 'Pasar un cable con cinta pasacables', '', 3, 90, 'Para red o antena podés hacerlo vos. Para 220 V, que lo haga o lo controle un electricista.',
    ['Cortá la llave general y comprobá con buscapolo en las dos cajas: por el mismo caño puede haber cables con tensión.', 'Destapá las dos cajas y confirmá que es el mismo caño y que hay lugar. Si ya está lleno, no fuerces.', 'Entrá la cinta por el extremo más fácil, de a tramos cortos. Si se traba, retrocedé un poco, girá y volvé a empujar.', 'Cuando asome, pelá la punta del cable, enganchala en el ojal, doblala y encintá en forma de cono, sin bulto.', 'Entre dos: uno tira parejo y el otro guía el cable para que entre derecho. En caños largos usá lubricante para cables, nunca grasa ni detergente.', 'Dejá 15 cm de sobra en cada caja.', 'Cable de red: no lo dobles en ángulo cerrado y probalo antes de tapar.', 'Nunca empalmes dentro del caño: los empalmes van siempre en una caja.'],
    [['Cinta pasacables', '1 de 10 a 15 m'], ['Cinta aisladora', '1'], ['Lubricante para cables', '1, en tramos largos'], ['Cable de red Cat 6', 'medida más 1 m']], { h: ['Buscapolo', 'Destornillador aislado', 'Alicate'], ojo: 'La red y los 220 V no comparten caño. Con la llave general cortada, avisá en casa para que nadie la levante.' })],
  ['tv', 'hdmi tele television pantalla sin señal imagen sonido control remoto cec consola barra', t('i-hdmi', 'HDMI: que ande y se maneje con un solo control', '', 1, 20, 'La mitad de los «no anda» son la entrada equivocada o un cable flojo. Y con una opción del menú, un control maneja todo.',
    ['Sin señal: elegí con el botón «Input» o «Source» la entrada donde está enchufado. Mirá el número al lado del conector.', 'Apagá los dos aparatos, desenchufá el cable de ambos lados y volvé a ponerlo hasta el fondo.', 'Probá otra entrada y después otro cable. Así sabés si falla el cable, el puerto o el aparato.', 'Un solo control: activá HDMI-CEC en el menú de la tele y en cada aparato. Cada marca le pone otro nombre: Anynet+ en Samsung, Simplink en LG, Bravia Sync en Sony, EasyLink en Philips.', 'Barra de sonido: conectala en la entrada que dice ARC o eARC y elegí ese audio en la tele.', 'Qué cable comprar: «Premium High Speed» para 4K a 60 Hz, y «Ultra High Speed» para consolas a 120 Hz. Si cumple eso, pagar de más no mejora la imagen.', 'Hasta 5 metros, un cable común de calidad. Más largo, uno activo u óptico, que tiene un sentido: mirá la flecha.', 'Mirá los puertos: pines doblados o conector flojo se arreglan en un técnico. No hagas palanca con el cable.'],
    [['Cable HDMI', '1, medida justa'], ['Adaptador HDMI en ángulo', '1, si la tele va contra la pared']], { ojo: 'Conectá y desconectá con los aparatos apagados.' })],
  ['cable', 'ordenar cables organizar cablecanal precinto escritorio tele manejo', t('i-cables', 'Ordenar los cables', '', 1, 60, 'Menos tierra, menos tropezones y sabés qué desenchufar cuando algo falla.',
    ['Desenchufá todo y sacá los cables que no van a ningún lado. Suelen ser varios.', 'Etiquetá cada uno en las dos puntas: cinta de papel y birome alcanzan.', 'Separá los de corriente de los de datos y audio. Si se cruzan, que sea en ángulo recto.', 'Acortá el sobrante en un ocho flojo con velcro. Enrollado apretado y en uso, un cable de corriente calienta.', 'Usá velcro y no precintos plásticos: se abre cuando cambiás algo y no marca el cable.', 'Fijá la zapatilla debajo del escritorio o detrás del mueble, con ventilación, a la vista y sin tocar el piso.', 'Por la pared, cablecanal: medí, limpiá con alcohol, pegalo y dejalo un día antes de cargarlo.', 'Detrás de la tele, dejá una vuelta de sobra para poder moverla.', 'Nunca pases un cable común de 220 V o un alargue por adentro de la pared, bajo una alfombra ni por una puerta.'],
    [['Velcro para cables', '1 rollo'], ['Cablecanal autoadhesivo', 'según metros'], ['Etiquetas', '1']], { h: ['Tijera', 'Cinta métrica', 'Alcohol'] })],
  ['router', 'wifi mesh señal internet lento no llega repetidor router instalar', t('i-mesh', 'Instalar wifi mesh', '', 2, 60, 'Varios equipos hacen una sola red y el celular pasa de uno a otro. Un repetidor barato suele cortar la velocidad a la mitad.',
    ['Medí la velocidad al lado del router. Si ahí ya es mala, el mesh no la arregla: reclamá al proveedor.', 'Probá primero mover el router al centro de la casa y en alto. Es gratis.', 'Calculá: dos equipos para un departamento grande o una casa chica; tres para dos plantas o paredes gruesas.', 'Conectá el equipo principal al módem con cable de red y configuralo desde su app.', 'Poné el segundo a mitad de camino hacia la zona sin señal, no adentro de ella: tiene que recibir bien para poder repetir.', 'Si podés, unilos con cable de red. Rinde mucho más que por aire.', 'Pedí al proveedor que pase su módem a modo puente, o dejá el mesh en «punto de acceso». Si no, quedan dos redes peleándose.', 'Apagá el wifi del módem viejo. Usá el mismo nombre y clave de antes: así no reconectás aparato por aparato.', 'Recorré la casa midiendo y corregí la ubicación.'],
    [['Kit wifi mesh', '2 o 3 equipos'], ['Cable de red Cat 6', 'según distancia']], { h: ['Celular con app de medición'] })],
  ['lightbulb', 'lampara luz foco inteligente wifi smart instalar led', t('i-luz', 'Poner lámparas inteligentes', '', 1, 20, 'La forma más fácil de empezar: se enrosca y listo. Pero la tecla de la pared tiene que quedar siempre prendida.',
    ['Mirá la rosca de la lámpara vieja: E27 es la común, GU10 la de dos patas de los spots.', 'Cortá la térmica de luces, esperá a que se enfríe y cambiala.', 'Conectá el celular a la red de 2,4 GHz: casi ninguna usa la de 5 GHz.', 'Agregala desde la app. Si no la encuentra, prendé y apagá la cantidad de veces que diga el manual hasta que titile.', 'Ponele nombre por ambiente y sumala a tu asistente.', 'No la uses con un regulador de pared: titila y se quema.', 'Si varias personas usan la tecla, conviene una tecla inteligente en vez de la lámpara.'],
    [['Lámpara inteligente wifi', '1, misma rosca']], { ojo: 'En plafones cerrados o exteriores, que el envase diga que sirve ahí: el calor o el agua la arruinan.' })],
  ['plug', 'enchufe inteligente wifi smart toma programar consumo instalar', t('i-enchufe', 'Usar enchufes inteligentes', '', 1, 15, 'Programan y miden consumo sin tocar la instalación.',
    ['Mirá los amperes: la mayoría es de 10 A, hasta 2200 W. Comparalo con la etiqueta del aparato.', 'Enchufalo directo a la pared, no en una zapatilla.', 'Conectá el celular a la red de 2,4 GHz y agregalo desde la app.', 'Elegí qué pasa después de un corte de luz: que quede apagado es lo más seguro.', 'Aprovechalo en lámparas, ventilador, cafetera, carga de batería, o para medir cuánto gasta algo.', 'Tocalo después de una hora de uso: si quema, sacalo.'],
    [['Enchufe inteligente wifi', '1, con sello de seguridad eléctrica']], { ojo: 'Nunca para estufas, planchas ni nada que caliente y se prenda sin nadie en casa. Tampoco heladera ni equipos médicos.' })],
  ['wifi', 'tecla interruptor inteligente wifi smart luz pared neutro instalar', t('i-tecla', 'Cambiar una tecla por una inteligente', '', 4, 60, 'Prende la luz desde la pared y desde el celular. Depende de si llega el neutro a la caja.',
    ['Antes de comprar, que el electricista mire la caja: muchas instalaciones viejas no tienen neutro en la tecla.', 'Sin neutro, comprá un modelo que diga «sin neutro» y respetá la carga mínima que pide.', 'Medí profundidad y formato de la caja: las teclas de 10 × 5 cm son las comunes acá, y muchas importadas son cuadradas.', 'Si es luz combinada, prendida desde dos lugares, tiene que decirlo el modelo.', 'Que el electricista corte la general, saque una foto, identifique fase, neutro y retorno, y conecte según el plano.', 'Probá la tecla a mano antes de cerrar la caja, y después sumala a la app en la red de 2,4 GHz.'],
    [['Tecla inteligente wifi', '1, con o sin neutro según la caja']], { ojo: 'No uses la tierra como neutro aunque «ande»: deja con tensión la carcasa de los aparatos.' })],
].map(([i, k, r]) => ({ ...r, i, k }));

// Listas por ocasión. El texto de cada punto es su identificador: si cambia, se destilda.
const LISTAS = [
  { id: 'viaje', n: 'Antes de irte de viaje', i: 'luggage', p: ['Cerrar la llave general de agua', 'Cerrar la llave de gas', 'Desenchufar todo menos la heladera', 'Sacar la basura y la comida que se vence', 'Trabar ventanas, persianas y puertas', 'Probar la alarma y las cámaras', 'Vaciar recipientes con agua en patio y balcón', 'Dejar resueltas plantas y mascotas', 'Dejar llaves y teléfonos a alguien de confianza', 'Pagar o programar lo que vence mientras no estás'] },
  { id: 'invierno', n: 'Antes del invierno', i: 'thermometer-snowflake', p: ['Service de gasista a calefactores, calefón o caldera', 'Probar los detectores de monóxido y humo', 'Comprobar que las rejillas de ventilación estén libres', 'Limpiar canaletas y rejillas del techo', 'Revisar membrana, tejas y grietas', 'Cambiar burletes gastados', 'Purgar los radiadores', 'Aislar los caños expuestos, si hay heladas', 'Tapar o tratar la pileta'] },
  { id: 'verano', n: 'Antes del verano', i: 'sun', p: ['Lavar los filtros del aire y pedir el service', 'Limpiar y ajustar los ventiladores', 'Revisar mosquiteros', 'Vaciar recipientes con agua', 'Limpiar los burletes y el condensador de la heladera', 'Limpiar el tanque de agua', 'Poner a punto la pileta y su cerco', 'Revisar el riego'] },
  { id: 'mudanza', n: 'Al mudarte', i: 'package-open', p: ['Ubicar las llaves de agua, gas y luz', 'Cambiar la combinación de las cerraduras', 'Probar el disyuntor', 'Hacer revisar la instalación de gas', 'Limpiar el tanque de agua', 'Poner detectores de humo y monóxido, y matafuego', 'Buscar humedad y pérdidas antes de poner los muebles', 'Pasar los servicios a tu nombre', 'Guardar manuales y garantías', 'Cargar los elementos en esta app'] },
  { id: 'alquiler', n: 'Al recibir un alquiler', i: 'key-round', p: ['Sacar fotos y videos con fecha de cada ambiente', 'Abrir todas las canillas y tirar todas las cadenas', 'Probar cada enchufe, luz y el disyuntor', 'Encender cocina, calefón, calefactores y aire', 'Abrir y cerrar todas las ventanas, persianas y puertas', 'Buscar humedad en techos, zócalos y placares', 'Anotar los medidores de luz, gas y agua', 'Hacer un inventario del estado y que lo firmen las dos partes', 'Pedir copia de todas las llaves', 'Acordar por escrito qué arregla cada parte'] },
];

// Cuándo parar y contratar. Va antes de los pasos. Las guías profesionales no lo llevan.
const LLAMA = {
  // Agua y desagües
  'griferia.sarro': 'Después de limpiar sigue saliendo poca agua en toda la casa, o el agua sale marrón: es la cañería o el tanque.',
  'inodoro.perdida': 'La mancha está en el piso alrededor del inodoro y no adentro: pierde la junta o el caño.',
  'desagues.limpiar': 'Se tapan varios desagües a la vez, o vuelve el olor a cloaca aunque estén limpios.',
  'tanque.limpiar': 'El tanque está rajado, no tiene tapa firme, o hay que subir a un lugar sin baranda. En un edificio lo hace una empresa habilitada.',
  'lavarropas.mangueras': 'La llave de paso no cierra del todo, gira en falso o gotea: cambiarla es de plomero.',
  'cloaca.tapas': 'La cámara está llena y no baja, la tapa se hunde al pisarla, o hay que entrar para llegar al problema.',
  'pileta.filtro': 'El manómetro no baja después de retrolavar, o la bomba hace ruido, pierde agua o te da cosquilleo: cortá la térmica.',
  'r-canilla': 'La llave de paso no corta el agua, el asiento está comido, o la pared se humedece: la pérdida está en el caño.',
  'r-inodoro': 'Cambiaste el mecanismo y sigue perdiendo, la mochila está rajada, o se mueve el inodoro.',
  'r-tapado': 'Se tapa otra vez en pocos días, se tapan varios a la vez, o ya echaste químico: avisalo antes de que alguien lo abra.',
  'r-destapar': 'Tres intentos sin cambio, sube agua por la rejilla al tirar la cadena, o cayó algo duro.',
  'r-cloaca': 'No cedió en media hora, volvió en pocos días, o hay que entrar a la cámara. Eso no lo hace nadie sin equipo.',
  'r-silicona': 'Detrás hay azulejos flojos, revoque blando o la mampara se mueve: el agua ya pasó y hay que ver el fondo.',
  // Gas
  'cocina.quemadores': 'La llama sigue amarilla o despareja después de limpiar, o hay olor a gas: cerrá la llave, ventilá y llamá a un gasista.',
  'caldera.purgar': 'La presión baja cada pocos días, no llega al valor del manual, o tira agua la válvula: servicio técnico.',
  'termotanque.purgar': 'La válvula está dura o empieza a gotear, sale agua con mucho óxido, o el tanque pierde. Si es a gas y no te animás a encenderlo de nuevo, gasista.',
  'secarropas.conducto': 'Es a gas, el conducto está aplastado dentro de la pared, o hay marcas de quemado.',
  'r-hornalla': 'La llama es amarilla, la perilla gira en falso, no sale gas en una sola hornalla, o el olor a gas no se va.',
  // Electricidad
  'tablero.disyuntor': 'No salta al apretar Test, salta y no se puede volver a subir, o no tenés disyuntor. Es urgente: sin eso no estás protegido.',
  'ventilador.limpiar': 'El soporte se mueve en el techo, el motor zumba o huele a quemado, o parpadea la luz.',
  'zapatillas.control': 'El enchufe de la pared está caliente, flojo o marrón, o saltan las térmicas seguido: no es la zapatilla, es la instalación.',
  'generador.probar': 'Querés conectarlo a la casa: hace falta una llave conmutadora. También si pierde combustible o arranca y se apaga.',
  'bomba.control': 'Te da cosquilleo, salta el disyuntor, o arranca y para sin nadie usando agua.',
  'porton.lubricar': 'La fotocélula no lo frena, el portón cae solo al destrabarlo, o hay un resorte o cable cortado. No lo uses hasta arreglarlo.',
  'solar.limpiar': 'Hay que caminar por el techo, ves un vidrio roto o un cable pelado, o la generación no se recupera después de limpiar.',
  'r-termica': 'Salta sin nada enchufado, hay olor a quemado, la llave está caliente, o salta el disyuntor cuando llueve.',
  'r-toma': 'Los cables están negros, duros, son de tela o de aluminio, no hay cable de tierra, o el buscapolo marca con la general cortada.',
  'r-termotanque': 'La térmica vuelve a saltar, el agua da cosquilleo o el tanque pierde. Tampoco cambies la resistencia si nunca comprobaste ausencia de tensión.',
  'i-colores': 'Hay que abrir el tablero, los colores no coinciden, o ves cables de tela o aluminio.',
  'i-zapatilla': 'Necesitás un enchufe nuevo, un circuito propio, o tus enchufes no tienen tierra.',
  'i-pasacables': 'Es un cable de 220 V, el caño está lleno o tapado, o el buscapolo marca con la general cortada.',
  'i-luz': 'El portalámparas está quemado, flojo o tiene tensión con la tecla apagada, o la luz sigue titilando con otra lámpara.',
  'i-enchufe': 'El enchufe de la pared está flojo o se calienta, o el aparato pasa de 10 A: necesita su propio circuito.',
  // Aparatos
  'r-aire': 'Forma hielo, no enfría con los filtros limpios, o hay que tocar la unidad exterior en altura. Si te dicen «le falta gas», pedí que encuentren la fuga.',
  'r-airenoprende': 'Salta la térmica al prenderlo, huele a quemado, o titila un código después de probar todo esto.',
  'r-lavarropas': 'El filtro está limpio y la bomba zumba sin sacar agua, pierde por abajo, o salta el disyuntor. Pedí presupuesto antes de que lo abran.',
  'r-heladera': 'El motor no arranca, arranca y corta cada pocos segundos, o está todo limpio y sigue sin enfriar. Comparalo con el precio de una nueva.',
  'r-lavavajillas': 'No calienta, no desagota con el filtro limpio, o pierde agua.',
  'i-burlete': 'Con el burlete nuevo tampoco cierra: la puerta está caída o torcida.',
  'i-hdmi': 'Falla en todas las entradas con otro cable y otro aparato, o el conector está hundido o doblado.',
  'i-cables': 'Un cable está pelado, aplastado o caliente, o faltan enchufes y todo termina en zapatillas: ahí va un enchufe nuevo.',
  'i-mesh': 'Al lado del módem ya anda mal: reclamá al proveedor. Para cablear por la pared, un instalador de redes.',
  // Techo, paredes, aberturas
  'cubierta.inspeccion': 'El techo es de chapa, tejas o inclinado, no tiene baranda, o hay partes hundidas: se rompen al pisarlas.',
  'cubierta.pintura': 'Ya hay filtraciones, el agua queda estancada o el revoque de abajo se cae: primero hay que arreglar la causa. Tampoco si hay que trabajar al borde.',
  'canaletas.limpiar': 'Es más alto que una planta, hay cables cerca, o la canaleta está desprendida.',
  'termosolar.limpiar': 'Hay que subir a un techo sin baranda, un tubo está roto o pierde agua caliente.',
  'fachada.revisar': 'La grieta es diagonal, crece o entra una moneda, se desprende revoque en altura, o asoma hierro oxidado.',
  'deck.proteger': 'La madera se hunde al pinchar con un destornillador, o se mueve la estructura: hay que cambiar tablas o apoyos.',
  'persianas.revisar': 'Se cortó la cinta o se salió del eje: el rollo cae de golpe y pesa mucho.',
  'r-humedad': 'Las pruebas no cierran, la pared está blanda, o la mancha crece todos los días: puede ser un caño roto.',
  'r-condensacion': 'El moho cubre más de un metro cuadrado, vuelve en semanas aunque ventiles, o alguien en casa tiene asma. Si hay una estufa a gas en ese ambiente, que la revise un gasista.',
  'r-puerta': 'El marco está fuera de escuadra o la pared tiene grietas en las esquinas de la puerta: se está moviendo la casa, no la puerta.',
  'r-alacena': 'El mueble se despega de la pared, el lateral está hinchado por agua, o la bisagra arrancó un pedazo grande.',
  // Auto
  'auto.bateria': 'Está hinchada o pierde líquido, tiene menos de 12,2 V después de cargarla, o se descarga en un par de días.',
  'r-auto': 'No arranca con el puente, se vuelve a apagar al sacar los cables, o el tablero queda con luces de alerta.',
  // Jardín
  'jardin.fertilizar': 'No sabés qué le falta: un análisis de suelo sale menos que fertilizar a ciegas.',
  'jardin.resembrar': 'El mismo lugar se pela todos los años: suele ser drenaje, sombra o plaga del suelo.',
  'frutales.poda': 'Necesitás subirte al árbol o usar motosierra, o hace años que no se poda: conviene repartirlo en varios inviernos.',
  'frutales.citricos': 'Hay ramas gruesas secas, goma en el tronco, o el árbol se seca de un solo lado.',
  'frutales.curar': 'Hay que pulverizar por arriba de tu cabeza, cerca de vecinos, mascotas o colmenas, o el problema sigue después de tratar.',
  'rosales.poda': 'Los tallos están negros desde la base o la planta se afloja: puede ser raíz podrida.',
  'arbustos.cerco': 'Pasa de dos metros y necesitás escalera con máquina, o hay cables adentro.',
  'arbustos.primavera': 'Hay que cortar ramas más gruesas que tu muñeca, o el arbusto toca cables.',
  'arbustos.verano': 'La planta no brota en primavera, o los tallos están huecos y negros hasta abajo.',
  'arboles.plantar': 'El árbol pesa más de lo que levantan dos personas, o hay caños o cables enterrados donde vas a cavar.',
  'trepadoras.poda': 'Hay que trabajar arriba de una escalera alta o la pared se desgrana al sacarla.',
  'trepadoras.control': 'Toca cables, levantó tejas o se metió en una grieta: al sacarla puede entrar agua.',
  'r-amarilla': 'Se secan varias plantas juntas en pocas semanas, o es un árbol: consultá en un vivero o a un ingeniero agrónomo.',
  'r-plaga': 'Vuelve después de tres tratamientos, o el tronco tiene agujeros y aserrín.',
  'r-cesped': 'Se levanta en grandes placas o la mancha avanza cada semana.',
};
for (const x of TIPOS) for (const g of x.t) g.llama ||= LLAMA[`${x.id}.${g.id}`] || '';
for (const r of REPARACIONES) r.llama ||= LLAMA[r.id] || '';

// A quién llamar por cada cosa. Vale para un elemento entero o para una guía puntual, que manda.
const OFICIOS = { plomero: 'Plomero', gasista: 'Gasista', electricista: 'Electricista', albanil: 'Albañil', tecnico: 'Técnico de electrodomésticos', carpintero: 'Carpintero', pintor: 'Pintor', jardinero: 'Jardinero', mecanico: 'Mecánico', otro: 'Otros' };
const HACE = {
  plomero: 'tanque griferia inodoro desagues silicona filtroagua termosolar ablandador pileta bomba cloaca septica termotanque lavarropas.mangueras r-canilla r-inodoro r-tapado r-destapar r-cloaca r-silicona',
  gasista: 'cocina calefactor calefon caldera hogar pellet r-piloto r-hornalla',
  electricista: 'solar tablero ventilador alarma zapatillas smart generador porton detector r-termica r-toma r-termotanque i-colores i-zapatilla i-pasacables i-luz i-enchufe i-tecla i-mesh i-cables i-hdmi wifi',
  albanil: 'cubierta canaletas fachada paredes parrilla r-humedad r-condensacion r-cimientos r-cemento',
  tecnico: 'heladera campana lavavajillas aire lavarropas secarropas freezer microondas cafetera aspiradora r-aire r-airenoprende r-lavarropas r-heladera r-lavavajillas i-burlete',
  carpintero: 'ventanas persianas puertas pisomadera deck r-puerta r-alacena r-mesa r-ruido',
  pintor: 'r-agujero',
  jardinero: 'jardin frutales rosales arbustos arboles trepadoras macetas interior huerta r-amarilla r-plaga r-cesped',
  mecanico: 'auto r-auto',
};
const QUIEN = Object.fromEntries(Object.entries(HACE).flatMap(([o, l]) => l.split(' ').map(x => [x, o])));
const oficio = clave => QUIEN[clave] || QUIEN[String(clave).split('.')[0]] || 'otro';

// Lógica pura: fechas, frecuencias y búsqueda. Sin DOM, para poder probarla.


const dos = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const fecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const hoy = () => iso(new Date());
const masDias = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
const dias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
const lunes = s => masDias(s, -((fecha(s).getDay() + 6) % 7));

const partes = cada => { const m = /^(\d+)([dm])$/.exec(cada || ''); return m && +m[1] > 0 ? { n: +m[1], u: m[2] } : null; };

function sumar(s, cada, veces = 1) {
  const p = partes(cada);
  if (!p) return s;
  if (p.u === 'd') return masDias(s, p.n * veces);
  const d = fecha(s), dia = d.getDate(), r = new Date(d.getFullYear(), d.getMonth() + p.n * veces, 1);
  r.setDate(Math.min(dia, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return iso(r);
}

function textoCada(cada) {
  const p = partes(cada);
  if (!p) return 'Una vez';
  if (p.u === 'd') return p.n === 1 ? 'Todos los días' : p.n === 7 ? 'Cada semana' : p.n % 7 ? `Cada ${p.n} días` : `Cada ${p.n / 7} semanas`;
  if (p.n % 12 === 0) return p.n === 12 ? 'Una vez por año' : `Cada ${p.n / 12} años`;
  return p.n === 1 ? 'Todos los meses' : `Cada ${p.n} meses`;
}

// Primer día elegido (6 = sábado) desde una fecha, inclusive.
const proximo = (s, dia = 6) => masDias(s, (dia - fecha(s).getDay() + 7) % 7);

// Primer día elegido del próximo mes ideal, a partir de una fecha.
function temporada(mes, norte, desde, dia = 6) {
  const m = norte ? (mes + 5) % 12 : mes - 1, d = fecha(desde);
  if (d.getMonth() === m) return proximo(desde, dia);
  return proximo(iso(new Date(d.getFullYear() + (m < d.getMonth() ? 1 : 0), m, 1)), dia);
}

// Reparte lo nuevo en el día elegido, hasta `max` por semana. Seguridad va esta semana; lo estacional, a su mes.
function primera(t, ocupados, norte, desde, { dia = 6, max = 2 } = {}) {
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
function repartir(ts, h, norte, { dia = 6, max = 2, todo = false } = {}) {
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
function enTemporada(t, f, norte) {
  if (!t.temp) return true;
  const [a, b] = t.temp.map(m => (norte ? (m + 5) % 12 : m - 1)), m = fecha(f).getMonth();
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
}
function alTemporada(t, f, norte) {
  if (enTemporada(t, f, norte)) return f;
  const m = norte ? (t.temp[0] + 5) % 12 : t.temp[0] - 1, d = fecha(f);
  return iso(new Date(d.getFullYear() + (m < d.getMonth() ? 1 : 0), m, 1));
}

// Kilómetros estimados en una fecha, según el último dato y el uso mensual.
const kmEn = (item, f) => (item.km > 0 ? Math.round(item.km + (item.kmMes || 0) * dias(item.kmFecha, f) / 30.44) : 0);
function porKm(item, meta, prox) {
  if (!meta || !(item.km > 0)) return prox;
  if (kmEn(item, item.kmFecha) >= meta) return item.kmFecha < prox ? item.kmFecha : prox;
  if (!(item.kmMes > 0)) return prox;
  const f = masDias(item.kmFecha, Math.min(36500, Math.floor((meta - item.km) / item.kmMes * 30.44)));
  return f < prox ? f : prox;
}

function siguiente(t, hecha, norte) {
  const p = partes(t.cada);
  if (t.mes && p?.u === 'm' && p.n % 12 === 0) return temporada(t.mes, norte, masDias(hecha, p.n / 12 * 365 - 185));
  return alTemporada(t, sumar(hecha, t.cada), norte);
}

function ocurrencias(prox, cada, hasta) {
  const r = [];
  for (let k = 0, f = prox; f <= hasta && k < 400; f = sumar(prox, cada, ++k)) { r.push(f); if (!partes(cada)) break; }
  return r;
}

function tareasDe(item) {
  const base = (TIPO[item.tipo]?.t || []).map(t => ({ ...t }));
  const propias = (item.extra || []).map(e => ({ dif: 1, min: 0, porque: '', pasos: [], mat: [], h: [], ojo: '', mes: 0, ...e, propia: true, temp: null, km: 0 }));
  return [...base, ...propias].map(t => {
    const p = item.plan?.[t.id] || {};
    return { ...t, cada: p.cada || t.cada, mes: p.cada && p.cada !== t.cada ? 0 : t.mes, km: p.km || t.km, kmProx: p.kmProx || 0, prox: p.prox ? porKm(item, p.kmProx, p.prox) : '', on: p.on !== false && !!p.prox, item };
  });
}

const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabras = s => plano(s).split(/[^a-z0-9]+/).filter(Boolean);
const igual = (a, b) => a === b || a === b + 's' || a === b + 'es';

const GENERICAS = new Set(('agua bano gas luz filtro madera exterior frente electrico electricidad plantas muebles central solar patio llave cinta junta juntas caneria reserva balanceado tiro estufa pozo camara losa automatico enrollar cortina incendio co deposito chapa parque piso flor pared paredes potable calefaccion natacion').split(' '));
const NUM = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
const CONTABLES = new Set(['aire', 'calefactor', 'detector', 'matafuego']);

// "2 aires, termotanque y pileta" → lista de elementos del catálogo.
function detectar(texto) {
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

function buscarReparacion(texto) {
  const w = palabras(texto).filter(x => x.length > 2);
  if (!w.length) return REPARACIONES;
  return REPARACIONES.map(r => {
    const k = [...palabras(r.k), ...palabras(r.titulo)];
    return [w.filter(x => k.some(y => igual(x, y) || (x.length > 3 && y.startsWith(x)))).length, r];
  }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

// Lo que toca cada día entre dos fechas, para el calendario y el correo. Lo atrasado va al primer día.
function agenda(items, vence, desde, hasta, norte) {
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
function ics(dias, sello) {
  const e = s => s.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n'), junta = f => f.replace(/-/g, '');
  // Las líneas no pueden pasar de 75 bytes; se cortan sin partir una letra.
  const doblar = l => { let r = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { r += '\r\n '; n = 1; } r += c; n += b; } return r; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Casa al dia//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Casa al día',
    ...dias.flatMap(({ fecha: f, cosas }) => ['BEGIN:VEVENT', `UID:${f}@casa-al-dia`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${junta(f)}`, `DTEND;VALUE=DATE:${junta(masDias(f, 1))}`, 'TRANSP:TRANSPARENT',
      'SUMMARY:' + e(cosas.length === 1 ? `Casa: ${cosas[0].titulo}` : `Casa: ${cosas.length} tareas`), 'DESCRIPTION:' + e(cosas.map(c => `• ${c.titulo}${c.de ? ` (${c.de})` : ''}`).join('\n')),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', 'DESCRIPTION:Casa al día', 'END:VALARM', 'END:VEVENT']),
    'END:VCALENDAR', ''].map(doblar).join('\r\n');
}

// ¿Hacerlo o pagar? Con lo que cobran y lo que salen los materiales. Sin los dos datos no opina.
function conviene(cobran, materiales, min) {
  if (!(cobran > 0) || !(materiales >= 0)) return null;
  const ahorro = cobran - materiales;
  return { ahorro, hora: ahorro > 0 && min ? ahorro / (min / 60) : 0 };
}

// Mensaje para pedir un solo presupuesto por todo lo de un oficio.
const pedido = cosas => `Hola, te pido presupuesto por ${cosas.length === 1 ? 'este arreglo' : 'estos arreglos, en una sola visita'}:\n\n${cosas.map((c, i) => `${i + 1}. ${c.n}${c.nota ? ` (${c.nota})` : ''}`).join('\n')}\n\n¿Cuánto saldría${cosas.length === 1 ? '' : ' todo junto'}, con materiales aparte, y cuándo podrías venir?`;

// Revisar un presupuesto ajeno. No hay tabla de precios: compara con la tienda, con otros presupuestos y con la referencia que cargue la persona.
const ESCRITO = [['trabajo', 'Qué incluye el trabajo, punto por punto'], ['materiales', 'Materiales con marca y cantidad'], ['plazo', 'Cuándo empieza y cuándo termina'], ['garantia', 'Garantía, y qué cubre'], ['imprevistos', 'Qué pasa si aparece algo más'], ['limpieza', 'Quién se lleva los escombros y limpia'], ['datos', 'Nombre, CUIT o documento, y matrícula si es gas o luz']];
const PIDE = { trabajo: '¿Qué incluye exactamente, y qué no?', materiales: '¿Qué materiales son, de qué marca, cuánta cantidad y a qué precio?', plazo: '¿Cuándo empezarías y cuántos días lleva?', garantia: '¿Qué garantía das y qué cubre?', imprevistos: 'Si aparece algo no previsto, ¿me avisás el costo antes de hacerlo?', limpieza: '¿Incluye retirar escombros y dejar limpio?', datos: '¿Me pasás tu nombre completo, CUIT y matrícula, si el trabajo la lleva?' };
const pesos = v => `$ ${Math.round(v).toLocaleString('es-AR')}`;
function revisar(o) {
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
const consulta = o => { const a = revisar(o); return `Hola${o.quien ? ` ${o.quien}` : ''}, gracias por el presupuesto${o.trabajo ? ` de ${o.trabajo.toLowerCase()}` : ''}. Antes de confirmar:\n\n${(a?.preguntas || []).map(x => `- ${x}`).join('\n')}\n\n¿Me lo pasás por escrito?`; };
function comparar(os) {
  const filas = os.map(o => ({ o, a: revisar(o) })).sort((x, y) => x.a.falta - y.a.falta || x.a.costo - y.a.costo), base = filas[0].a.costo, ok = filas.filter(f => !f.a.falta);
  for (const f of ok) { f.mas = Math.round(f.a.costo - base); f.pct = Math.round((f.a.costo / base - 1) * 100); }
  const nota = os.length === 1 ? 'Con uno solo no se sabe si es caro. Pedí dos más por el mismo trabajo, con la misma lista.'
    : ok.length > 1 && ok[1].a.costo > ok[0].a.costo * 1.3 ? 'El más bajo está muy por debajo del resto. Antes de elegirlo, fijate que incluya lo mismo.'
      : 'El más bajo conviene solo si incluye lo mismo que los demás.';
  return { filas, nota };
}

return { agenda, masDias, fecha, hoy };
})();

// Correo semanal de Casa al día. Corre gratis en Google Apps Script, con la cuenta dueña del proyecto de Firebase.
// Codigo.gs se genera con: npm run armar. Editá este archivo, no aquel.
const PROYECTO = 'casa-8abcf', PAGINA = 'https://matipetersen.github.io/Casa/';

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
      const casa = leerCasa(u.localId), datos = (casa.casa || []).find(c => c.id === 'casa');
      if (datos && datos.avisos) r.push({ correo: u.email, casa, datos });
    }
    sigue = d.users && d.users.length ? d.nextPageToken : '';
  } while (sigue);
  return r;
}

const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const DIAS = 'domingo lunes martes miércoles jueves viernes sábado'.split(' ');
const limpio = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function armarCorreo({ casa, datos }, hoy) {
  const dias = Casa.agenda(casa.items || [], casa.vence || [], hoy, Casa.masDias(hoy, 6), ['co', 'mx', 'es'].includes(datos.pais));
  const n = dias.reduce((s, d) => s + d.cosas.length, 0);
  if (!n) return null;
  const dia = f => { const d = Casa.fecha(f); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const lista = dias.map(d => [dia(d.fecha), d.cosas.map(c => c.titulo + (c.de ? ` (${c.de})` : '') + (c.tarde ? ', atrasada' : '') + (c.dif === 4 ? ', para contratar' : ''))]);
  return {
    asunto: n === 1 ? 'Esta semana en tu casa: 1 cosa' : `Esta semana en tu casa: ${n} cosas`,
    texto: lista.map(([d, c]) => `${d}\n${c.map(x => '- ' + x).join('\n')}`).join('\n\n') + `\n\nVer cómo se hace: ${PAGINA}\nPara no recibirlo más: engranaje, Tu cuenta.`,
    html: `<div style="font:16px/1.5 Arial,sans-serif;color:#14161f;max-width:560px"><h1 style="font-size:24px;color:#1b3fb5">Esta semana en tu casa</h1>${lista.map(([d, c]) => `<h2 style="font-size:16px;margin:20px 0 4px;border-top:4px solid #ffd426;padding-top:8px">${d}</h2><ul style="margin:0;padding-left:20px">${c.map(x => `<li>${limpio(x)}</li>`).join('')}</ul>`).join('')}<p style="margin:28px 0"><a href="${PAGINA}" style="background:#1b3fb5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">Ver cómo se hace</a></p><p style="font-size:13px;color:#5a5f6e">Lo recibís porque lo activaste. Para no recibirlo más: engranaje, Tu cuenta.</p></div>`,
  };
}

function enviar() {
  for (const d of destinatarios()) {
    if (MailApp.getRemainingDailyQuota() < 1) { Logger.log('Se terminó la cuota de correos de hoy.'); return; }
    try { const c = armarCorreo(d, Casa.hoy()); if (c) MailApp.sendEmail(d.correo, c.asunto, c.texto, { name: 'Casa al día', htmlBody: c.html }); } catch (e) { Logger.log(e); } // uno con problemas no frena al resto
  }
}
