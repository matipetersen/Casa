// Catálogo de elementos, mantenimientos y reparaciones.
// t(id, título, frecuencia, dificultad, minutos, porqué, pasos, materiales, extra)
//   frecuencia: "14d" días o "6m" meses · dificultad: 1 fácil, 2 media, 3 difícil, 4 profesional
//   materiales: [nombre, cantidad] · extra: {h: herramientas, ojo: advertencia, mes: mes ideal en hemisferio sur, urge: seguridad}
const t = (id, titulo, cada, dif, min, porque, pasos, mat = [], x = {}) =>
  ({ id, titulo, cada, dif, min, porque, pasos, mat, h: x.h || [], ojo: x.ojo || '', mes: x.mes || 0, urge: !!x.urge });

export const DIFICULTAD = ['', 'Fácil', 'Media', 'Difícil', 'Profesional'];

export const AMBIENTES = ['Techo', 'Baño', 'Cocina', 'Living', 'Dormitorio', 'Lavadero', 'Exterior'];

// En orden de zona: así se dibujan en la casa.
export const TIPOS = [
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
  { id: 'heladera', n: 'Heladera', i: 'refrigerator', z: 'Cocina', k: 'heladera nevera refrigerador freezer frigorifico', t: [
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
  { id: 'detector', n: 'Detector de humo o monóxido', i: 'bell-ring', z: 'Living', k: 'detector detectores humo monoxido alarma incendio co', t: [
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
      ['Eléctrico: cortá la corriente. A gas: pasalo a piloto.', 'Esperá a que el agua se enfríe y cerrá la entrada de agua fría.', 'Conectá una manguera a la válvula de purga hasta un desagüe.', 'Abrí una canilla de agua caliente y después la válvula, hasta que salga clara.', 'Cerrá, llená con la canilla abierta hasta que no salga aire, y recién ahí encendé.'],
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

  // Exterior
  { id: 'jardin', n: 'Jardín y riego', i: 'trees', z: 'Exterior', k: 'jardin pasto cesped plantas riego arboles patio parque cortadora', t: [
    t('cesped', 'Cortar el pasto', '14d', 1, 60, 'En invierno estiralo; en verano, por semana si hace falta.',
      ['Sacá piedras, ramas y juguetes.', 'Cortá solo el tercio superior de la hoja.', 'Repasá los bordes.', 'Limpiá la máquina apagada y desenchufada.'],
      [], { h: ['Cortadora', 'Bordeadora', 'Antiparras', 'Calzado cerrado'] }),
    t('poda', 'Podar y revisar el riego', '12m', 2, 180, 'La mayoría de los árboles de hoja caduca se poda en reposo.',
      ['Sacá primero ramas secas, rotas o cruzadas.', 'Cortá en bisel, sin dejar tocones.', 'Desinfectá la herramienta entre plantas.', 'Encendé el riego y buscá picos tapados o rotos.'],
      [['Goteros y picos de riego', 'los que falten']], { h: ['Tijera de podar', 'Serrucho de poda', 'Guantes'], ojo: 'Ramas grandes o cerca de cables: siempre un profesional. El arbolado público tiene sus propias reglas.', mes: 7 })] },
  { id: 'pileta', n: 'Pileta', i: 'waves', z: 'Exterior', k: 'pileta piscina alberca natacion cloro', t: [
    t('agua', 'Medir cloro y pH', '7d', 1, 20, 'En temporada, por lo menos una vez por semana.',
      ['Tomá la muestra a unos 30 cm de profundidad.', 'Llevá primero el pH a 7,2–7,6.', 'Después ajustá el cloro libre a 1–3 ppm.', 'Sacá hojas y limpiá los canastos.', 'Esperá el tiempo del envase antes de bañarte.'],
      [['Kit de medición cloro y pH', '1'], ['Cloro para pileta', 'según volumen'], ['Reductor de pH', '1']], { ojo: 'Agregá el producto al agua, nunca al revés, y no mezcles productos entre sí.' }),
    t('filtro', 'Retrolavar el filtro', '1m', 2, 20, 'Hacelo cuando el manómetro sube respecto del filtro limpio.',
      ['Apagá la bomba.', 'Girá la válvula a retrolavado y encendé hasta que el visor salga claro.', 'Apagá, pasá a enjuague unos segundos, apagá y volvé a filtrar.'],
      [], { ojo: 'Nunca muevas la válvula con la bomba encendida.' })] },
  { id: 'deck', n: 'Deck y muebles de madera', i: 'fence', z: 'Exterior', k: 'deck madera pergola muebles exterior reposera', t: [
    t('proteger', 'Limpiar y proteger la madera', '12m', 2, 240, 'Sin protección se agrisa, se abre y se astilla.',
      ['Barré y lavá con cepillo. Dejá secar 48 horas.', 'Hundí los clavos o tornillos salidos.', 'Lijá en el sentido de la veta.', 'Aplicá dos manos finas de protector y retirá el exceso.'],
      [['Protector para madera exterior', 'según m²'], ['Lija grano 80 y 120', '4 hojas']], { h: ['Lijadora', 'Pincel', 'Barbijo'], ojo: 'Los trapos con aceite pueden prenderse solos: extendelos afuera hasta que sequen.', mes: 10 })] },
  { id: 'porton', n: 'Portón automático', i: 'warehouse', z: 'Exterior', k: 'porton garage garaje cochera automatico', t: [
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
  { id: 'septica', n: 'Cámara séptica o pozo', i: 'cylinder', z: 'Exterior', k: 'septica pozo ciego camara cloaca biodigestor', t: [
    t('desagote', 'Control y desagote', '24m', 4, 90, 'El plazo depende de cuántos viven y del tamaño. Ajustalo con lo que te digan.',
      ['Contratá un camión atmosférico habilitado.', 'Preguntá el nivel de barro y cada cuánto conviene.', 'No tires toallitas, grasa ni químicos fuertes.'], [], { ojo: 'Nunca te asomes ni entres: los gases pueden matar en segundos.' })] },
  { id: 'parrilla', n: 'Parrilla', i: 'beef', z: 'Exterior', k: 'parrilla asador quincho bbq barbacoa', t: [
    t('limpiar', 'Limpieza a fondo', '6m', 1, 45, 'Saca grasa vieja y frena el óxido.',
      ['Calentala, cepillala y dejala enfriar.', 'Sacá cenizas y grasa de la bandeja.', 'Pasá una capa muy fina de aceite sobre el hierro.', 'Mirá que no queden cerdas de metal del cepillo.'],
      [['Cepillo para parrilla', '1']])] },
];

export const TIPO = Object.fromEntries(TIPOS.map(x => [x.id, x]));

// Reparaciones frecuentes: misma ficha, sin frecuencia.
export const REPARACIONES = [
  ['droplets', 'canilla gotea goteo pierde perdida grifo cuerito', t('r-canilla', 'Canilla que gotea', '', 2, 45, 'Casi siempre es el cuerito, el o-ring o el cartucho.',
    ['Cerrá la llave de paso y abrí la canilla para vaciarla.', 'Tapá el desagüe para no perder piezas.', 'Sacá la tapita, el tornillo y el volante.', 'De dos volantes: cambiá el cuerito. Monocomando: cambiá el cartucho entero.', 'Llevá la pieza vieja a la ferretería para comprar la misma.', 'Armá, abrí el paso de a poco y controlá.'],
    [['Cueritos y o-rings surtidos', '1 juego'], ['Cartucho monocomando', '1, misma medida']], { h: ['Llave ajustable', 'Destornillador', 'Llave Allen'] })],
  ['toilet', 'inodoro mochila corre pierde agua constante ruido', t('r-inodoro', 'Inodoro que no para de cargar', '', 2, 40, 'O no cierra la tapa del fondo, o el flotante no corta.',
    ['Levantá la tapa y mirá el nivel del agua.', 'Si pasa por el tubo de rebalse, bajá el flotante con su tornillo.', 'Si el nivel baja solo, limpiá o cambiá la tapa del fondo.', 'Si sigue, cerrá el paso y cambiá el mecanismo completo.'],
    [['Kit de mecanismo para mochila', '1']], { h: ['Llave ajustable', 'Esponja'] })],
  ['shower-head', 'tapado tapada desague pileta bacha ducha drena lento agua estancada', t('r-tapado', 'Desagüe tapado', '', 1, 30, 'Primero lo mecánico; el químico daña caños y es peligroso.',
    ['Sacá lo que se vea con guantes y un gancho.', 'Tapá el rebalse con un trapo y usá sopapa 10 a 15 veces, con algo de agua.', 'Desarmá y limpiá el sifón, con balde abajo.', 'Si sigue, pasá una cinta de destapar.', 'Si se tapan varios desagües a la vez, el problema es la cloaca: plomero.'],
    [['Sopapa', '1'], ['Cinta destapacañerías', '1 de 5 m']], { h: ['Guantes', 'Balde'], ojo: 'No mezcles destapacañerías con lavandina ni con otro producto.' })],
  ['zap', 'termica disyuntor salta corta luz electricidad baja llave', t('r-termica', 'Salta la térmica o el disyuntor', '', 2, 30, 'La térmica avisa sobrecarga o corto; el disyuntor, una fuga a tierra.',
    ['Desenchufá todo lo de ese circuito.', 'Levantá la llave. Si vuelve a saltar sin nada enchufado, el problema es la instalación: electricista.', 'Si aguanta, enchufá los aparatos de a uno hasta que salte: ese es el culpable.', 'Si salta con varios prendidos, es sobrecarga: repartilos.'],
    [], { ojo: 'Nunca pongas una térmica más grande para que «no salte»: el cable se prende fuego. Si hay olor a quemado, cortá la general.', urge: true })],
  ['plug', 'enchufe tomacorriente flojo chispa quemado toma', t('r-toma', 'Enchufe flojo o quemado', '', 3, 30, 'Un contacto flojo recalienta y puede iniciar un incendio.',
    ['Cortá la térmica del circuito y comprobá con un buscapolo que no hay tensión.', 'Sacá la tapa y fotografiá las conexiones.', 'Si hay cables negros, duros o cortos, pará y llamá a un electricista.', 'Pasá cada cable al mismo borne del módulo nuevo y ajustá bien. El verde y amarillo es tierra.', 'Armá, levantá la térmica y probá.'],
    [['Módulo tomacorriente', '1'], ['Bastidor y tapa', '1']], { h: ['Buscapolo', 'Destornillador aislado', 'Pelacables'], ojo: 'Si no estás seguro de haber cortado la corriente, no lo hagas.' })],
  ['hammer', 'agujero pared taco tornillo yeso durlock revoque hueco', t('r-agujero', 'Agujero en la pared', '', 1, 60, 'La mayor parte del tiempo es secado.',
    ['Sacá el taco y lo que esté flojo.', 'Humedecé apenas si es revoque.', 'Rellená con enduido, en capas si es profundo.', 'Lijá cuando seque y sacá el polvo.', 'Fijador, y dos manos de pintura.'],
    [['Enduido interior', '1 pote'], ['Lija grano 180', '2 hojas'], ['Malla para juntas', '1, si pasa de 3 cm']], { h: ['Espátula', 'Pincel'] })],
  ['cloud-rain', 'humedad mancha moho hongos pared techo filtracion', t('r-humedad', 'Mancha de humedad', '', 3, 120, 'Pintar encima sin arreglar la causa dura semanas.',
    ['Ubicala: a ras del piso suele ser cimientos; en el techo, filtración o caño; en rincones fríos, condensación.', 'Mirá el medidor de agua con todo cerrado: si se mueve, hay un caño roto.', 'Resolvé la causa: ventilación, membrana, junta o caño.', 'Dejá secar por completo, puede llevar semanas.', 'Raspá, tratá con antihongos, y recién ahí enduido y pintura.'],
    [['Limpiador antihongos', '1'], ['Pintura antihumedad', '1 L']], { h: ['Espátula', 'Guantes', 'Barbijo'], ojo: 'Si el agua está cerca de luces o enchufes, cortá ese circuito.' })],
  ['door-open', 'puerta roza traba arrastra no cierra bisagra chilla', t('r-puerta', 'Puerta que roza o no cierra', '', 2, 45, 'Probá tornillos antes que cepillo.',
    ['Ajustá las bisagras.', 'Si el tornillo gira en falso, rellená el agujero con palillos y cola, y volvé a atornillar.', 'Marcá con lápiz dónde roza.', 'Lijá o cepillá de a poco solo esa zona y sellá la madera.'],
    [['Cola vinílica', '1'], ['Lija grano 80', '2 hojas']], { h: ['Destornillador', 'Cepillo de carpintero'] })],
  ['pipette', 'silicona negra bañera mampara despegada moho junta', t('r-silicona', 'Cambiar la silicona', '', 2, 60, 'Sobre silicona vieja, la nueva no pega.',
    ['Cortá y sacá toda la vieja con trincheta y raspador.', 'Limpiá con alcohol y secá bien.', 'Poné cinta de pintor a ambos lados.', 'Aplicá un cordón continuo y alisá con el dedo mojado en agua jabonosa.', 'Sacá la cinta enseguida y no mojes por 24 horas.'],
    [['Silicona sanitaria antihongos', '1 cartucho'], ['Cinta de pintor', '1 rollo'], ['Alcohol isopropílico', '1']], { h: ['Trincheta', 'Pistola aplicadora'] })],
  ['wind', 'aire acondicionado gotea no enfria adentro split agua', t('r-aire', 'Aire que gotea o enfría poco', '', 2, 40, 'Empezá por filtros y desagüe: es lo más común.',
    ['Apagalo y cortá la corriente.', 'Lavá los filtros y dejalos secar.', 'Buscá la manguera de desagüe afuera: que no esté doblada ni tapada.', 'Aspirá la punta con aspiradora de líquidos para destaparla.', 'Si forma hielo o sigue sin enfriar, llamá a un técnico.'],
    [], { h: ['Aspiradora de líquidos', 'Trapo'] })],
].map(([i, k, r]) => ({ ...r, i, k }));
