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
  'de', 'del', 'a', 'que', 'es', 'son', 'se', 'lo', 'le',
]);

const FRASES_IDIOMA_ES_MAPU = {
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
    como: 'chum',
  cuanta: 'tunten',
  cuantas: 'tunten',
  sabado: 'kayukon antü',
  domingo: 'küyen antü',
  lunes: 'kiñekon antü',
  martes: 'epukon antü',
  miercoles: 'külakon antü',
  jueves: 'melikon antü',
  viernes: 'kechukon antü',
  casamiento: 'ngapitun',
  boda: 'ngapitun',
  jardin: 'rayenwe / tukukanwe',

  ningun: 'kiñe no rume',
  ninguno: 'kiñe no rume',
  ninguna: 'kiñe no rume',
  cero: 'chem no rume',
  casi: 'fül',
  nadie: 'iney no rume',
  nada: 'chem no rume',
  nunca: 'turpu',
  
  yo: 'iñche',
  tu: 'tami',
  tus: 'tami',
  el: 'fey',
  ella: 'fey',
  nosotros: 'iñchiñ',
  nosotras: 'iñchiñ',
  ustedes: 'eymün',
  ellos: 'fey engün',
  ellas: 'fey engün',
  mi: 'tañi',
  mis: 'tañi',
  su: 'tañi',
  nuestro: 'taiñ',
  nuestra: 'taiñ',
  y: 'ka',
  o: 'kam',
  tambien: 'ka',
  en: 'mew',
  al: 'mew',
  con: 'engu',
  por: 'mew',
  para: 'mew',
  hoy: 'fachantü',
  ayer: 'wiya',
  manana: 'wüle',
  aqui: 'faw',
  alla: 'üyew',
  muy: 'rume',
  hay: 'müley',
  vez: 'rupan',
  correcto: 'küme / nor',
  correcta: 'küme / nor',
  donde: 'chew',
  quien: 'iney',
  cuando: 'chumül',
  cuanto: 'tunten',
  cuantos: 'tunten',
  hola: 'mari mari',
  me: 'iñche mew',
  te: 'eymi mew',
  amor: 'piwke / ayün',
  sal: 'chadi',
  agua: 'ko',
  pan: 'kofke',
  ayudas: 'kelluymi',
  ayudar: 'kellun',
  puedes: 'pepimi',
  pasar: 'elun',
};

const ADJETIVOS_ES_MAPU = {
    seco: 'angkün',
  seca: 'angkün',
  secos: 'angkün',
  secas: 'angkün',

  amistoso: 'wenüy / küme',
  amistosa: 'wenüy / küme',
  amistosos: 'wenüy / küme',
  amigable: 'wenüy / küme',
  amable: 'küme piwke',
  bueno: 'küme',
  buena: 'küme',
  buenos: 'küme',
  buenas: 'küme',
  malo: 'weda',
  mala: 'weda',
  malos: 'weda',
  malas: 'weda',
  grande: 'fütra',
  grandes: 'fütake',
  pequeno: 'pichi',
  pequena: 'pichi',
  pequenos: 'pichike',
  pequenas: 'pichike',
  chico: 'pichi',
  chica: 'pichi',
  hermoso: 'küme ad',
  hermosa: 'küme ad',
  bonito: 'küme ad',
  bonita: 'küme ad',
  lindo: 'küme ad',
  linda: 'küme ad',
  feo: 'weda ad',
  fea: 'weda ad',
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
  azul: 'kallfü',
  verde: 'karü',
  amarillo: 'chod',
  amarilla: 'chod',
  frio: 'wütre / firkü',
  fria: 'wütre / firkü',
  caliente: 'are / eñum',
  tibio: 'eñum',
  tibia: 'eñum',
  feliz: 'ayüwkülelu',
  alegre: 'ayüwkülelu',
  triste: 'weñangkülelu',
  enojado: 'illkulelu',
  enojada: 'illkulelu',
  fuerte: 'newen',
  rapido: 'matu / lef',
  rapida: 'matu / lef',
  lento: 'ñochi',
  lenta: 'ñochi',
  nuevo: 'we',
  nueva: 'we',
  viejo: 'fücha / kuse',
  vieja: 'kuse',
  alto: 'fütra püra',
  alta: 'fütra püra',
  limpio: 'lif',
  limpia: 'lif',
  sucio: 'pod',
  sucia: 'pod',
  dulce: 'kochi',
  salado: 'kotrü',
  salada: 'kotrü',
  rico: 'küme / kochi',
  rica: 'küme / kochi',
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
  se: { raiz: 'kim', pers: '1s', tiempo: 'pres', inf: 'saber' },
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
        .replace(/c[oó]mo\s+se\s+llaman/gi, 'iney pingeyngün')
        .replace(/c[oó]mo\s+se\s+llama/gi, 'iney pingey')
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

      tokens.forEach((tok) => {
        const limpio = normalizar(tok);
        if (!limpio) return;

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

        if (/^\d+$/.test(limpio)) {
          const n = Number(limpio);
          if (n >= 1 && n <= 9999) {
            const numMapu = numeroAMapudungun(n).toLowerCase();
            salidaPalabras.push(numMapu);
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
          salidaPalabras.push(formaMorf);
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
          salidaPalabras.push('müngelay');
          negacionPendiente = false;
        }
        if (habitualPendiente) {
          salidaPalabras.push('rumel');
          habitualPendiente = false;
        }

                if (ADJETIVOS_ES_MAPU[limpio]) {
          salidaPalabras.push({ texto: ADJETIVOS_ES_MAPU[limpio], esAdj: true });
          desglose.push({
            origen: tok,
            destino: ADJETIVOS_ES_MAPU[limpio],
            nota: 'Adjetivo (antecede al sustantivo)',
          });
          return;
        }

        if (CONECTORES_ES_MAPU[limpio]) {
          salidaPalabras.push(CONECTORES_ES_MAPU[limpio]);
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
          const palabraMapu = esPlural ? `pu ${baseMapu}` : baseMapu;
          salidaPalabras.push(palabraMapu);
          desglose.push({
            origen: tok,
            destino: palabraMapu,
            nota: `${encontrada.categoria} (${encontrada.espanol})`,
          });
        } else {
          const limpiaIntacta = tok.replace(/[¿?¡!]/g, '');
          salidaPalabras.push(limpiaIntacta);
          desglose.push({
            origen: tok,
            destino: limpiaIntacta,
            nota: 'Se mantiene intacta',
          });
        }
      });

      if (negacionPendiente) salidaPalabras.push('müngelay');
      if (habitualPendiente) salidaPalabras.push('rumel');
      if (condicionalPendiente) salidaPalabras.push('may');

      // Normaliza elementos a { texto, esAdj }
      const itemsOrden = salidaPalabras.map((el) =>
        typeof el === 'string' ? { texto: el, esAdj: false } : el
      );

      // En mapudungun el adjetivo va ANTES del sustantivo ("trewa" + "wenüy" -> "wenüy trewa")
      for (let i = 1; i < itemsOrden.length; i++) {
        if (itemsOrden[i].esAdj && !itemsOrden[i - 1].esAdj) {
          const temp = itemsOrden[i - 1];
          itemsOrden[i - 1] = itemsOrden[i];
          itemsOrden[i] = temp;
        }
      }

      const soloTextos = itemsOrden.map((el) => el.texto);

      // Reordena posposición "mew" ("en X" -> "X mew" y "en mi/tu X" -> "tañi/tami X mew")
      const reordenadas = new Array();
      for (let i = 0; i < soloTextos.length; i++) {
        if (soloTextos[i] === 'mew' && i + 1 < soloTextos.length) {
          const siguiente = soloTextos[i + 1];
          const esPosesivo = ['tañi', 'tami', 'taiñ'].includes(siguiente);
          if (esPosesivo && i + 2 < soloTextos.length) {
            reordenadas.push(siguiente);
            reordenadas.push(soloTextos[i + 2]);
            reordenadas.push('mew');
            i += 2;
          } else {
            reordenadas.push(siguiente);
            reordenadas.push('mew');
            i++;
          }
        } else {
          reordenadas.push(soloTextos[i]);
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
