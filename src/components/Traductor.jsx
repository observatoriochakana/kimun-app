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
  'de', 'del', 'al', 'a', 'que', 'es', 'son', 'esta', 'está',
]);

// Frases cotidianas y construcciones verbales propias del mapudungun
const FRASES_IDIOMA_ES_MAPU = {
  'tienes hambre': '¿Ngüñüymi am?',
  'tengo hambre': 'Ngüñün',
  'tiene hambre': 'Ngüñüy',
  'tienes sed': '¿Wüywüymi am?',
  'tengo sed': 'Wüywün',
  'tienes frio': '¿Wütreymi am?',
  'tengo frio': 'Wütren',
  'tienes sueno': '¿Umawtuymi am?',
  'tengo sueno': 'Umawtun',
  'como estas': '¿Chumleymi am?',
  'como esta': '¿Chumley am?',
  'estoy bien': 'Kümelekan',
  'estoy muy bien': 'Rume kümelekan',
  'como te llamas': '¿Iney pingeymi am?',
  'me llamo': 'Iñche ... pingen',
  'de donde eres': '¿Chew tuwimi am?',
  'donde vives': '¿Chew müleymi am?',
  'te quiero': 'Piwkeyeyu',
  'te amo': 'Rume piwkeyeyu',
  'muchas gracias': 'Chaltu may / Fütra chaltu',
  'gracias': 'Chaltu may',
  'buenos dias': 'Mari mari',
  'buenas tardes': 'Mari mari',
  'buenas noches': 'Mari mari',
  'hasta luego': 'Pewkallal',
  'hasta pronto': 'Pewkallal',
  'nos vemos': 'Pewkallal',
  'que tengas buen dia': 'Küme antü nieaymi',
  'bienvenido': 'Küme akunge',
  'bienvenida': 'Küme akunge',
  'no entiendo': 'Kimlan',
  'entiendo': 'Kimün',
  'no se': 'Kimlan',
  'yo se': 'Kimün',
  'vamos': 'Amuyu / Amuiñ',
  'ven': 'Küpange',
  'ven aqui': 'Faw küpange',
  'sientate': 'Anünge',
  'entra': 'Konpange',
  'pasa': 'Konpange',
  'hablemos': 'Nütramkayu',
  'conversamos': 'Nütramkayiñ',
};

const CONECTORES_ES_MAPU = {
      cuanto: 'tunten',
  cuanta: 'tunten',
  cuantos: 'tunten',
  cuantas: 'tunten',
  donde: 'chew',
  quien: 'iney',
  que: 'chem',
  como: 'chumngechi',
  cuando: 'chumül',
  hay: 'müley',
  esta: 'müley',
  estan: 'müleyngün',
  casa: 'ruka',
  casas: 'pu ruka',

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
  mucho: 'fütra / alün',
  muy: 'rume',
  bueno: 'küme',
  buena: 'küme',
  grande: 'fütra',
  pequeno: 'pichi',
  pequena: 'pichi',
  nuevo: 'we',
  nueva: 'we',
  hambre: 'ngüñün',
  sed: 'wüywün',
  frio: 'wütre',
  calor: 'are',
  tengo: 'nien',
  tienes: 'nieymi',
  tiene: 'niey',
  tenemos: 'nieyiñ',
  quiero: 'ayün',
  quieres: 'ayüymi',
  quiere: 'ayüy',
  voy: 'amun',
  vas: 'amuymi',
  va: 'amuy',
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

  const indiceDiccionario = useMemo(() => {
    const mapaEsMapu = new Map();
    const mapaMapuEs = new Map();

    (Array.isArray(items) ? items : []).forEach((item) => {
      if (!item || !item.mapudungun || !item.espanol) return;
      const mapuLimpio = item.mapudungun.trim();
      const espNorm = normalizar(item.espanol);
      const mapuNorm = normalizar(mapuLimpio);

      if (espNorm && !mapaEsMapu.has(espNorm)) {
        mapaEsMapu.set(espNorm, item);
      }
      item.espanol.split(/[/,]/).forEach((parte) => {
        const pNorm = normalizar(parte);
        if (pNorm && !mapaEsMapu.has(pNorm)) {
          mapaEsMapu.set(pNorm, item);
        }
      });

      if (mapuNorm && !mapaMapuEs.has(mapuNorm)) {
        mapaMapuEs.set(mapuNorm, item);
      }
    });

    return { mapaEsMapu, mapaMapuEs };
  }, [items]);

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

      // 2. Frases cotidianas y construcciones idiomáticas
      if (FRASES_IDIOMA_ES_MAPU[normCompleto]) {
        const trad = FRASES_IDIOMA_ES_MAPU[normCompleto];
        return {
          traduccion: trad,
          tipo: 'Expresión natural en Mapudungun',
          desglose: [{ origen: crudo, destino: trad, nota: 'Forma verbal / idiomática' }],
          sugerencias: items
            .filter((it) => it && it.espanol && normalizar(it.espanol).includes(normCompleto))
            .slice(0, 4),
        };
      }

      // 3. Coincidencia exacta en el diccionario
      const exacta = indiceDiccionario.mapaEsMapu.get(normCompleto);
      if (exacta) {
        const salidaExacta = esPregunta
          ? `¿${exacta.mapudungun} am?`
          : exacta.mapudungun;
        return {
          traduccion: salidaExacta,
          tipo: `Coincidencia exacta (${exacta.categoria})`,
          ejemplo: exacta.ejemplo,
          desglose: [{ origen: crudo, destino: salidaExacta, nota: exacta.espanol }],
          sugerencias: [],
        };
      }

      // 4. Traducción palabra por palabra (limpiando signos de cada token)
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
          desglose.push({ origen: tok, destino: CONECTORES_ES_MAPU[limpio], nota: 'Verbo / Partícula' });
          return;
        }

        if (ARTICULOS_IGNORAR.has(limpio)) {
          desglose.push({ origen: tok, destino: '(omitido)', nota: 'Artículo / nexo' });
          return;
        }

        let encontrada = indiceDiccionario.mapaEsMapu.get(limpio);
        let esPlural = false;

        if (!encontrada && limpio.length > 3) {
          if (limpio.endsWith('es')) {
            encontrada = indiceDiccionario.mapaEsMapu.get(limpio.slice(0, -2));
            if (encontrada) esPlural = true;
          }
          if (!encontrada && limpio.endsWith('s')) {
            encontrada = indiceDiccionario.mapaEsMapu.get(limpio.slice(0, -1));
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
            nota: esPlural ? `Plural (${encontrada.categoria})` : encontrada.categoria,
          });
        } else {
          salidaPalabras.push(`[${limpio}]`);
          desglose.push({ origen: tok, destino: 'Sin coincidencia exacta', nota: 'No hallada' });
        }

      });

      // Reordena posposición "mew" (en español "en X" -> en mapudungun "X mew")
      const reordenadas = [];
      for (let i = 0; i < salidaPalabras.length; i++) {
        if (salidaPalabras[i] === 'mew' && i + 1 < salidaPalabras.length) {
          reordenadas.push(salidaPalabras[i + 1]);
          reordenadas.push('mew');
          i++;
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

      return {
        traduccion: textoCapitalizado || '—',
        tipo: 'Traducción término por término',
        desglose,
        sugerencias,
      };
    } else {
      // Mapudungun -> Español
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
        sugerencias: items
          .filter((it) => it && it.mapudungun && normalizar(it.mapudungun).includes(normCompleto))
          .slice(0, 4),
      };
    }
  }, [textoEntrada, direccion, indiceDiccionario, items]);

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
              Escribe una palabra, número o frase para traducir al instante sin internet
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
        {/* ENTRADA */}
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
                ? 'Escribe aquí (ej: Buenos días, agua fría, 3 casas, gracias)...'
                : 'Escribe en Alfabeto Unificado (ej: Mari mari, küme antü, ko)...'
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

        {/* SALIDA */}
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
            Expresiones relacionadas en el Diccionario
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
