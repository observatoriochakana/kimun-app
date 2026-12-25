import { useState, useMemo } from 'react';
import {
  Languages,
  ArrowRightLeft,
  Copy,
  Check,
  Eraser,
  Sparkles,
  BookOpen,
  AlertCircle,
} from 'lucide-react';

import { numeroAMapudungun } from '../utils/numerosMapudungun';
import { PARTICULAS } from '../data/morfologia';
import { construirPalabraMapudungun } from '../utils/motorMorfologico';

const ARTICULOS_IGNORAR = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 
  'del', 'a', 'que', 'es', 'son', 'se', 'lo', 'le',
]);

const FRASES_IDIOMA_ES_MAPU = {
    'a que hora te vas': '¿Tunten antü mew amuaymi am? / ¿Chümüll amuaymi am?',
  'a que hora': '¿Tunten antü mew am?',
  'es asi': '¿Feley am? / Feley',
  'no es asi': 'Felelay',
  'de que manera': '¿Chumngechi am?',
  'se ven bien todos juntos': 'Küme adküleyngün kom trawülelu',
  'se ven bien': 'Küme adküleyngün',
  'todos juntos': 'kom trawülelu / kom kiñewkülelu',
  'hasta que nos veamos de nuevo': 'Pewkallal ka wiño / Wüla pewaiñ ka wiño',
  'nos veamos de nuevo': 'Pewaiñ ka wiño',
  'de nuevo': 'ka wiño / ka rupa',

    'mas o menos': 'Felekan / Felekay / Felen felen',
  'estoy mas o menos': 'Felekan',
  'esta mas o menos': 'Felekay',
  'regular': 'Felekan / Felekay',
  'esta bien': 'Kümeley / Feley',
  'esta mal': 'Wedalküley / Felelay',
  'esta bien o esta mal': '¿Kümeley kam wedalküley am? / ¿Feley kam felelay am?',

    'nos vemos': 'Pewayiñ / Pewkallal',
  'nos queremos': 'Ayüwiyiñ',
  'nos ayudamos': 'Kelluwiyiñ',
  'nos conocemos': 'Kimwiyiñ',
  'me lavo': 'Küchawün',
  'te lavas': 'Küchawimi',
  'se lava': 'Küchawi',
  'me visto': 'Takuluwün',

    'te veo': 'Peeyu',
  'me ves': 'Peen',
  'me vio': 'Peenew',
  'lo veo': 'Pefiñ',
  'la veo': 'Pefiñ',
  'te ayudo': 'Kellueyu',
  'me ayudas': 'Kelluen',
  'lo ayudo': 'Kellufiñ',
  'te escucho': 'Allkütueyu',
  'me escuchas': 'Allkütuen',
  'te respeto': 'Yameyu',
  'me respetas': 'Yamen',
  'soy mapuche': 'Mapuchengen',
  'eres mapuche': 'Mapuchengemi',
  'es mapuche': 'Mapuche Ngey',
  'somos mapuche': 'Mapuchengeiñ',

    'ni uno': 'kiñe no rume',
  'ni una': 'kiñe no rume',
  'ningun': 'kiñe no rume',
  'ninguno': 'kiñe no rume',
  'ninguna': 'kiñe no rume',
  'cero': 'chem no rume / müngelay',
  '0': 'chem no rume / müngelay',
  'casi': 'fül / pichin mew',

  'tienes hambre': '¿Ngüñüymi am?',
  'tengo hambre': 'Ngüñün',
  'tienes sed': '¿Wüywüymi am?',
  'tengo sed': 'Wüywün',
  'tienes frio': '¿Wütreymi am?',
  'tengo frio': 'Wütren',
  'como estas': '¿Chumleymi am?',
  'estoy bien': 'Kümelekan',
  'como te llamas': '¿Iney pingeymi am?',
  'de donde eres': '¿Chew tuwimi am?',
  'te quiero': 'Piwkeyeyu',
  'muchas gracias': 'Chaltu may / Fütra chaltu',
  'gracias': 'Chaltu may',
  'buenos dias': 'Mari mari',
  'hasta luego': 'Pewkallal',
  'nos vemos': 'Pewkallal',
  'esta vez': 'fachi rupan',
  'esta vez es correcto': 'Fachi rupan kümeley',
  'por favor': 'fürenen',
  'me ayudas': 'kelluen',
  'me ayudas por favor': 'Kelluen, fürenen',
  'me puedes pasar la sal por favor': 'Eluen chadi, fürenen',
  'pasame la sal': 'Eluen chadi',
  'buen dia': 'küme antü',
  'hola buen dia': 'Mari mari, küme antü',
  'hola buen dia amor': 'Mari mari, küme antü tañi piwke',
  'por la manana': 'liwen',
};

const CONECTORES_ES_MAPU = {
    micro: 'mikro',
  bus: 'bus',
  manera: 'chumngechi',
  juntos: 'trawülelu / kiñewkülelu',
  juntas: 'trawülelu / kiñewkülelu',

  mas: 'doy',
es: '__copula_3s__',
esta: '__copula_3s__',
soy: '__copula_1s__',
estoy: '__copula_1s__',
eres: '__copula_2s__',
estas: '__copula_2s__',

  // Identificadores internos de locuciones preprocesadas
  iney: 'iney',
  pingey: 'pingey',
  pingeyngun: 'pingeyngün',

  // Pronombres personales y posesivos
  yo: 'iñche',
  tu: 'tami',
  tus: 'tami',
  el: 'fey',
  ella: 'fey',
  nosotros: 'iñchiñ',
  nosotras: 'iñchiñ',
  ustedes: 'eymün',
  vosotros: 'eymün',
  ellos: 'fey engün',
  ellas: 'fey engün',
  mi: 'tañi',
  mis: 'tañi',
  su: 'tañi',
  sus: 'tañi',
  nuestro: 'taiñ',
  nuestra: 'taiñ',
  nuestros: 'taiñ',
  nuestras: 'taiñ',
  vuestro: 'tamün',
  vuestra: 'tamün',
  me: 'iñche mew',
  te: 'eymi mew',
  nos: 'iñchiñ mew',

  // Demostrativos y cuantificadores
  este: 'tüfa / tüfachi',
  esta: 'tüfa / tüfachi',
  esto: 'tüfa',
  estos: 'tüfachi pu',
  estas: 'tüfachi pu',
  ese: 'tüfey / feychi',
  esa: 'tüfey / feychi',
  eso: 'tüfey',
  esos: 'feychi pu',
  esas: 'feychi pu',
  aquel: 'tiyechi',
  aquella: 'tiyechi',
  aquello: 'tiye',
  todo: 'kom',
  toda: 'kom',
  todos: 'kom / fill',
  todas: 'kom / fill',
  cada: 'kake / fill',
  otro: 'ka / kangelu',
  otra: 'ka / kangelu',
  otros: 'kake',
  otras: 'kake',
  mismo: 'kisu / ka fey',
  misma: 'kisu / ka fey',
  solo: 'kisu / müten',
  sola: 'kisu / müten',
  solamente: 'müten',
  mucho: 'fentren',
  mucha: 'fentren',
  muchos: 'fentren',
  muchas: 'fentren',
  poco: 'pichin',
  poca: 'pichin',
  pocos: 'pichin',
  pocas: 'pichin',
  bastante: 'fentren',
  demasiado: 'rume fentren',
  algo: 'chem rume',
  alguien: 'iney rume',
  ningun: 'kiñe no rume',
  ninguno: 'kiñe no rume',
  ninguna: 'kiñe no rume',
  cero: 'chem no rume',
  nadie: 'iney no rume',
  nada: 'chem no rume',
  ambos: 'mürr',
  ambas: 'mürr',

  // Interrogativos
  como: 'chum',
  donde: 'chew',
  adonde: 'chew püle',
  quien: 'iney',
  quienes: 'iney engün',
  cuando: 'chümüll',
  cuanto: 'tunten',
  cuanta: 'tunten',
  cuantos: 'tunten',
  cuantas: 'tunten',
  cual: 'chuchi',
  cuales: 'chuchi',
  porque: 'chemu / chumgelu',

  // Nexos lógicos y discursivos
  y: 'ka',
  e: 'ka',
  o: 'kam',
  u: 'kam',
  pero: 'welu',
  sino: 'welu',
  aunque: 'müna / welu',
  entonces: 'fey mew',
  luego: 'müchay / fey wüla',
  despues: 'wüla / upan',
  antes: 'kuyfi / wüne',
  mientras: 'petu',
  tambien: 'ka / kafey',
  tampoco: 'ka femngechi no',
  ademas: 'ka femngechi',
  incluso: 'ka',
  casi: 'epe / fül',
  apenas: 'pichin mew',
  quizas: 'chumafuy chi',
  talvez: 'chumafuy chi',
  seguro: 'rüf',
  verdad: 'rüf dungu',
  ciertamente: 'rüf mew',
  asi: 'femngechi',
  con: 'engu',
  sin: 'ngenon',
  en: 'mew',
  al: 'mew',
  por: 'mew',
  para: 'mew',
  hacia: 'püle',
  desde: 'tuwün',
  hasta: 'puwün',
  sobre: 'wente',
  encima: 'wente püle',
  debajo: 'miñche püle',
  bajo: 'miñche',
  dentro: 'ponwitu',
  adentro: 'ponwitu püle',
  fuera: 'wekun',
  afuera: 'wekun püle',
  junto: 'ina / fül',
  cerca: 'fül / pülle',
  lejos: 'alü mapu / ka mapu',
  alrededor: 'wall / wall püle',
  adelante: 'wünetu püle',
  delante: 'itrotripa',
  atras: 'furitu püle',
  detras: 'furitu püle',
  izquierda: 'wele püle',
  derecha: 'man püle',
  mitad: 'rangiñ',
  medio: 'rangiñ',

  // Tiempo y días de la semana
  hoy: 'fachantü',
  ayer: 'wiya',
  anteayer: 'epuwe antü mew',
  manana: 'wüle',
  ahora: 'fewla',
  ya: 'dew / dewma',
  todavia: 'petu',
  aun: 'petu',
  pronto: 'müchay',
  denante: 'tayi',
  anoche: 'trafiya',
  amanecer: 'wün',
  mediodia: 'rangiantü',
  atardecer: 'nagantü',
  medianoche: 'rangipun',
  nunca: 'turpu',
  jamas: 'turpu',
  siempre: 'rumel',
  aveces: 'kiñeke mew',
  temprano: 'liwen',
  tarde: 'nagantü',
  lunes: 'kiñekon antü',
  martes: 'epukon antü',
  miercoles: 'külakon antü',
  jueves: 'melikon antü',
  viernes: 'kechukon antü',
  sabado: 'kayukon antü',
  domingo: 'küyen antü',

  // Sustantivos y palabras frecuentes de apoyo
  hola: 'mari mari',
  hay: 'müley',
  vez: 'rupan',
  correcto: 'küme / nor',
  correcta: 'küme / nor',
  amor: 'piwke / ayün',
  sal: 'chadi',
  agua: 'ko',
  pan: 'kofke',
  casamiento: 'ngapitun',
  boda: 'ngapitun',
  jardin: 'rayenwe / tukukanwe',
  ayudas: 'kelluymi',
  ayudar: 'kellun',
  puedes: 'pepimi',
  pasar: 'elun',
};

const ADJETIVOS_ES_MAPU = {
    ultimo: 'inan',
  ultima: 'inan',
  ultimos: 'inanke',
  ultimas: 'inanke',

    regular: 'felekay',
  regulares: 'felekay',
  bien: 'kümele',
  mal: 'wedalküle',

  // Dimensiones, cantidad y forma
  grande: 'fütra',
  grandes: 'fütake',
  enorme: 'rume fütra',
  enormes: 'rume fütake',
  pequeno: 'pichi',
  pequena: 'pichi',
  pequenos: 'pichike',
  pequenas: 'pichike',
  chico: 'pichi',
  chica: 'pichi',
  chicos: 'pichike',
  chicas: 'pichike',
  corto: 'pichi',
  corta: 'pichi',
  cortos: 'pichike',
  cortas: 'pichike',
  largo: 'alü / fütra',
  larga: 'alü / fütra',
  largos: 'alüke',
  largas: 'alüke',
  alto: 'alü püra / fütra püra',
  alta: 'alü püra / fütra püra',
  altos: 'alüke püra',
  altas: 'alüke püra',
  bajo: 'pichi püra',
  baja: 'pichi püra',
  ancho: 'fütra rüme',
  ancha: 'fütra rüme',
  angosto: 'pichi rüme',
  angosta: 'pichi rüme',
  estrecho: 'ngütraf',
  estrecha: 'ngütraf',
  grueso: 'fütarüme',
  gruesa: 'fütarüme',
  delgado: 'pichirüme / trongli',
  delgada: 'pichirüme / trongli',
  gordo: 'motrin',
  gorda: 'motrin',
  gordos: 'motrinke',
  gordas: 'motrinke',
  flaco: 'trongli',
  flaca: 'trongli',
  flacos: 'tronglike',
  flacas: 'tronglike',
  pesado: 'fane',
  pesada: 'fane',
  liviano: 'fane non / pichi fane',
  liviana: 'fane non / pichi fane',
  redondo: 'chingküd',
  redonda: 'chingküd',
  recto: 'nor',
  recta: 'nor',
  derecho: 'nor',
  derecha: 'nor',
  torcido: 'trufül / wiñol',
  torcida: 'trufül / wiñol',
  lleno: 'apol',
  llena: 'apol',
  vacio: 'welli',
  vacia: 'welli',
  profundo: 'alü kon',
  profunda: 'alü kon',
  abundante: 'fentren',

  // Colores (Alfabeto Unificado)
  blanco: 'lig',
  blanca: 'lig',
  blancos: 'lig',
  blancas: 'lig',
  negro: 'kurü',
  negra: 'kurü',
  negros: 'kurü',
  negras: 'kurü',
  rojo: 'kelü',
  roja: 'kelü',
  rojos: 'kelü',
  rojas: 'kelü',
  azul: 'kallfü',
  azules: 'kallfü',
  celeste: 'payne',
  celestes: 'payne',
  verde: 'karü',
  verdes: 'karü',
  amarillo: 'chod',
  amarilla: 'chod',
  amarillos: 'chod',
  amarillas: 'chod',
  cafe: 'kolü',
  marron: 'kolü',
  gris: 'kasü',
  grises: 'kasü',
  morado: 'koñoll',
  morada: 'koñoll',
  rosado: 'kelüwe',
  rosada: 'kelüwe',
  naranjo: 'chodkelü',
  naranja: 'chodkelü',

  // Temperatura, humedad y clima
  frio: 'wütre / firkü',
  fria: 'wütre / firkü',
  frios: 'wütre',
  frias: 'wütre',
  fresco: 'fishku',
  fresca: 'fishku',
  caliente: 'are',
  calientes: 'are',
  tibio: 'eñum / llako',
  tibia: 'eñum / llako',
  helado: 'trangliñ',
  helada: 'trangliñ',
  seco: 'angkün',
  seca: 'angkün',
  secos: 'angkün',
  secas: 'angkün',
  mojado: 'kuchu / ngüfor',
  mojada: 'kuchu / ngüfor',
  mojados: 'kuchu',
  mojadas: 'kuchu',
  humedo: 'narfü',
  humeda: 'narfü',
  nublado: 'tromü',
  nublada: 'tromü',
  resbaladizo: 'kaipüd',
  resbaladiza: 'kaipüd',

  // Sabores y aromas
  dulce: 'kochü / mishki',
  dulces: 'kochü',
  salado: 'kotrü',
  salada: 'kotrü',
  acido: 'kotrü',
  acida: 'kotrü',
  amargo: 'müküd',
  amarga: 'müküd',
  picante: 'füre',
  picantes: 'füre',
  rico: 'küme / kochü',
  rica: 'küme / kochü',
  sabroso: 'küme',
  sabrosa: 'küme',
  crudo: 'karü',
  cruda: 'karü',
  cocido: 'afün',
  cocida: 'afün',
  maduro: 'afün',
  madura: 'afün',
  podrido: 'funa',
  podrida: 'funa',
  fragante: 'ñümü',
  hediondo: 'trifun',
  hedionda: 'trifun',
  // Cualidades, carácter y estados físicos/emocionales
  bueno: 'küme',
  buena: 'küme',
  buenos: 'kümeke',
  buenas: 'kümeke',
  malo: 'weda',
  mala: 'weda',
  malos: 'wedake',
  malas: 'wedake',
  hermoso: 'küme ad',
  hermosa: 'küme ad',
  hermosos: 'kümeke ad',
  hermosas: 'kümeke ad',
  bonito: 'küme ad',
  bonita: 'küme ad',
  lindo: 'küme ad',
  linda: 'küme ad',
  feo: 'weda ad',
  fea: 'weda ad',
  amistoso: 'wenüy / küme',
  amistosa: 'wenüy / küme',
  amistosos: 'wenüy / küme',
  amigable: 'wenüy / küme',
  amable: 'küme piwke',
  querido: 'sakin / piwkeyen',
  querida: 'sakin / piwkeyen',
  sabio: 'kimche',
  sabia: 'kimche',
  sabios: 'kimche',
  inteligente: 'kim',
  valiente: 'kona / newen',
  fuerte: 'newen',
  fuertes: 'newen',
  debil: 'newen non',
  agil: 'trüfü',
  rapido: 'matu / lef',
  rapida: 'matu / lef',
  lento: 'ñochi',
  lenta: 'ñochi',
  manso: 'ñom',
  mansa: 'ñom',
  bravo: 'nowü',
  brava: 'nowü',
  flojo: 'chofü',
  floja: 'chofü',
  perezoso: 'chofü',
  perezosa: 'chofü',
  trabajador: 'küdawfe',
  trabajadora: 'küdawfe',
  tacano: 'rükü',
  tacana: 'rükü',
  travieso: 'üñfi',
  traviesa: 'üñfi',
  mentiroso: 'koylafe',
  mentirosa: 'koylafe',
  verdadero: 'rüf',
  verdadera: 'rüf',
  justo: 'nor',
  justa: 'nor',
  tranquilo: 'tüng',
  tranquila: 'tüng',
  calmado: 'llako',
  calmada: 'llako',
  feliz: 'ayüwkülelu',
  felices: 'ayüwkülelu',
  alegre: 'ayüwkülelu',
  triste: 'weñangkülelu',
  tristes: 'weñangkülelu',
  enojado: 'illkulelu',
  enojada: 'illkulelu',
  cansado: 'atrulu / ürkülu',
  cansada: 'atrulu / ürkülu',
  enfermo: 'kütrankülelu',
  enferma: 'kütrankülelu',
  sano: 'tremo / llaf',
  sana: 'tremo / llaf',
  vivo: 'mongeley',
  viva: 'mongeley',
  muerto: 'lalu',
  muerta: 'lalu',
  ciego: 'trawma',
  ciega: 'trawma',
  sordo: 'pilu',
  sorda: 'pilu',
  cojo: 'küntro',
  coja: 'küntro',
  loco: 'wedwed',
  loca: 'wedwed',
  nuevo: 'we',
  nueva: 'we',
  nuevos: 'weke',
  nuevas: 'weke',
  viejo: 'fücha / kuse',
  vieja: 'kuse',
  viejos: 'füchakeche',
  antiguo: 'kuyfi',
  antigua: 'kuyfi',
  antiguos: 'kuyfike',
  joven: 'weche',
  jovenes: 'wechekeche',
  limpio: 'lif',
  limpia: 'lif',
  limpios: 'lif',
  limpias: 'lif',
  sucio: 'pod',
  sucia: 'pod',
  sucios: 'pod',
  sucias: 'pod',
  puro: 're / lif',
  pura: 're / lif',
  simple: 're',
  dificil: 'küdaw',
  facil: 'küdaw non',
  caro: 'falin',
  cara: 'falin',
  valioso: 'falin',
  valiosa: 'falin',
  oscuro: 'dumiñ',
  oscura: 'dumiñ',
  claro: 'pelon / lif',
  clara: 'pelon / lif',
  blando: 'ngüfach',
  blanda: 'ngüfach',
  duro: 'yafü',
  dura: 'yafü',
  afilado: 'yunge',
  afilada: 'yunge',
};

const RAICES_ES_IRREGULARES = {
    fuera: { raiz: 'amu', pers: '1s', tiempo: 'hip', inf: 'ir / ser' },
  fueras: { raiz: 'amu', pers: '2s', tiempo: 'hip', inf: 'ir / ser' },
  fueramos: { raiz: 'amu', pers: '1p', tiempo: 'hip', inf: 'ir / ser' },
  supiera: { raiz: 'kim', pers: '1s', tiempo: 'hip', inf: 'saber' },
  supieras: { raiz: 'kim', pers: '2s', tiempo: 'hip', inf: 'saber' },
  supieramos: { raiz: 'kim', pers: '1p', tiempo: 'hip', inf: 'saber' },
  estuviera: { raiz: 'müle', pers: '1s', tiempo: 'hip', inf: 'estar' },
  estuvieras: { raiz: 'müle', pers: '2s', tiempo: 'hip', inf: 'estar' },
  viniera: { raiz: 'küpa', pers: '1s', tiempo: 'hip', inf: 'venir' },
  vinieras: { raiz: 'küpa', pers: '2s', tiempo: 'hip', inf: 'venir' },
  tuviera: { raiz: 'nie', pers: '1s', tiempo: 'hip', inf: 'tener' },
  tuvieras: { raiz: 'nie', pers: '2s', tiempo: 'hip', inf: 'tener' },
  quisiera: { raiz: 'ayü', pers: '1s', tiempo: 'hip', inf: 'querer' },
  quisieras: { raiz: 'ayü', pers: '2s', tiempo: 'hip', inf: 'querer' },
  viera: { raiz: 'pe', pers: '1s', tiempo: 'hip', inf: 'ver' },
  vieras: { raiz: 'pe', pers: '2s', tiempo: 'hip', inf: 'ver' },

  estoy: { raiz: 'müle', pers: '1s', tiempo: 'pres', inf: 'estar' },
  estas: { raiz: 'müle', pers: '2s', tiempo: 'pres', inf: 'estar' },
  esta: { raiz: 'müle', pers: '3s', tiempo: 'pres', inf: 'estar' },
  estamos: { raiz: 'müle', pers: '1p', tiempo: 'pres', inf: 'estar' },
  estan: { raiz: 'müle', pers: '3p', tiempo: 'pres', inf: 'estar' },
  estaba: { raiz: 'müle', pers: '1s', tiempo: 'pas', inf: 'estar' },
  estabas: { raiz: 'müle', pers: '2s', tiempo: 'pas', inf: 'estar' },
  estabamos: { raiz: 'müle', pers: '1p', tiempo: 'pas', inf: 'estar' },
  estaban: { raiz: 'müle', pers: '3p', tiempo: 'pas', inf: 'estar' },
  estuve: { raiz: 'müle', pers: '1s', tiempo: 'pas', inf: 'estar' },
  estuviste: { raiz: 'müle', pers: '2s', tiempo: 'pas', inf: 'estar' },
  estuvo: { raiz: 'müle', pers: '3s', tiempo: 'pas', inf: 'estar' },
  estare: { raiz: 'müle', pers: '1s', tiempo: 'fut', inf: 'estar' },
  estaras: { raiz: 'müle', pers: '2s', tiempo: 'fut', inf: 'estar' },
  estara: { raiz: 'müle', pers: '3s', tiempo: 'fut', inf: 'estar' },
  voy: { raiz: 'amu', pers: '1s', tiempo: 'pres', inf: 'ir' },
  vas: { raiz: 'amu', pers: '2s', tiempo: 'pres', inf: 'ir' },
  va: { raiz: 'amu', pers: '3s', tiempo: 'pres', inf: 'ir' },
  vamos: { raiz: 'amu', pers: '1p', tiempo: 'pres', inf: 'ir' },
  van: { raiz: 'amu', pers: '3p', tiempo: 'pres', inf: 'ir' },
  iba: { raiz: 'amu', pers: '1s', tiempo: 'pas', inf: 'ir' },
  ibas: { raiz: 'amu', pers: '2s', tiempo: 'pas', inf: 'ir' },
  ibamos: { raiz: 'amu', pers: '1p', tiempo: 'pas', inf: 'ir' },
  fui: { raiz: 'amu', pers: '1s', tiempo: 'pas', inf: 'ir' },
  fuiste: { raiz: 'amu', pers: '2s', tiempo: 'pas', inf: 'ir' },
  fue: { raiz: 'amu', pers: '3s', tiempo: 'pas', inf: 'ir' },
  ire: { raiz: 'amu', pers: '1s', tiempo: 'fut', inf: 'ir' },
  iras: { raiz: 'amu', pers: '2s', tiempo: 'fut', inf: 'ir' },
  iremos: { raiz: 'amu', pers: '1p', tiempo: 'fut', inf: 'ir' },
  vengo: { raiz: 'küpa', pers: '1s', tiempo: 'pres', inf: 'venir' },
  vienes: { raiz: 'küpa', pers: '2s', tiempo: 'pres', inf: 'venir' },
  viene: { raiz: 'küpa', pers: '3s', tiempo: 'pres', inf: 'venir' },
  venimos: { raiz: 'küpa', pers: '1p', tiempo: 'pres', inf: 'venir' },
  vienen: { raiz: 'küpa', pers: '3p', tiempo: 'pres', inf: 'venir' },
  vine: { raiz: 'küpa', pers: '1s', tiempo: 'pas', inf: 'venir' },
  viniste: { raiz: 'küpa', pers: '2s', tiempo: 'pas', inf: 'venir' },
  vino: { raiz: 'küpa', pers: '3s', tiempo: 'pas', inf: 'venir' },
  vendre: { raiz: 'küpa', pers: '1s', tiempo: 'fut', inf: 'venir' },
  vendras: { raiz: 'küpa', pers: '2s', tiempo: 'fut', inf: 'venir' },
  tengo: { raiz: 'nie', pers: '1s', tiempo: 'pres', inf: 'tener' },
  tienes: { raiz: 'nie', pers: '2s', tiempo: 'pres', inf: 'tener' },
  tiene: { raiz: 'nie', pers: '3s', tiempo: 'pres', inf: 'tener' },
  tenemos: { raiz: 'nie', pers: '1p', tiempo: 'pres', inf: 'tener' },
  tienen: { raiz: 'nie', pers: '3p', tiempo: 'pres', inf: 'tener' },
  tenia: { raiz: 'nie', pers: '1s', tiempo: 'pas', inf: 'tener' },
  tenias: { raiz: 'nie', pers: '2s', tiempo: 'pas', inf: 'tener' },
  tuve: { raiz: 'nie', pers: '1s', tiempo: 'pas', inf: 'tener' },
  tuviste: { raiz: 'nie', pers: '2s', tiempo: 'pas', inf: 'tener' },
  sabes: { raiz: 'kim', pers: '2s', tiempo: 'pres', inf: 'saber' },
  sabe: { raiz: 'kim', pers: '3s', tiempo: 'pres', inf: 'saber' },
  sabemos: { raiz: 'kim', pers: '1p', tiempo: 'pres', inf: 'saber' },
  saben: { raiz: 'kim', pers: '3p', tiempo: 'pres', inf: 'saber' },
  sabia: { raiz: 'kim', pers: '1s', tiempo: 'pas', inf: 'saber' },
  sabias: { raiz: 'kim', pers: '2s', tiempo: 'pas', inf: 'saber' },
  sabiamos: { raiz: 'kim', pers: '1p', tiempo: 'pas', inf: 'saber' },
  supe: { raiz: 'kim', pers: '1s', tiempo: 'pas', inf: 'saber' },
  supiste: { raiz: 'kim', pers: '2s', tiempo: 'pas', inf: 'saber' },
  quiero: { raiz: 'ayü', pers: '1s', tiempo: 'pres', inf: 'querer' },
  quieres: { raiz: 'ayü', pers: '2s', tiempo: 'pres', inf: 'querer' },
  quiere: { raiz: 'ayü', pers: '3s', tiempo: 'pres', inf: 'querer' },
  queremos: { raiz: 'ayü', pers: '1p', tiempo: 'pres', inf: 'querer' },
  quieren: { raiz: 'ayü', pers: '3p', tiempo: 'pres', inf: 'querer' },
  veo: { raiz: 'pe', pers: '1s', tiempo: 'pres', inf: 'ver' },
  ves: { raiz: 'pe', pers: '2s', tiempo: 'pres', inf: 'ver' },
  ve: { raiz: 'pe', pers: '3s', tiempo: 'pres', inf: 'ver' },
  vemos: { raiz: 'pe', pers: '1p', tiempo: 'pres', inf: 'ver' },
  ven: { raiz: 'pe', pers: '3p', tiempo: 'pres', inf: 'ver' },
  vi: { raiz: 'pe', pers: '1s', tiempo: 'pas', inf: 'ver' },
  viste: { raiz: 'pe', pers: '2s', tiempo: 'pas', inf: 'ver' },
  vio: { raiz: 'pe', pers: '3s', tiempo: 'pas', inf: 'ver' },
};

function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:()"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function ensamblarConMotorMorfologico(
  raizTexto,
  { tiempo = 'pres', pers = '3s', negado = false, habitual = false, condicionalSi = false }
) {
  // Modo condicional / hipotético ("si voy" -> -li / "si fuera" -> -fuli / "si no..." -> -noli)
  if (condicionalSi || tiempo === 'hip') {
    const cons = /[bcdfghjklmnñpqrstvwxyz]$/i.test(raizTexto);
    const enlace = cons ? 'ü' : '';
    const marcaPasado = tiempo === 'hip' || tiempo === 'pas' ? 'fu' : '';
    const marcaNeg = negado ? 'no' : '';
    const desinenciaCond = {
      '1s': 'li',
      '2s': 'lmi',
      '3s': 'le',
      '1p': 'liyiñ',
      '3p': 'lmi / le',
    }[pers] || 'li';

    return `${raizTexto}${enlace}${marcaPasado}${marcaNeg}${desinenciaCond}`;
  }

  const particulas = new Array();

  if (habitual) {
    const pHab = PARTICULAS.find((p) => p.id === 'ke');
    if (pHab) particulas.push(pHab);
  }
  if (negado) {
    const pNeg = PARTICULAS.find((p) => p.id === 'la');
    if (pNeg) particulas.push(pNeg);
  }
  if (tiempo === 'pas') {
    const pPas = PARTICULAS.find((p) => p.id === 'fu');
    if (pPas) particulas.push(pPas);
  } else if (tiempo === 'fut') {
    const pFut = PARTICULAS.find((p) => p.id === 'a');
    if (pFut) particulas.push(pFut);
  } else if (tiempo === 'cond') {
    const pCond = PARTICULAS.find((p) => p.id === 'afuy');
    if (pCond) particulas.push(pCond);
  }

  const mapaPersonaForma = {
    '1s': 'n',
    '2s': 'ymi',
    '3s': 'y',
    '1p': 'yiñ',
    '3p': 'yngün',
  };
  const pPers = PARTICULAS.find((p) => p.forma === mapaPersonaForma[pers]);
  if (pPers) particulas.push(pPers);

  const ordenadas = [...particulas].sort((a, b) => a.orden - b.orden);
  const { palabra } = construirPalabraMapudungun({ raiz: raizTexto }, ordenadas);
  return palabra;
}

export default function Traductor({ items = [] }) {
  const [textoEntrada, setTextoEntrada] = useState('');
  const [direccion, setDireccion] = useState('es-mapu');
  const [copiado, setCopiado] = useState(false);

  const indiceDiccionario = useMemo(() => {
    const mapaEsMapu = new Map();
    const mapaPalabrasClaveEs = new Map();
    const mapaMapuEs = new Map();

    const lista = Array.isArray(items) ? items : [];
    const ordenados = [...lista].sort(
      (a, b) => String(a?.espanol || '').length - String(b?.espanol || '').length
    );

    ordenados.forEach((item) => {
      if (!item || !item.mapudungun || !item.espanol) return;
      const mapuLimpio = item.mapudungun.trim();
      const espNorm = normalizar(item.espanol);
      const mapuNorm = normalizar(mapuLimpio);

      if (espNorm && !mapaEsMapu.has(espNorm)) mapaEsMapu.set(espNorm, item);

      item.espanol.split(/[/,;()]/).forEach((parte) => {
        const pNorm = normalizar(parte);
        if (pNorm && !mapaEsMapu.has(pNorm)) mapaEsMapu.set(pNorm, item);

        const palabrasDef = pNorm.split(/\s+/);
        if (palabrasDef.length <= 2) {
          palabrasDef.forEach((palabra) => {
            if (palabra.length >= 3 && !ARTICULOS_IGNORAR.has(palabra)) {
              if (!mapaPalabrasClaveEs.has(palabra)) {
                mapaPalabrasClaveEs.set(palabra, item);
              }
            }
          });
        }
      });

      if (mapuNorm && !mapaMapuEs.has(mapuNorm)) mapaMapuEs.set(mapuNorm, item);
      mapuNorm.split(/\s+/).forEach((palMapu) => {
        if (palMapu.length >= 2 && !mapaMapuEs.has(palMapu)) {
          mapaMapuEs.set(palMapu, item);
        }
      });
    });

    return { mapaEsMapu, mapaPalabrasClaveEs, mapaMapuEs, lista };
  }, [items]);

  const indiceVerbosEsMapu = useMemo(() => {
    const mapa = new Map();
    indiceDiccionario.lista.forEach((item) => {
      if (!item || !item.mapudungun || !item.espanol) return;
      const mapu = item.mapudungun.trim().toLowerCase();
      if (!/^[a-zñü]+(ün|n)$/i.test(mapu) || mapu.length < 3) return;
      const raiz = mapu.endsWith('ün') ? mapu.slice(0, -2) : mapu.slice(0, -1);

      item.espanol.split(/[/,;()]/).forEach((parte) => {
        const infEs = normalizar(parte).replace(/^a\s+/, '');
        if (/^[a-z]+(ar|er|ir)$/.test(infEs) && infEs.length >= 4) {
          const baseEs = infEs.slice(0, -2);
          if (!mapa.has(baseEs)) {
            mapa.set(baseEs, { raiz, infMapu: mapu, infEs });
          }
        }
      });
    });
    return mapa;
  }, [indiceDiccionario.lista]);

  const analizarVerboEs = (palabraNorm) => {
    if (RAICES_ES_IRREGULARES[palabraNorm]) {
      return RAICES_ES_IRREGULARES[palabraNorm];
    }

    const PATRONES = [
      { suf: 'ieramos', pers: '1p', tiempo: 'hip' },
      { suf: 'aramos', pers: '1p', tiempo: 'hip' },
      { suf: 'ieras', pers: '2s', tiempo: 'hip' },
      { suf: 'iera', pers: '1s', tiempo: 'hip' },

      { suf: 'ariamos', pers: '1p', tiempo: 'cond' },
      { suf: 'eriamos', pers: '1p', tiempo: 'cond' },
      { suf: 'iriamos', pers: '1p', tiempo: 'cond' },
      { suf: 'arias', pers: '2s', tiempo: 'cond' },
      { suf: 'erias', pers: '2s', tiempo: 'cond' },
      { suf: 'irias', pers: '2s', tiempo: 'cond' },
      { suf: 'aria', pers: '3s', tiempo: 'cond' },
      { suf: 'eria', pers: '3s', tiempo: 'cond' },
      { suf: 'iria', pers: '3s', tiempo: 'cond' },
      { suf: 'abamos', pers: '1p', tiempo: 'pas' },
      { suf: 'iamos', pers: '1p', tiempo: 'pas' },
      { suf: 'aban', pers: '3p', tiempo: 'pas' },
      { suf: 'ian', pers: '3p', tiempo: 'pas' },
      { suf: 'abas', pers: '2s', tiempo: 'pas' },
      { suf: 'ias', pers: '2s', tiempo: 'pas' },
      { suf: 'aste', pers: '2s', tiempo: 'pas' },
      { suf: 'iste', pers: '2s', tiempo: 'pas' },
      { suf: 'aba', pers: '3s', tiempo: 'pas' },
      { suf: 'ia', pers: '3s', tiempo: 'pas' },
      { suf: 'io', pers: '3s', tiempo: 'pas' },
      { suf: 'aremos', pers: '1p', tiempo: 'fut' },
      { suf: 'eremos', pers: '1p', tiempo: 'fut' },
      { suf: 'iremos', pers: '1p', tiempo: 'fut' },
      { suf: 'aran', pers: '3p', tiempo: 'fut' },
      { suf: 'eran', pers: '3p', tiempo: 'fut' },
      { suf: 'iran', pers: '3p', tiempo: 'fut' },
      { suf: 'aras', pers: '2s', tiempo: 'fut' },
      { suf: 'eras', pers: '2s', tiempo: 'fut' },
      { suf: 'iras', pers: '2s', tiempo: 'fut' },
      { suf: 'are', pers: '1s', tiempo: 'fut' },
      { suf: 'ere', pers: '1s', tiempo: 'fut' },
      { suf: 'ire', pers: '1s', tiempo: 'fut' },
      { suf: 'ara', pers: '3s', tiempo: 'fut' },
      { suf: 'era', pers: '3s', tiempo: 'fut' },
      { suf: 'ira', pers: '3s', tiempo: 'fut' },
      { suf: 'amos', pers: '1p', tiempo: 'pres' },
      { suf: 'emos', pers: '1p', tiempo: 'pres' },
      { suf: 'imos', pers: '1p', tiempo: 'pres' },
      { suf: 'an', pers: '3p', tiempo: 'pres' },
      { suf: 'en', pers: '3p', tiempo: 'pres' },
      { suf: 'as', pers: '2s', tiempo: 'pres' },
      { suf: 'es', pers: '2s', tiempo: 'pres' },
      { suf: 'o', pers: '1s', tiempo: 'pres' },
      { suf: 'a', pers: '3s', tiempo: 'pres' },
      { suf: 'e', pers: '3s', tiempo: 'pres' },
    ];

    for (const pat of PATRONES) {
      if (palabraNorm.endsWith(pat.suf) && palabraNorm.length > pat.suf.length + 2) {
        const base = palabraNorm.slice(0, -pat.suf.length);
        const infoVerbo = indiceVerbosEsMapu.get(base);
        if (infoVerbo) {
          return {
            raiz: infoVerbo.raiz,
            pers: pat.pers,
            tiempo: pat.tiempo,
            inf: infoVerbo.infEs,
          };
        }
      }
    }
    return null;
  };

  const buscarEnDiccionarioEs = (palabraNorm) => {
    return (
      indiceDiccionario.mapaEsMapu.get(palabraNorm) ||
      indiceDiccionario.mapaPalabrasClaveEs.get(palabraNorm) ||
      null
    );
  };
  const resultado = useMemo(() => {
    const crudo = textoEntrada.trim();
    if (!crudo) return null;

    const esPregunta = crudo.includes('?');
    const normCompleto = normalizar(crudo);

    if (direccion === 'es-mapu') {
      if (/^\d+$/.test(normCompleto)) {
        const n = Number(normCompleto);
        if (n >= 1 && n <= 9999) {
          return {
            traduccion: numeroAMapudungun(n),
            tipo: 'Traducción numérica exacta',
            desglose: [{ origen: crudo, destino: numeroAMapudungun(n), nota: 'Numeral' }],
            sugerencias: new Array(),
          };
        }
      }

      if (FRASES_IDIOMA_ES_MAPU[normCompleto]) {
        const trad = FRASES_IDIOMA_ES_MAPU[normCompleto];
        return {
          traduccion: trad,
          tipo: 'Expresión natural en Mapudungun',
          desglose: [{ origen: crudo, destino: trad, nota: 'Forma idiomática' }],
          sugerencias: indiceDiccionario.lista
            .filter((it) => it && it.espanol && normalizar(it.espanol).includes(normCompleto))
            .slice(0, 6),
        };
      }

      const exacta = indiceDiccionario.mapaEsMapu.get(normCompleto);
      if (exacta) {
        const salidaExacta = esPregunta
          ? `¿${exacta.mapudungun.replace(/[¿?]/g, '')} am?`
          : exacta.mapudungun;
        return {
          traduccion: salidaExacta,
          tipo: `Coincidencia exacta (${exacta.categoria})`,
          ejemplo: exacta.ejemplo,
          desglose: [{ origen: crudo, destino: salidaExacta, nota: exacta.espanol }],
          sugerencias: indiceDiccionario.lista
            .filter(
              (it) =>
                it &&
                it.id !== exacta.id &&
                it.espanol &&
                normalizar(it.espanol).includes(normCompleto)
            )
            .slice(0, 4),
        };
      }

      const preProcesado = crudo
        .replace(/a\s+qu[eé]\s+hora/gi, 'tunten antü mew')
        .replace(/de\s+qu[eé]\s+manera/gi, 'chumngechi')
        .replace(/de\s+nuevo/gi, 'ka wiño')
        .replace(/todos\s+juntos/gi, 'kom trawülelu')
        .replace(/c[oó]mo\s+se\s+llaman/gi, 'iney pingeyngün')
        .replace(/c[oó]mo\s+se\s+llama/gi, 'iney pingey')
        .replace(/no\s+hay/gi, 'ngelay')
        .replace(/por\s+favor/gi, 'fürenen')
        .replace(/buen\s+d[ií]a/gi, 'küme antü')
        .replace(/buenos\s+d[ií]as/gi, 'mari mari')
        .replace(/por\s+la\s+ma[ñn]ana/gi, 'liwen');

      const tokens = preProcesado.split(/\s+/);
      const desglose = new Array();
      const salidaPalabras = new Array();

      let negacionPendiente = false;
      let habitualPendiente = false;
      let condicionalPendiente = false;
      let perifrasisPendiente = null;
      let persPerifrasis = '1s';

      const CATEGORIAS_ANIMADAS = new Set([
        'Familia',
        'Animales',
        'Personas',
        'Parentesco',
        'Fauna',
      ]);
      const PALABRAS_ANIMADAS = new Set([
        'che', 'domo', 'wentru', 'pichiche', 'pichikeche', 'weche', 'fücha', 'kuse',
        'chaw', 'ñuke', 'peñi', 'lamngen', 'ñawe', 'fotüm', 'wenüy', 'kimelfe', 'machi', 'lonko',
        'trewa', 'kawellu', 'mansun', 'waka', 'ufisa', 'kanchu', 'achawall', 'üñüm', 'challwa', 'pangui', 'ngürü',
      ]);

      tokens.forEach((tok, idxTok) => {
        const limpio = normalizar(tok);
        if (!limpio) return;

        if (limpio === 'ngelay') {
          salidaPalabras.push({ texto: 'ngelay', rol: 'verbo' });
          desglose.push({ origen: 'no hay', destino: 'ngelay', nota: 'Existencia negativa' });
          return;
        }

        if (limpio === 'de') {
          salidaPalabras.push({ texto: 'ñi', rol: 'genitivo' });
          desglose.push({ origen: tok, destino: 'ñi', nota: 'Posesivo de 3ª pers. (invierte poseedor)' });
          return;
        }

        if (limpio === 'si') {
          condicionalPendiente = true;
          desglose.push({
            origen: tok,
            destino: '-li- / -fuli- (modo condicional)',
            nota: 'Condicional fusionado al verbo',
          });
          return;
        }

        if (limpio === 'no') {
          negacionPendiente = true;
          desglose.push({ origen: tok, destino: '-la- (sufijo verbal)', nota: 'Negación morfológica' });
          return;
        }

        if (limpio === 'siempre') {
          habitualPendiente = true;
          desglose.push({ origen: tok, destino: '-ke- (sufijo verbal)', nota: 'Aspecto habitual' });
          return;
        }

                // Pronombres reflexivos/recíprocos átonos antes de un verbo ("te vas", "se ven", "nos vemos")
        if (['me', 'te', 'se', 'nos'].includes(limpio) && sigNorm && analizarVerboEs(sigNorm)) {
          desglose.push({
            origen: tok,
            destino: '(reflexivo/recíproco)',
            nota: 'Implícito en la conjugación verbal',
          });
          return;
        }

        const sigNorm = tokens[idxTok + 1] ? normalizar(tokens[idxTok + 1]) : '';
        const sig2Norm = tokens[idxTok + 2] ? normalizar(tokens[idxTok + 2]) : '';
        const esInfinitivo = (w) => /^[a-z]+(ar|er|ir)$/.test(w) && w.length >= 4;

        if (['voy', 'vas', 'va', 'vamos', 'van'].includes(limpio) && sigNorm === 'a' && esInfinitivo(sig2Norm)) {
          const mapaPersIr = { voy: '1s', vas: '2s', va: '3s', vamos: '1p', van: '3p' };
          perifrasisPendiente = 'fut_ir';
          persPerifrasis = mapaPersIr[limpio];
          desglose.push({ origen: `${tok} a`, destino: '-a- (futuro)', nota: 'Perífrasis de futuro inmediato' });
          return;
        }
        if (limpio === 'a' && perifrasisPendiente === 'fut_ir') {
          return;
        }

        if (['quiero', 'quieres', 'quiere', 'queremos', 'quieren'].includes(limpio) && esInfinitivo(sigNorm)) {
          const mapaPersQuerer = { quiero: '1s', quieres: '2s', quiere: '3s', queremos: '1p', quieren: '3p' };
          perifrasisPendiente = 'kupa';
          persPerifrasis = mapaPersQuerer[limpio];
          desglose.push({ origen: tok, destino: 'küpa', nota: 'Partícula desiderativa (querer)' });
          return;
        }

        if (['puedo', 'puedes', 'puede', 'podemos', 'pueden'].includes(limpio) && esInfinitivo(sigNorm)) {
          const mapaPersPoder = { puedo: '1s', puedes: '2s', puede: '3s', podemos: '1p', pueden: '3p' };
          perifrasisPendiente = 'pepi';
          persPerifrasis = mapaPersPoder[limpio];
          desglose.push({ origen: tok, destino: 'pepi', nota: 'Partícula potencial (poder)' });
          return;
        }
        if (perifrasisPendiente && esInfinitivo(limpio)) {
          const baseInf = limpio.slice(0, -2);
          const infoVerboInf = indiceVerbosEsMapu.get(baseInf);
          if (infoVerboInf) {
            if (perifrasisPendiente === 'fut_ir') {
              const formaFut = ensamblarConMotorMorfologico(infoVerboInf.raiz, {
                tiempo: 'fut',
                pers: persPerifrasis,
                negado: negacionPendiente,
              });
              salidaPalabras.push({ texto: formaFut, rol: 'verbo' });
              desglose.push({ origen: tok, destino: formaFut, nota: `Futuro (-a-) de ${infoVerboInf.infEs}` });
            } else {
              const partPre = perifrasisPendiente === 'kupa' ? 'küpa' : 'pepi';
              const formaPres = ensamblarConMotorMorfologico(infoVerboInf.raiz, {
                tiempo: 'pres',
                pers: persPerifrasis,
                negado: negacionPendiente,
              });
              salidaPalabras.push({ texto: `${partPre} ${formaPres}`, rol: 'verbo' });
              desglose.push({ origen: tok, destino: `${partPre} ${formaPres}`, nota: `Perífrasis con ${partPre}` });
            }
            perifrasisPendiente = null;
            negacionPendiente = false;
            return;
          }
          perifrasisPendiente = null;
        }

        if (/^\d+$/.test(limpio)) {
          const n = Number(limpio);
          if (n >= 1 && n <= 9999) {
            const numMapu = numeroAMapudungun(n).toLowerCase();
            salidaPalabras.push({ texto: numMapu, rol: 'num' });
            desglose.push({ origen: tok, destino: numMapu, nota: 'Número' });
            return;
          }
        }

        const analisisVerbo = analizarVerboEs(limpio);
        if (analisisVerbo) {
          const esCond = condicionalPendiente || analisisVerbo.tiempo === 'hip';
          const formaMorf = ensamblarConMotorMorfologico(analisisVerbo.raiz, {
            tiempo: analisisVerbo.tiempo,
            pers: analisisVerbo.pers,
            negado: negacionPendiente,
            habitual: habitualPendiente,
            condicionalSi: condicionalPendiente,
          });
          const etiquetasTiempo = {
            pres: 'presente',
            pas: 'pasado (-fu-)',
            fut: 'futuro (-a-)',
            cond: 'condicional (-afuy-)',
            hip: 'hipotético (-fuli-)',
          };
          salidaPalabras.push({ texto: formaMorf, rol: 'verbo' });
          desglose.push({
            origen: tok,
            destino: formaMorf,
            nota: `Raíz ${analisisVerbo.raiz}- · ${
              esCond && analisisVerbo.tiempo !== 'hip'
                ? 'condicional (-li-)'
                : etiquetasTiempo[analisisVerbo.tiempo]
            }${negacionPendiente ? ' + negación (-no-/-la-)' : ''}${
              habitualPendiente ? ' + habitual (-ke-)' : ''
            }`,
          });
          negacionPendiente = false;
          habitualPendiente = false;
          condicionalPendiente = false;
          return;
        }

        if (negacionPendiente) {
          salidaPalabras.push({ texto: 'müngelay', rol: 'verbo' });
          negacionPendiente = false;
        }
        if (habitualPendiente) {
          salidaPalabras.push({ texto: 'rumel', rol: 'adv' });
          habitualPendiente = false;
        }

        // Predicado no verbal: "es/está/soy/eres + adjetivo" -> verbalización directa (-y / -n / -ymi)
        if (['es', 'esta', 'soy', 'estoy', 'eres', 'estas'].includes(limpio) && ADJETIVOS_ES_MAPU[sigNorm]) {
          const adjBase = ADJETIVOS_ES_MAPU[sigNorm].split('/')[0].trim();
          const consAdj = /[bcdfghjklmnñpqrstvwxyz]$/i.test(adjBase);
          const sufPers =
            limpio === 'soy' || limpio === 'estoy'
              ? consAdj ? 'ün' : 'n'
              : limpio === 'eres' || limpio === 'estas'
              ? consAdj ? 'imi' : 'ymi'
              : consAdj ? 'i' : 'y';
          const predicadoVerbal = `${adjBase}${sufPers}`;
          salidaPalabras.push({ texto: predicadoVerbal, rol: 'verbo' });
          desglose.push({
            origen: `${tok} ${tokens[idxTok + 1]}`,
            destino: predicadoVerbal,
            nota: 'Predicado verbalizado (sin cópula suelta)',
          });
          // Marca el siguiente token para omitirlo en la iteración siguiente
          tokens[idxTok + 1] = '';
          return;
        }

                // Predicado nominal: "es/soy/eres + sustantivo" -> verbalizador "-nge-" (ej. "es hombre" -> "wentrungey")
        if (['es', 'soy', 'eres'].includes(limpio) && sigNorm && !ADJETIVOS_ES_MAPU[sigNorm]) {
          const sustEncontrado = buscarEnDiccionarioEs(sigNorm);
          if (sustEncontrado) {
            const baseSust = sustEncontrado.mapudungun.toLowerCase();
            const sufNge = limpio === 'soy' ? 'ngen' : limpio === 'eres' ? 'ngemi' : 'ngey';
            const verbalizado = `${baseSust}${sufNge}`;
            salidaPalabras.push({ texto: verbalizado, rol: 'verbo' });
            desglose.push({
              origen: `${tok} ${tokens[idxTok + 1]}`,
              destino: verbalizado,
              nota: 'Sustantivo verbalizado con -nge-',
            });
            tokens[idxTok + 1] = '';
            return;
          }
        }

        // Comparativo: "más [adjetivo] que [sustantivo]" -> "doy [adjetivo] [sustantivo] mew"
        if (limpio === 'mas' && ADJETIVOS_ES_MAPU[sigNorm]) {
          salidaPalabras.push({ texto: 'doy', rol: 'adv' });
          desglose.push({ origen: tok, destino: 'doy', nota: 'Comparativo de superioridad' });
          return;
        }
        if (limpio === 'que' && salidaPalabras.some((p) => p.texto === 'doy')) {
          salidaPalabras.push({ texto: 'mew', rol: 'conector' });
          desglose.push({ origen: tok, destino: 'mew', nota: 'Marca de comparación (se pospone)' });
          return;
        }

        // Detectar adverbios terminados en "-mente" (ej. "lentamente" -> "lento" -> "ñochikechi")
        if (limpio.endsWith('mente') && limpio.length > 6) {
          const baseAdv = limpio.slice(0, -5).replace(/a$/, 'o');
          const adjEncontrado = ADJETIVOS_ES_MAPU[baseAdv] || ADJETIVOS_ES_MAPU[limpio.slice(0, -5)];
          if (adjEncontrado) {
            const raizAdv = adjEncontrado.split('/')[0].trim();
            const formaKechi = raizAdv.endsWith('kechi') ? raizAdv : `${raizAdv}kechi`;
            salidaPalabras.push({ texto: formaKechi, rol: 'adv_modo' });
            desglose.push({
              origen: tok,
              destino: formaKechi,
              nota: 'Adverbio de modo (-kechi, antecede al verbo)',
            });
            return;
          }
        }

        if (ADJETIVOS_ES_MAPU[limpio]) {
          salidaPalabras.push({ texto: ADJETIVOS_ES_MAPU[limpio], rol: 'adj' });
          desglose.push({
            origen: tok,
            destino: ADJETIVOS_ES_MAPU[limpio],
            nota: 'Adjetivo / Modificador',
          });
          return;
        }

        if (CONECTORES_ES_MAPU[limpio]) {
          const esPos = ['tañi', 'tami', 'taiñ', 'tamün'].includes(CONECTORES_ES_MAPU[limpio]);
          const esDem = ['tüfa / tüfachi', 'tüfey / feychi', 'tiyechi'].includes(CONECTORES_ES_MAPU[limpio]);
          salidaPalabras.push({
            texto: CONECTORES_ES_MAPU[limpio],
            rol: esPos ? 'pos' : esDem ? 'dem' : 'conector',
          });
          desglose.push({ origen: tok, destino: CONECTORES_ES_MAPU[limpio], nota: 'Partícula / Pronombre' });
          return;
        }

        if (ARTICULOS_IGNORAR.has(limpio)) {
          desglose.push({ origen: tok, destino: '(omitido)', nota: 'Artículo / nexo' });
          return;
        }

        let encontrada = buscarEnDiccionarioEs(limpio);
        let esPlural = false;

        if (!encontrada && limpio.length > 3) {
          if (limpio.endsWith('es')) {
            encontrada = buscarEnDiccionarioEs(limpio.slice(0, -2));
            if (encontrada) esPlural = true;
          }
          if (!encontrada && limpio.endsWith('s')) {
            encontrada = buscarEnDiccionarioEs(limpio.slice(0, -1));
            if (encontrada) esPlural = true;
          }
        }

        if (encontrada) {
          const baseMapu = encontrada.mapudungun.toLowerCase();
          const esAnimado =
            CATEGORIAS_ANIMADAS.has(encontrada.categoria) || PALABRAS_ANIMADAS.has(baseMapu);
          const palabraMapu = esPlural && esAnimado ? `pu ${baseMapu}` : baseMapu;
          salidaPalabras.push({ texto: palabraMapu, rol: 'sust' });
          desglose.push({
            origen: tok,
            destino: palabraMapu,
            nota: `${encontrada.categoria} (${encontrada.espanol})${
              esPlural && !esAnimado ? ' · inanimado sin pu' : ''
            }`,
          });
        } else {
          const limpiaIntacta = tok.replace(/[¿?¡!]/g, '');
          salidaPalabras.push({ texto: limpiaIntacta, rol: 'sust' });
          desglose.push({
            origen: tok,
            destino: limpiaIntacta,
            nota: 'Se mantiene intacta',
          });
        }
      });
      if (negacionPendiente) salidaPalabras.push({ texto: 'müngelay', rol: 'verbo' });
      if (habitualPendiente) salidaPalabras.push({ texto: 'rumel', rol: 'adv' });
      if (condicionalPendiente) salidaPalabras.push({ texto: 'may', rol: 'conector' });

      const itemsOrden = salidaPalabras.map((el) =>
        typeof el === 'string' ? { texto: el, rol: 'conector' } : el
      );

      // 1A. Adverbios de modo (-kechi) o adjetivos después de un verbo van ANTES del verbo
      for (let i = 1; i < itemsOrden.length; i++) {
        const actual = itemsOrden[i];
        const anterior = itemsOrden[i - 1];
        const siguiente = itemsOrden[i + 1];

        if (actual.rol === 'adv_modo' && anterior.rol === 'verbo') {
          itemsOrden[i - 1] = actual;
          itemsOrden[i] = anterior;
          continue;
        }

        if (actual.rol === 'adj' && anterior.rol === 'verbo' && (!siguiente || siguiente.rol !== 'sust')) {
          const base = actual.texto.split('/')[0].trim();
          const formaAdv =
            base === 'kümele'
              ? 'küme'
              : base === 'wedalküle'
              ? 'weda'
              : base.endsWith('kechi')
              ? base
              : `${base}kechi`;
          itemsOrden[i - 1] = { texto: formaAdv, rol: 'adv_modo' };
          itemsOrden[i] = anterior;
        }
      }

      // 1B. Regla de Frase Nominal estricta: Adjetivo antes del Sustantivo
      for (let i = 1; i < itemsOrden.length; i++) {
        if (itemsOrden[i].rol === 'adj' && itemsOrden[i - 1].rol === 'sust') {
          const temp = itemsOrden[i - 1];
          itemsOrden[i - 1] = itemsOrden[i];
          itemsOrden[i] = temp;
        }
      }

      const conGenitivo = new Array();
      for (let i = 0; i < itemsOrden.length; i++) {
        if (
          i + 2 < itemsOrden.length &&
          itemsOrden[i].rol === 'sust' &&
          itemsOrden[i + 1].rol === 'genitivo'
        ) {
          const poseido = itemsOrden[i];
          if (itemsOrden[i + 2].rol === 'pos' && i + 3 < itemsOrden.length) {
            conGenitivo.push(itemsOrden[i + 2].texto);
            conGenitivo.push(itemsOrden[i + 3].texto);
            conGenitivo.push('ñi');
            conGenitivo.push(poseido.texto);
            i += 3;
          } else {
            conGenitivo.push(itemsOrden[i + 2].texto);
            conGenitivo.push('ñi');
            conGenitivo.push(poseido.texto);
            i += 2;
          }
        } else if (itemsOrden[i].rol !== 'genitivo') {
          conGenitivo.push(itemsOrden[i].texto);
        }
      }

      const reordenadas = new Array();
      for (let i = 0; i < conGenitivo.length; i++) {
        if (conGenitivo[i] === 'mew' && i + 1 < conGenitivo.length) {
          const siguiente = conGenitivo[i + 1];
          const esPosesivo = ['tañi', 'tami', 'taiñ', 'tamün'].includes(siguiente);
          if (esPosesivo && i + 2 < conGenitivo.length) {
            reordenadas.push(siguiente);
            reordenadas.push(conGenitivo[i + 2]);
            reordenadas.push('mew');
            i += 2;
          } else {
            reordenadas.push(siguiente);
            reordenadas.push('mew');
            i++;
          }
        } else {
          reordenadas.push(conGenitivo[i]);
        }
      }

      const fraseLimpia = reordenadas
        .join(' ')
        .replace(/[¿?¡!]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      let textoCapitalizado = fraseLimpia
        ? fraseLimpia.charAt(0).toUpperCase() + fraseLimpia.slice(1)
        : '';

      if (esPregunta && textoCapitalizado) {
        textoCapitalizado = `¿${textoCapitalizado} am?`;
      }

      const sugerencias = indiceDiccionario.lista
        .filter((it) => it && it.espanol && normalizar(it.espanol).includes(normCompleto))
        .slice(0, 6);

      return {
        traduccion: textoCapitalizado || '—',
        tipo: `Motor morfológico + ${indiceDiccionario.lista.length} entradas del diccionario`,
        desglose,
        sugerencias,
      };
    } else {
      const exacta = indiceDiccionario.mapaMapuEs.get(normCompleto);
      if (exacta) {
        return {
          traduccion: exacta.espanol,
          tipo: `Coincidencia exacta (${exacta.categoria})`,
          ejemplo: exacta.ejemplo,
          desglose: [{ origen: crudo, destino: exacta.espanol, nota: exacta.mapudungun }],
          sugerencias: new Array(),
        };
      }

      const tokens = crudo.split(/\s+/);
      const desglose = new Array();
      const salida = new Array();

      tokens.forEach((tok) => {
        const limpio = normalizar(tok);
        if (!limpio) return;
        const encontrada = indiceDiccionario.mapaMapuEs.get(limpio);
        if (encontrada) {
          salida.push(encontrada.espanol.toLowerCase());
          desglose.push({ origen: tok, destino: encontrada.espanol, nota: encontrada.categoria });
        } else {
          const limpiaIntacta = tok.replace(/[¿?¡!]/g, '');
          salida.push(limpiaIntacta);
          desglose.push({ origen: tok, destino: limpiaIntacta, nota: 'Se mantiene intacta' });
        }
      });

      const fraseEs = salida.join(' ');
      return {
        traduccion: fraseEs ? fraseEs.charAt(0).toUpperCase() + fraseEs.slice(1) : '—',
        tipo: 'Traducción Mapudungun → Español',
        desglose,
        sugerencias: indiceDiccionario.lista
          .filter((it) => it && it.mapudungun && normalizar(it.mapudungun).includes(normCompleto))
          .slice(0, 6),
      };
    }
  }, [textoEntrada, direccion, indiceDiccionario, indiceVerbosEsMapu]);

  const copiarTraduccion = () => {
    if (!resultado?.traduccion) return;
    navigator.clipboard.writeText(resultado.traduccion);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };
  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Languages className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-lg font-bold text-white">
              Traductor {direccion === 'es-mapu' ? 'Español → Mapudungun' : 'Mapudungun → Español'}
            </h2>
            <p className="text-xs text-slate-400">
              Con reglas de conjugación y morfología + {indiceDiccionario.lista.length} entradas
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDireccion((d) => (d === 'es-mapu' ? 'mapu-es' : 'es-mapu'));
            if (resultado?.traduccion && resultado.traduccion !== '—') {
              setTextoEntrada(resultado.traduccion);
            }
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-sky-600 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
          <span>Invertir idioma</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
              {direccion === 'es-mapu' ? 'Texto en Español' : 'Texto en Mapudungun'}
            </span>
            {textoEntrada && (
              <button
                type="button"
                onClick={() => setTextoEntrada('')}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-300 transition"
              >
                <Eraser className="w-3.5 h-3.5" /> Limpiar
              </button>
            )}
          </div>

          <textarea
            rows={4}
            value={textoEntrada}
            onChange={(e) => setTextoEntrada(e.target.value)}
            placeholder={
              direccion === 'es-mapu'
                ? 'Escribe frases, verbos conjugados (ej: donde estabas?, no sabíamos)...'
                : 'Escribe en Alfabeto Unificado...'
            }
            className="w-full bg-transparent text-base sm:text-lg text-white placeholder-slate-600 focus:outline-none resize-none"
          />

          {!textoEntrada.trim() && (
            <p className="text-[11px] text-rose-300/85 bg-rose-950/35 border border-rose-500/25 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5 leading-snug">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Nota: A mayor complejidad de la oración o uso de modismos, mayor es la probabilidad de imprecisión en la traducción automática.
              </span>
            </p>
          )}

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
            {(direccion === 'es-mapu'
              ? ['donde estabas?', 'no sabíamos', 'Buenos días', 'Agua', '2026']
              : ['Mari mari', 'Chaltu may', 'Ko', 'Antü', 'Kümelekan']
            ).map((ej) => (
              <button
                key={ej}
                type="button"
                onClick={() => setTextoEntrada(ej)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition"
              >
                {ej}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/90 border border-emerald-500/30 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              {direccion === 'es-mapu' ? 'Traducción en Mapudungun' : 'Traducción en Español'}
            </span>

            {resultado?.traduccion && (
              <button
                type="button"
                onClick={copiarTraduccion}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white text-xs font-semibold transition"
              >
                {copiado ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiado ? 'Copiado' : 'Copiar'}</span>
              </button>
            )}
          </div>

          <div className="min-h-[96px] flex items-center">
            {resultado ? (
              <p className="text-xl sm:text-2xl font-extrabold text-amber-300 break-words">
                {resultado.traduccion}
              </p>
            ) : (
              <p className="text-sm text-slate-600 italic">
                La traducción aparecerá aquí automáticamente...
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>{resultado ? resultado.tipo : 'Listo para traducir'}</span>
          </div>
        </div>
      </div>

      {resultado && resultado.desglose.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            Desglose morfológico y léxico
          </h3>
          <div className="flex flex-wrap gap-2">
            {resultado.desglose.map((d, i) => (
              <div
                key={i}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-0.5"
              >
                <div className="text-slate-400">{d.origen}</div>
                <div className="font-bold text-emerald-300">{d.destino}</div>
                <div className="text-[10px] text-slate-500">{d.nota}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {resultado && resultado.sugerencias.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Entradas relacionadas en el Diccionario
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {resultado.sugerencias.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTextoEntrada(direccion === 'es-mapu' ? sug.espanol : sug.mapudungun)}
                className="text-left p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 transition"
              >
                <div className="text-xs font-bold text-white">{sug.mapudungun}</div>
                <div className="text-[11px] text-slate-400">{sug.espanol}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
