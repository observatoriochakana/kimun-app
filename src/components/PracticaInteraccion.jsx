import { useState, useMemo } from 'react';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';
import {
  Flame,
  Trophy,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Volume2,
  Puzzle,
  ArrowRightLeft,
  Sparkles,
  Delete,
} from 'lucide-react';
import { generarRondaEjercicios } from '../data/relacionesGramaticales';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

export default function PracticaInteraccion() {
  const [nivel, setNivel] = useState(1);
  const [ejercicios, setEjercicios] = useState(() => generarRondaEjercicios(1, 6));
  const [indice, setIndice] = useState(0);
  const [respuesta, setRespuesta] = useState(null);
  const [piezasElegidas, setPiezasElegidas] = useState([]);

  const [puntosTotales, setPuntosTotales] = useState(
    () => Number(localStorage.getItem('kimun_oraciones_pts')) || 0
  );
  const [aciertos, setAciertos] = useState(0);
  const [racha, setRacha] = useState(
    () => Number(localStorage.getItem('kimun_oraciones_racha')) || 0
  );
  const [mejorRacha, setMejorRacha] = useState(
    () => Number(localStorage.getItem('kimun_oraciones_mejor_racha')) || 0
  );
  const [fallados, setFallados] = useState([]);
  const [rondaTerminada, setRondaTerminada] = useState(false);

  const actual = ejercicios[indice];

  const iniciarNuevaRonda = (nuevoNivel = nivel, listaPersonalizada = null) => {
    setNivel(nuevoNivel);
    setEjercicios(listaPersonalizada || generarRondaEjercicios(nuevoNivel, 6));
    setIndice(0);
    setRespuesta(null);
    setPiezasElegidas([]);
    setAciertos(0);
    setFallados([]);
    setRondaTerminada(false);
  };

  const evaluarRespuesta = (valorElegido) => {
    if (respuesta) return;
    setRespuesta(valorElegido);

    if (valorElegido === actual.formaExacta) {
      setAciertos((a) => a + 1);
      const nuevaRacha = racha + 1;
      const esBono10 = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const suma = esBono10 ? 11 : 1; // +1 por acierto + 10 de bono racha 10

      setPuntosTotales((prev) => {
        const nuevo = prev + suma;
        localStorage.setItem('kimun_oraciones_pts', String(nuevo));
        return nuevo;
      });

      setRacha(nuevaRacha);
      localStorage.setItem('kimun_oraciones_racha', String(nuevaRacha));
      if (nuevaRacha > mejorRacha) {
        setMejorRacha(nuevaRacha);
        localStorage.setItem('kimun_oraciones_mejor_racha', String(nuevaRacha));
      }

      notificarCambioPuntos();
      if (esBono10) dispararPremioRacha10(nuevaRacha);
    } else {
      setPuntosTotales((prev) => {
        const nuevo = Math.max(0, prev - 1);
        localStorage.setItem('kimun_oraciones_pts', String(nuevo));
        return nuevo;
      });
      setRacha(0);
      localStorage.setItem('kimun_oraciones_racha', '0');
      setFallados((prev) => [...prev, actual]);
      notificarCambioPuntos();
    }

    pronunciarMapudungun(actual.formaExacta, { usarVozFrancesaParaU: true });
  };

  const agregarPieza = (pieza) => {
    if (respuesta) return;
    setPiezasElegidas((prev) => [...prev, pieza]);
  };

  const avanzar = () => {
    if (indice + 1 >= ejercicios.length) {
      setRondaTerminada(true);
    } else {
      setIndice((i) => i + 1);
      setRespuesta(null);
      setPiezasElegidas([]);
    }
  };

  const rangoObtenido = useMemo(() => {
    const pct = aciertos / ejercicios.length;
    if (pct === 1) return { titulo: 'Kimche (Sabio/a)', desc: 'Dominio perfecto de la jerarquía.' };
    if (pct >= 0.7) return { titulo: 'Weichafe (Guerrero/a)', desc: 'Muy buen manejo de directa e inversa.' };
    return { titulo: 'Chillkatufe (Aprendiz)', desc: 'Sigue practicando para afinar el oído.' };
  }, [aciertos, ejercicios.length]);

    return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Práctica Dinámica: Directa, Inversa y Armado
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {[
              { id: 1, label: 'Nivel 1 · Singular' },
              { id: 2, label: 'Nivel 2 · Dual/Plural' },
              { id: 3, label: 'Nivel 3 · Maestría' },
            ].map((nv) => (
              <button
                key={nv.id}
                type="button"
                onClick={() => iniciarNuevaRonda(nv.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  nivel === nv.id
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {nv.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border ${
              racha > 0
                ? 'bg-orange-500/20 border-orange-500/40 text-orange-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> {racha}
          </span>

          <span
            title="Puntos acumulados en Oraciones"
            className="px-2.5 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300"
          >
            {puntosTotales} pts
          </span>

          {!rondaTerminada && (
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-emerald-300 border border-slate-700">
              {aciertos}/{ejercicios.length} · Pregunta {indice + 1}/{ejercicios.length}
            </span>
          )}
        </div>
      </div>

      {rondaTerminada ? (
        <div className="p-6 rounded-2xl bg-slate-950/90 border border-emerald-500/40 text-center space-y-4">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
              Ronda Completada · {aciertos} de {ejercicios.length} aciertos
            </p>
            <h4 className="text-2xl font-extrabold text-white mt-1">{rangoObtenido.titulo}</h4>
            <p className="text-xs text-slate-400 mt-1">
              {rangoObtenido.desc} (Mejor racha: {mejorRacha})
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => iniciarNuevaRonda(nivel)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              <RotateCcw className="w-4 h-4" /> Nueva ronda (6 desafíos)
            </button>

            {fallados.length > 0 && (
              <button
                type="button"
                onClick={() => iniciarNuevaRonda(nivel, fallados)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-bold transition"
              >
                Repasar {fallados.length} {fallados.length === 1 ? 'error' : 'errores'}
              </button>
            )}

            {nivel < 3 && (
              <button
                type="button"
                onClick={() => iniciarNuevaRonda(nivel + 1)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
              >
                Subir a Nivel {nivel + 1}
              </button>
            )}
          </div>
        </div>
      ) : (

                <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-800 text-sky-300">
              {actual.modo === 'espejo' && (
                <>
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Modo Espejo (Welu)
                </>
              )}
              {actual.modo === 'piezas' && (
                <>
                  <Puzzle className="w-3.5 h-3.5" /> Modo Armar Piezas
                </>
              )}
              {actual.modo === 'clasico' && 'Modo Selección Rápida'}
            </span>

            {actual.contextoEspejo && (
              <button
                type="button"
                onClick={() =>
                  pronunciarMapudungun(actual.contextoEspejo.fraseBase, {
                    usarVozFrancesaParaU: true,
                  })
                }
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300"
              >
                <Volume2 className="w-3.5 h-3.5" /> Oír base
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base font-bold text-white leading-snug">
            {actual.consigna}
          </p>

          {actual.modo === 'piezas' ? (
            <div className="space-y-3">
              <div className="min-h-[48px] p-3 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {piezasElegidas.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      Toca las piezas abajo para formar el verbo...
                    </span>
                  ) : (
                    piezasElegidas.map((pz, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm"
                      >
                        {pz}
                      </span>
                    ))
                  )}
                </div>

                {!respuesta && piezasElegidas.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPiezasElegidas((p) => p.slice(0, -1))}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {actual.bancoPiezas.map((pz, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(respuesta)}
                    onClick={() => agregarPieza(pz)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-bold text-amber-300 transition disabled:opacity-50"
                  >
                    {idx === 0 && pz === actual.verbo.raiz ? `${pz}-` : `-${pz}`}
                  </button>
                ))}
              </div>

              {!respuesta && piezasElegidas.length > 0 && (
                <button
                  type="button"
                  onClick={() => evaluarRespuesta(piezasElegidas.join(''))}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
                >
                  Comprobar ({piezasElegidas.join('')})
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {actual.opciones.map((op) => {
                const esCorrecta = op === actual.formaExacta;
                const elegida = respuesta === op;

                let estilo = 'bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-500';
                if (respuesta) {
                  if (esCorrecta) estilo = 'bg-emerald-600/20 border-emerald-500 text-emerald-300';
                  else if (elegida) estilo = 'bg-rose-600/20 border-rose-500 text-rose-300';
                  else estilo = 'bg-slate-900/50 border-slate-800 text-slate-500';
                }

                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => evaluarRespuesta(op)}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-bold transition flex items-center justify-center gap-1.5 ${estilo}`}
                  >
                    <span>{op}</span>
                    {respuesta && esCorrecta && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {respuesta && elegida && !esCorrecta && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {respuesta && (
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-xs">
                <p
                  className={`font-bold ${
                    respuesta === actual.formaExacta ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {respuesta === actual.formaExacta
                    ? `¡Correcto! (${actual.formaExacta})`
                    : `Era: ${actual.formaExacta}`}
                </p>
                <p className="text-slate-300">{actual.pista}</p>
              </div>

              <button
                type="button"
                onClick={avanzar}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition shrink-0"
              >
                {indice + 1 >= ejercicios.length ? 'Ver resultado' : 'Siguiente desafío'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
