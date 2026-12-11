import { useState } from 'react';
import { MessageSquareHeart, Volume2, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { ESCENARIOS_PENTUKUN } from '../data/pentukunData';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

export default function Pentukun() {
  const [escenario, setEscenario] = useState(ESCENARIOS_PENTUKUN[0]);
  const [pasoIdx, setPasoIdx] = useState(0);
  const [opcionElegida, setOpcionElegida] = useState(null);

  const pasoActual = escenario.pasos[pasoIdx];
  const terminado = pasoIdx >= escenario.pasos.length;

  const cambiarEscenario = (nuevo) => {
    setEscenario(nuevo);
    setPasoIdx(0);
    setOpcionElegida(null);
  };

  const elegirRespuesta = (op) => {
    if (opcionElegida) return;
    setOpcionElegida(op);
    pronunciarMapudungun(op.textoMapu, { usarVozFrancesaParaU: true });
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5" />
            Pentukun: Diálogo y Protocolo Tradicional
          </h3>
          <p className="text-xs text-slate-400">
            Practica el saludo ancestral mapuche según a quién te diriges
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ESCENARIOS_PENTUKUN.map((esc) => (
            <button
              key={esc.id}
              type="button"
              onClick={() => cambiarEscenario(esc)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                escenario.id === esc.id
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {esc.interlocutor}
            </button>
          ))}
        </div>
      </div>

      {terminado ? (
        <div className="p-6 rounded-2xl bg-slate-950/90 border border-emerald-500/40 text-center space-y-3">
          <h4 className="text-xl font-extrabold text-emerald-300">
            ¡Küme Pentukun! Diálogo completado
          </h4>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Has completado el protocolo de saludo con <strong>{escenario.interlocutor}</strong>{' '}
            respetando el yamüwün (respeto mutuo).
          </p>
          <button
            type="button"
            onClick={() => cambiarEscenario(escenario)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Repetir diálogo
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* MENSAJE DEL INTERLOCUTOR */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                {escenario.interlocutor} dice:
              </span>
              <p className="text-base sm:text-lg font-bold text-white">{pasoActual.preguntaMapu}</p>
              <p className="text-xs text-slate-400 italic">“{pasoActual.preguntaEs}”</p>
            </div>
            <button
              type="button"
              onClick={() =>
                pronunciarMapudungun(pasoActual.preguntaMapu, { usarVozFrancesaParaU: true })
              }
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white transition shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* OPCIONES DE RESPUESTA */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400">Elige tu respuesta adecuada:</p>
            {pasoActual.opciones.map((op, idx) => {
              const elegida = opcionElegida === op;
              let estilo = 'bg-slate-950/70 border-slate-800 hover:border-emerald-500/60';
              if (opcionElegida) {
                if (op.esAdecuada) estilo = 'bg-emerald-950/50 border-emerald-500';
                else if (elegida) estilo = 'bg-rose-950/50 border-rose-500';
                else estilo = 'bg-slate-950/40 border-slate-800 opacity-60';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => elegirRespuesta(op)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start justify-between gap-3 ${estilo}`}
                >
                  <div>
                    <div className="text-sm font-bold text-white">{op.textoMapu}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{op.textoEs}</div>
                  </div>
                  {opcionElegida && op.esAdecuada && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {opcionElegida && elegida && !op.esAdecuada && (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {opcionElegida && (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-300">{opcionElegida.feedback}</p>
              {opcionElegida.esAdecuada && (
                <button
                  type="button"
                  onClick={() => {
                    setPasoIdx((i) => i + 1);
                    setOpcionElegida(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
                >
                  Continuar diálogo →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
