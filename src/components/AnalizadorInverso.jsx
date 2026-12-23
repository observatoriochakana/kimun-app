import { useState, useMemo } from 'react';
import { Microscope, Sparkles, Eraser } from 'lucide-react';
import { analizarPalabraMapudungun } from '../utils/analizadorInverso';
import { generarGlosaEspanol } from '../utils/motorMorfologico';

const EJEMPLOS_DESARMAR = [
  'kimlafuiñ',
  'kümengetupakepewekilimu',
  'amuliyiñ',
  'pewmafuymi',
  'nütramkakeiñ',
];

export default function AnalizadorInverso() {
  const [entrada, setEntrada] = useState('kimlafuiñ');

  const analisis = useMemo(() => analizarPalabraMapudungun(entrada), [entrada]);

  const traduccionNatural = useMemo(() => {
    if (!analisis || analisis.particulasDetectadas.length === 0) return '';
    return generarGlosaEspanol(analisis.raiz, analisis.particulasDetectadas);
  }, [analisis]);

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-sky-400 flex items-center gap-2">
            <Microscope className="w-5 h-5" />
            Analizador Morfológico Inverso (Desarmar Palabra)
          </h3>
          <p className="text-xs text-slate-400">
            Escribe o pega un verbo aglutinado en Mapudungun para separar su raíz y cada sufijo
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            placeholder="Ej: kimlafuiñ, amuliyiñ, kümengetupakepewekilimu..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm sm:text-base font-bold text-white focus:outline-none focus:border-sky-500"
          />
          {entrada && (
            <button
              type="button"
              onClick={() => setEntrada('')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
            >
              <Eraser className="w-4 h-4" /> Limpiar
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500">Probar ejemplos:</span>
          {EJEMPLOS_DESARMAR.map((ej) => (
            <button
              key={ej}
              type="button"
              onClick={() => setEntrada(ej)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-sky-300 font-mono text-[11px] transition"
            >
              {ej}
            </button>
          ))}
        </div>
      </div>

      {analisis ? (
        <div className="space-y-4">
          {/* SEGMENTACIÓN VISUAL EN COLORES */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Segmentación Morfofonémica
            </div>
            <div className="flex flex-wrap items-center gap-1 text-xl sm:text-2xl font-extrabold font-mono">
              {analisis.piezas.map((p, idx) => (
                <span
                  key={idx}
                  className={`px-2 py-1 rounded-lg border ${
                    p.tipo === 'raiz'
                      ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                      : p.tipo === 'enlace'
                      ? 'bg-sky-950/80 border-sky-500/40 text-sky-300'
                      : p.tipo === 'sufijo'
                      ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {p.tipo === 'sufijo' ? `-${p.texto}` : p.texto}
                </span>
              ))}
            </div>

            {traduccionNatural && (
              <p className="text-xs sm:text-sm text-emerald-300 font-semibold flex items-center gap-1.5 pt-1">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Traducción interpretada: {traduccionNatural}</span>
              </p>
            )}
          </div>

          {/* DESGLOSE DETALLADO PIEZA POR PIEZA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {analisis.piezas.map((p, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-extrabold text-sm text-white">
                    {p.tipo === 'sufijo' ? `-${p.texto}` : p.texto}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      p.tipo === 'raiz'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : p.tipo === 'enlace'
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {p.etiqueta}
                  </span>
                </div>
                <p className="text-slate-400 leading-snug">{p.detalle}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        entrada.trim().length > 0 && (
          <p className="text-xs text-slate-400 italic">
            Escribe un verbo en Alfabeto Unificado (mínimo 3 letras) para ver su desglose.
          </p>
        )
      )}
    </section>
  );
}
