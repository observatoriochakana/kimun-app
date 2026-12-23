import { useState } from 'react';
import { Ear, Volume2, CheckCircle2, XCircle, RotateCcw, PenTool, Flame } from 'lucide-react';
import { PARES_MINIMOS, DICTADOS_CORTOS } from '../data/allkutunData';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

export default function Allkutun() {
  const [idxPar, setIdxPar] = useState(0);
  const [ordenInvertido, setOrdenInvertido] = useState(false);
  const [seleccionPar, setSeleccionPar] = useState(null);

  const [idxDictado, setIdxDictado] = useState(0);
  const [textoDictado, setTextoDictado] = useState('');
  const [dictadoEvaluado, setDictadoEvaluado] = useState(false);

  const [puntos, setPuntos] = useState(
    () => Number(localStorage.getItem('kimun_allkutun_pts')) || 0
  );
  const [racha, setRacha] = useState(0);

  const registrarResultado = (acierto) => {
    if (acierto) {
      const nuevaRacha = racha + 1;
      setRacha(nuevaRacha);
      const esBono = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const nuevoPts = puntos + (esBono ? 11 : 1);
      setPuntos(nuevoPts);
      localStorage.setItem('kimun_allkutun_pts', String(nuevoPts));
      notificarCambioPuntos();
      if (esBono) dispararPremioRacha10(nuevaRacha);
    } else {
      setRacha(0);
      const nuevoPts = Math.max(0, puntos - 1);
      setPuntos(nuevoPts);
      localStorage.setItem('kimun_allkutun_pts', String(nuevoPts));
      notificarCambioPuntos();
    }
  };

  const parActual = PARES_MINIMOS[idxPar];
  const opcionesPar = ordenInvertido
    ? [parActual.alternativa, parActual.objetivo]
    : [parActual.objetivo, parActual.alternativa];

  const elegirOpcionPar = (op) => {
    if (seleccionPar) return;
    setSeleccionPar(op);
    registrarResultado(op === parActual.objetivo);
  };

  const siguientePar = () => {
    setSeleccionPar(null);
    setOrdenInvertido(Math.random() > 0.5);
    setIdxPar((prev) => (prev + 1) % PARES_MINIMOS.length);
  };

  const dictadoActual = DICTADOS_CORTOS[idxDictado];
  const normalizar = (s) => s.trim().toLowerCase().replace(/[.,!?¿¡]/g, '');
  const dictadoCorrecto = normalizar(textoDictado) === normalizar(dictadoActual.frase);

  const evaluarDictado = () => {
    if (dictadoEvaluado || !textoDictado.trim()) return;
    setDictadoEvaluado(true);
    registrarResultado(dictadoCorrecto);
  };

  const siguienteDictado = () => {
    setTextoDictado('');
    setDictadoEvaluado(false);
    setIdxDictado((prev) => (prev + 1) % DICTADOS_CORTOS.length);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2.5">
        <span className="text-xs font-bold text-slate-300">
          Entrenamiento Auditivo y Dictado (Sincronizado con VU Meter)
        </span>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-500/40 text-orange-300 font-bold">
            <Flame className="w-3.5 h-3.5" /> {racha}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold">
            {puntos} pts
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-sky-400 flex items-center gap-2">
                <Ear className="w-5 h-5" />
                Allkütun: Pares Mínimos
              </h3>
              <p className="text-xs text-slate-400">{parActual.contraste}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
              {idxPar + 1}/{PARES_MINIMOS.length}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-300">Identifica la palabra en Alfabeto Unificado:</span>
              <button
                type="button"
                disabled
                title="Audio disponible solo con grabación propia"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/50 text-slate-600 text-xs font-bold opacity-30 cursor-not-allowed"
              >
                <Volume2 className="w-4 h-4" /> Escuchar sonido
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {opcionesPar.map((op) => {
                const esCorrecta = op === parActual.objetivo;
                const elegida = seleccionPar === op;
                let estilo = 'bg-slate-900 border-slate-700 text-white hover:border-sky-500';
                if (seleccionPar) {
                  if (esCorrecta) estilo = 'bg-emerald-600/20 border-emerald-500 text-emerald-300';
                  else if (elegida) estilo = 'bg-rose-600/20 border-rose-500 text-rose-300';
                  else estilo = 'bg-slate-900/50 border-slate-800 text-slate-500';
                }

                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => elegirOpcionPar(op)}
                    className={`py-3 px-4 rounded-xl border text-base font-extrabold transition flex items-center justify-center gap-2 ${estilo}`}
                  >
                    <span>{op}</span>
                    {seleccionPar && esCorrecta && <CheckCircle2 className="w-4 h-4" />}
                    {seleccionPar && elegida && !esCorrecta && <XCircle className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>

            {seleccionPar && (
              <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
                <p className="text-emerald-300 font-semibold">
                  «{parActual.objetivo}» = {parActual.significadoObjetivo}
                </p>
                <p className="text-slate-400">{parActual.pista}</p>
                <button
                  type="button"
                  onClick={siguientePar}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Siguiente contraste
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <PenTool className="w-5 h-5" />
                Wirin: Dictado en Unificado
              </h3>
              <p className="text-xs text-slate-400">Nivel {dictadoActual.nivel}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
              {idxDictado + 1}/{DICTADOS_CORTOS.length}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-300">Escucha la frase y escríbela:</span>
              <button
                type="button"
                onClick={() =>
                  pronunciarMapudungun(dictadoActual.frase, {
                    usarVozFrancesaParaU: true,
                    rate: 0.8,
                    esDictado: true,
                  })
                }
                className="btn-dictado-activo flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
              >
                <Volume2 className="w-4 h-4" /> Oír dictado
              </button>
            </div>

            <input
              type="text"
              value={textoDictado}
              onChange={(e) => setTextoDictado(e.target.value)}
              placeholder="Escribe aquí en Alfabeto Unificado..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />

            <div className="flex flex-wrap gap-1.5">
              {['ü', 'ñ'].map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => setTextoDictado((t) => t + char)}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 border border-slate-700"
                >
                  + {char}
                </button>
              ))}
            </div>

            {!dictadoEvaluado ? (
              <button
                type="button"
                disabled={!textoDictado.trim()}
                onClick={evaluarDictado}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold transition"
              >
                Comprobar escritura
              </button>
            ) : (
              <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
                <p className={`font-bold ${dictadoCorrecto ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {dictadoCorrecto
                    ? `¡Exacto! «${dictadoActual.frase}» (+1 pt)`
                    : `Texto esperado: «${dictadoActual.frase}» (-1 pt)`}
                </p>
                <p className="text-slate-400">Significado: {dictadoActual.traduccion}</p>
                <button
                  type="button"
                  onClick={siguienteDictado}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Siguiente dictado
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
