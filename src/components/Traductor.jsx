import { useState, useMemo } from 'react';
import {
  Languages,
  ArrowRightLeft,
  Copy,
  Check,
  Eraser,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { DICCIONARIO_ITEMS } from '../utils/diccionarioData';
import { numeroAMapudungun } from '../utils/numerosMapudungun';

const ARTICULOS_IGNORAR = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'de', 'del', 'al', 'a', 'que', 'es', 'son', 'se', 'lo', 'le',
]);

const FRASES_IDIOMA_ES_MAPU = {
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
};

const CONECTORES_ES_MAPU = {
  yo: 'iñche',
  tu: 'eymi',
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
  tambien: 'ka',
  en: 'mew',
  con: 'engu',
  por: 'mew',
  para: 'mew',
  si: 'may',
  no: 'müngelay',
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

export default function Traductor({ items = DICCIONARIO_ITEMS }) {
  const [textoEntrada, setTextoEntrada] = useState('');
  const [direccion, setDireccion] = useState('es-mapu');
  const [copiado, setCopiado] = useState(false);

  // Indexa TODAS las 5.000 entradas del diccionario (frases, sinónimos y palabras clave)
  const indiceDiccionario = useMemo(() => {
    const mapaEsMapu = new Map();
    const mapaPalabrasClaveEs = new Map();
    const mapaMapuEs = new Map();

    const lista = Array.isArray(items) && items.length > 0 ? items : DICCIONARIO_ITEMS;

    // Ordenamos primero las entradas más cortas para que las palabras directas tengan prioridad
    const ordenados = [...lista].sort(
      (a, b) => String(a?.espanol || '').length - String(b?.espanol || '').length
    );

    ordenados.forEach((item) => {
      if (!item || !item.mapudungun || !item.espanol) return;
      const mapuLimpio = item.mapudungun.trim();
      const espNorm = normalizar(item.espanol);
      const mapuNorm = normalizar(mapuLimpio);

      // 1. Índice completo en español
      if (espNorm && !mapaEsMapu.has(espNorm)) {
        mapaEsMapu.set(espNorm, item);
      }

      // 2. Índice por sinónimos separados por coma, barra o paréntesis
      item.espanol.split(/[/,;()]/).forEach((parte) => {
        const pNorm = normalizar(parte);
        if (pNorm && !mapaEsMapu.has(pNorm)) {
          mapaEsMapu.set(pNorm, item);
        }

        // 3. Índice por cada palabra significativa dentro de las definiciones
        pNorm.split(/\s+/).forEach((palabra) => {
          if (palabra.length >= 2 && !ARTICULOS_IGNORAR.has(palabra)) {
            if (!mapaPalabrasClaveEs.has(palabra)) {
              mapaPalabrasClaveEs.set(palabra, item);
            }
          }
        });
      });

      // 4. Índice Mapudungun -> Español
      if (mapuNorm && !mapaMapuEs.has(mapuNorm)) {
        mapaMapuEs.set(mapuNorm, item);
      }
      mapuNorm.split(/\s+/).forEach((palMapu) => {
        if (palMapu.length >= 2 && !mapaMapuEs.has(palMapu)) {
          mapaMapuEs.set(palMapu, item);
        }
      });
    });

    return { mapaEsMapu, mapaPalabrasClaveEs, mapaMapuEs, lista };
  }, [items]);

    // Índice de raíces verbales mapuches desde los infinitivos de las 5.001 entradas
  const indiceVerbosEsMapu = useMemo(() => {
    const mapa = new Map();
    indiceDiccionario.lista.forEach((item) => {
      if (!item || !item.mapudungun || !item.espanol) return;
      const mapu = item.mapudungun.trim().toLowerCase();
      // Detecta infinitivos en mapudungun (terminados en -n o -ün)
      if (!/^[a-zñü]+(ün|n)$/i.test(mapu) || mapu.length < 3) return;
      const raiz = mapu.endsWith('ün') ? mapu.slice(0, -2) : mapu.slice(0, -1);

      item.espanol.split(/[/,;()]/).forEach((parte) => {
        const infEs = normalizar(parte).replace(/^a\s+/, '');
        if (/^[a-z]+(ar|er|ir)$/.test(infEs) && infEs.length >= 4) {
          const baseEs = infEs.slice(0, -2); // Ej: "camin" de "caminar"
          if (!mapa.has(baseEs)) {
            mapa.set(baseEs, { raiz, infMapu: mapu, infEs });
          }
        }
      });
    });
    return mapa;
  }, [indiceDiccionario.lista]);

  const intentarConjugarVerboEs = (palabraNorm) => {
    // Irregulares muy frecuentes en español -> forma directa en mapudungun
    const IRREGULARES = {
      voy: 'amun', vas: 'amuymi', va: 'amuy', vamos: 'amuiñ', van: 'amuyngün',
      vengo: 'küpan', vienes: 'küpaymi', viene: 'küpay', venimos: 'küpaiñ', vienen: 'küpayngün',
      veo: 'pen', ves: 'peymi', ve: 'pey', vemos: 'peiñ', ven: 'peyngün',
      se: 'kimün', sabes: 'kimimi', sabe: 'kimi', sabemos: 'kimiñ', saben: 'kimingün',
      tengo: 'nien', tienes: 'nieymi', tiene: 'niey', tenemos: 'nieiñ', tienen: 'nieyngün',
      quiero: 'ayün', quieres: 'ayüymi', quiere: 'ayüy', queremos: 'ayüiñ', quieren: 'ayüyngün',
      estoy: 'mülen', estas: 'müleymi', esta: 'müley', estamos: 'müleiñ', estan: 'müleyngün',
    };
    if (IRREGULARES[palabraNorm]) {
      return { forma: IRREGULARES[palabraNorm], nota: 'Verbo conjugado' };
    }

    // Patrones regulares de conjugación en español (-ar, -er, -ir)
    const PATRONES = [
      { suf: 'aremos', pers: '1p', tiempo: 'fut' },
      { suf: 'eremos', pers: '1p', tiempo: 'fut' },
      { suf: 'iremos', pers: '1p', tiempo: 'fut' },
      { suf: 'amos', pers: '1p', tiempo: 'pres' },
      { suf: 'emos', pers: '1p', tiempo: 'pres' },
      { suf: 'imos', pers: '1p', tiempo: 'pres' },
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
          const { raiz, infEs } = infoVerbo;
          const cons = /[mnñlrwy]$/i.test(raiz);
          const sufPers = {
            '1s': cons ? 'ün' : 'n',
            '2s': cons ? 'imi' : 'ymi',
            '3s': cons ? 'i' : 'y',
            '1p': cons ? 'iñ' : 'iñ',
            '3p': cons ? 'ingün' : 'yngün',
          }[pat.pers];

          const forma =
            pat.tiempo === 'fut'
              ? `${raiz}a${sufPers.replace(/^ü/, '').replace(/^i/, 'y')}`
              : `${raiz}${sufPers}`;

          return { forma, nota: `Verbo (${infEs} · ${pat.tiempo === 'fut' ? 'futuro' : 'presente'})` };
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
      // 1. Números del 1 al 9999
      if (/^\d+$/.test(normCompleto)) {
        const n = Number(normCompleto);
        if (n >= 1 && n <= 9999) {
          return {
            traduccion: numeroAMapudungun(n),
            tipo: 'Traducción numérica exacta',
            desglose: [{ origen: crudo, destino: numeroAMapudungun(n), nota: 'Numeral' }],
            sugerencias: [],
          };
        }
      }

      // 2. Expresiones idiomáticas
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

      // 3. Coincidencia exacta en las 5.000 entradas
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

      // 4. Traducción palabra por palabra usando las 5.000 entradas + plurales
      const tokens = crudo.split(/\s+/);
      const desglose = [];
      const salidaPalabras = [];

      tokens.forEach((tok) => {
        const limpio = normalizar(tok);
        if (!limpio) return;

        if (/^\d+$/.test(limpio)) {
          const n = Number(limpio);
          if (n >= 1 && n <= 9999) {
            const numMapu = numeroAMapudungun(n).toLowerCase();
            salidaPalabras.push(numMapu);
            desglose.push({ origen: tok, destino: numMapu, nota: 'Número' });
            return;
          }
        }

        if (CONECTORES_ES_MAPU[limpio]) {
          salidaPalabras.push(CONECTORES_ES_MAPU[limpio]);
          desglose.push({ origen: tok, destino: CONECTORES_ES_MAPU[limpio], nota: 'Partícula / Verbo' });
          return;
        }

        if (ARTICULOS_IGNORAR.has(limpio)) {
          desglose.push({ origen: tok, destino: '(omitido)', nota: 'Artículo / nexo' });
          return;
        }

                // Intenta conjugar si es un verbo en español
        const verboConj = intentarConjugarVerboEs(limpio);
        if (verboConj) {
          salidaPalabras.push(verboConj.forma);
          desglose.push({ origen: tok, destino: verboConj.forma, nota: verboConj.nota });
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

   // Reordena posposición "mew" ("en X" -> "X mew" y "en mi/tu X" -> "tañi/tami X mew")
   const reordenadas = [];
   for (let i = 0; i < salidaPalabras.length; i++) {
     if (salidaPalabras[i] === 'mew' && i + 1 < salidaPalabras.length) {
       const siguiente = salidaPalabras[i + 1];
       const esPosesivo = ['tañi', 'tami', 'taiñ'].includes(siguiente);
       if (esPosesivo && i + 2 < salidaPalabras.length) {
         reordenadas.push(siguiente);
         reordenadas.push(salidaPalabras[i + 2]);
         reordenadas.push('mew');
         i += 2;
       } else {
         reordenadas.push(siguiente);
         reordenadas.push('mew');
         i++;
       }
     } else {
       reordenadas.push(salidaPalabras[i]);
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
        tipo: `Traducción usando las ${indiceDiccionario.lista.length} entradas del diccionario`,
        desglose,
        sugerencias,
      };

    } else {
      // Dirección Mapudungun -> Español
      const exacta = indiceDiccionario.mapaMapuEs.get(normCompleto);
      if (exacta) {
        return {
          traduccion: exacta.espanol,
          tipo: `Coincidencia exacta (${exacta.categoria})`,
          ejemplo: exacta.ejemplo,
          desglose: [{ origen: crudo, destino: exacta.espanol, nota: exacta.mapudungun }],
          sugerencias: [],
        };
      }

      const tokens = crudo.split(/\s+/);
      const desglose = [];
      const salida = [];

      tokens.forEach((tok) => {
        const limpio = normalizar(tok);
        if (!limpio) return;
        const encontrada = indiceDiccionario.mapaMapuEs.get(limpio);
        if (encontrada) {
          salida.push(encontrada.espanol.toLowerCase());
          desglose.push({ origen: tok, destino: encontrada.espanol, nota: encontrada.categoria });
        } else {
          salida.push(`[${limpio}]`);
          desglose.push({ origen: tok, destino: 'Sin coincidencia', nota: 'No hallada' });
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
  }, [textoEntrada, direccion, indiceDiccionario]);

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
              Conectado a las {indiceDiccionario.lista.length} entradas del diccionario · Funciona sin internet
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

      {/* CAJAS DE ENTRADA Y SALIDA */}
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
                ? 'Escribe cualquier palabra, número o frase...'
                : 'Escribe en Alfabeto Unificado...'
            }
            className="w-full bg-transparent text-base sm:text-lg text-white placeholder-slate-600 focus:outline-none resize-none"
          />

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
            {(direccion === 'es-mapu'
              ? ['Buenos días', 'Muchas gracias', 'Agua', 'Sol', '2026']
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

      {/* DESGLOSE PALABRA POR PALABRA */}
      {resultado && resultado.desglose.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            Desglose término por término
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

      {/* SUGERENCIAS DEL DICCIONARIO */}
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