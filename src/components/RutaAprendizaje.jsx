import { useState } from 'react';
import {
  Map,
  CheckCircle2,
  Lock,
  Play,
  Award,
  XCircle,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { ETAPAS_RUTA } from '../data/rutaAprendizajeData';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

export default function RutaAprendizaje() {
  const [completadas, setCompletadas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_ruta_completadas') || '[]');
    } catch {
      return [];
    }
  });

  const [etapaActiva, setEtapaActiva] = useState(null);
  const [idxPregunta, setIdxPregunta] = useState(0);
  const [seleccion, setSeleccion] = useState(null);
  const [aciertosEtapa, setAciertosEtapa] = useState(0);
  const [etapaTerminada, setEtapaTerminada] = useState(false);
  const [rachaRuta, setRachaRuta] = useState(0);

  const iniciarEtapa = (etapa) => {
    setEtapaActiva(etapa);
    setIdxPregunta(0);
    setSeleccion(null);
    setAciertosEtapa(0);
    setEtapaTerminada(false);
  };

  const responder = (opcion) => {
    if (seleccion || !etapaActiva) return;
    setSeleccion(opcion);
    const actual = etapaActiva.preguntas[idxPregunta];
    const esCorrecta = opcion === actual.correcta;

    if (esCorrecta) {
      setAciertosEtapa((a) => a + 1);
      const nuevaRacha = rachaRuta + 1;
      setRachaRuta(nuevaRacha);
      const esBono = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const ptsActuales = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
      localStorage.setItem('kimun_quiz_pts', String(ptsActuales + (esBono ? 11 : 1)));
      notificarCambioPuntos();
      if (esBono) dispararPremioRacha10(nuevaRacha);
    } else {
      setRachaRuta(0);
      const ptsActuales = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
      localStorage.setItem('kimun_quiz_pts', String(Math.max(0, ptsActuales - 1)));
      notificarCambioPuntos();
    }
  };

  const siguientePregunta = () => {
    if (!etapaActiva) return;
    if (idxPregunta + 1 < etapaActiva.preguntas.length) {
      setIdxPregunta((i) => i + 1);
      setSeleccion(null);
    } else {
      setEtapaTerminada(true);
      if (aciertosEtapa >= 4 && !completadas.includes(etapaActiva.id)) {
        const nuevas = [...completadas, etapaActiva.id];
        setCompletadas(nuevas);
        localStorage.setItem('kimun_ruta_completadas', JSON.stringify(nuevas));
      }
    }
  };

    return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-emerald-500/30 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <Map className="w-5 h-5" />
            Ruta de Aprendizaje Guiada (Mi Camino en el Mapudungun)
          </h3>
          <p className="text-xs text-slate-400">
            Supera cada etapa (mínimo 4/5 aciertos) para desbloquear el siguiente nivel
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {rachaRuta > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-500/40 text-orange-300 font-bold">
              <Flame className="w-3.5 h-3.5" /> {rachaRuta}
            </span>
          )}
          <span className="px-3 py-1 rounded-lg bg-emerald-950/70 border border-emerald-700/50 text-emerald-300 font-bold">
            Etapas: {completadas.length}/{ETAPAS_RUTA.length}
          </span>
        </div>
      </div>

      {!etapaActiva ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ETAPAS_RUTA.map((etapa, index) => {
            const aprobada = completadas.includes(etapa.id);
            const desbloqueada = index === 0 || completadas.includes(ETAPAS_RUTA[index - 1].id);

            return (
              <div
                key={etapa.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition ${
                  aprobada
                    ? 'bg-emerald-950/35 border-emerald-500/50 text-white'
                    : desbloqueada
                    ? 'bg-slate-950/90 border-sky-500/40 text-white'
                    : 'bg-slate-950/50 border-slate-800 text-slate-500 opacity-70'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                      Etapa {etapa.numero}
                    </span>
                    {aprobada ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : desbloqueada ? (
                      <Award className="w-4 h-4 text-sky-400" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-white">{etapa.titulo}</h4>
                  <p className="text-xs text-slate-400 leading-snug">{etapa.descripcion}</p>
                </div>

                <button
                  type="button"
                  disabled={!desbloqueada}
                  onClick={() => iniciarEtapa(etapa)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    aprobada
                      ? 'bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40'
                      : desbloqueada
                      ? 'bg-sky-600 hover:bg-sky-500 text-white shadow'
                      : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{aprobada ? 'Repasar etapa' : desbloqueada ? 'Comenzar etapa' : 'Bloqueada'}</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : etapaTerminada ? (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 text-center space-y-3 max-w-lg mx-auto">
          <h4 className="text-lg font-extrabold text-white">
            {aciertosEtapa >= 4
              ? `¡Felicidades! Etapa ${etapaActiva.numero} completada`
              : `Etapa ${etapaActiva.numero}: Necesitas al menos 4 aciertos`}
          </h4>
          <p className="text-sm text-emerald-300 font-bold">
            Resultado: {aciertosEtapa} de {etapaActiva.preguntas.length} aciertos
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => iniciarEtapa(etapaActiva)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
            >
              Reintentar
            </button>
            <button
              type="button"
              onClick={() => setEtapaActiva(null)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Volver a la Ruta
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-400">
              Etapa {etapaActiva.numero}: {etapaActiva.titulo}
            </span>
            <span className="text-slate-400">
              Pregunta {idxPregunta + 1} de {etapaActiva.preguntas.length}
            </span>
          </div>

          <p className="text-base sm:text-lg font-bold text-white">
            {etapaActiva.preguntas[idxPregunta].pregunta}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {etapaActiva.preguntas[idxPregunta].opciones.map((op) => {
              const correcta = etapaActiva.preguntas[idxPregunta].correcta;
              let estilo = 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white';
              if (seleccion) {
                if (op === correcta) estilo = 'bg-emerald-950/80 border-emerald-500 text-emerald-300';
                else if (op === seleccion) estilo = 'bg-rose-950/80 border-rose-500 text-rose-300';
                else estilo = 'bg-slate-900/40 border-slate-800 text-slate-500';
              }

              return (
                <button
                  key={op}
                  type="button"
                  disabled={!!seleccion}
                  onClick={() => responder(op)}
                  className={`p-3 rounded-xl border text-left text-sm font-bold transition flex items-center justify-between ${estilo}`}
                >
                  <span>{op}</span>
                  {seleccion && op === correcta && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {seleccion && op === seleccion && op !== correcta && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {seleccion && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={siguientePregunta}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                <span>
                  {idxPregunta + 1 < etapaActiva.preguntas.length ? 'Siguiente pregunta' : 'Ver resultado'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
