import { useState, useMemo } from 'react';
import {
  Layers,
  Volume2,
  Sparkles,
  RotateCcw,
  Target,
  CheckCircle2,
  XCircle,
  Flame,
} from 'lucide-react';
import { FRASE_NOMINAL_DATA } from '../data/relacionesGramaticales';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

export default function ConstructorNominal() {
  const [dem, setDem] = useState(FRASE_NOMINAL_DATA.demostrativos[1]);
  const [pos, setPos] = useState(FRASE_NOMINAL_DATA.posesivos[2]);
  const [num, setNum] = useState(FRASE_NOMINAL_DATA.numerales[2]);
  const [adj, setAdj] = useState(FRASE_NOMINAL_DATA.adjetivos[2]);
  const [sust, setSust] = useState(FRASE_NOMINAL_DATA.sustantivos[0]);
  const [usarPu, setUsarPu] = useState(false);

  // Estado del Desafío Evaluado (+1 / -1 pt al VU Meter)
  const [modoDesafio, setModoDesafio] = useState(false);
  const [objetivo, setObjetivo] = useState(null);
  const [evaluado, setEvaluado] = useState(false);
  const [puntosNom, setPuntosNom] = useState(
    () => Number(localStorage.getItem('kimun_nominal_pts')) || 0
  );
  const [rachaNom, setRachaNom] = useState(0);

  const construirTexto = (dObj, pObj, nObj, aObj, sObj, puFlag) => {
    return [
      dObj.forma,
      pObj.forma,
      nObj.forma,
      aObj.forma,
      puFlag && sObj.esAnimado ? 'pu' : '',
      sObj.forma,
    ]
      .filter(Boolean)
      .join(' ');
  };

  const construirTraduccion = (dObj, pObj, nObj, aObj, sObj, puFlag) => {
    const partes = [];
    if (dObj.id !== 'none') partes.push(dObj.significado.split(' ')[0]);
    if (pObj.id !== 'none') partes.push(pObj.significado.split(' ')[0]);
    if (nObj.id !== 'none') partes.push(nObj.significado.split(' ')[0]);
    partes.push(sObj.significado + (nObj.esPlural || puFlag ? '(s)' : ''));
    if (aObj.id !== 'none') partes.push(aObj.significado);
    return partes.join(' ');
  };

  const fraseArmada = useMemo(
    () => construirTexto(dem, pos, num, adj, sust, usarPu),
    [dem, pos, num, adj, sust, usarPu]
  );

  const traduccionEspanol = useMemo(
    () => construirTraduccion(dem, pos, num, adj, sust, usarPu),
    [dem, pos, num, adj, sust, usarPu]
  );

  const reiniciar = () => {
    setDem(FRASE_NOMINAL_DATA.demostrativos[0]);
    setPos(FRASE_NOMINAL_DATA.posesivos[0]);
    setNum(FRASE_NOMINAL_DATA.numerales[0]);
    setAdj(FRASE_NOMINAL_DATA.adjetivos[0]);
    setSust(FRASE_NOMINAL_DATA.sustantivos[0]);
    setUsarPu(false);
  };

  const generarNuevoDesafio = () => {
    const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const dAzar = Math.random() < 0.5 ? FRASE_NOMINAL_DATA.demostrativos[0] : elegir(FRASE_NOMINAL_DATA.demostrativos);
    const pAzar = elegir(FRASE_NOMINAL_DATA.posesivos.filter((x) => x.id !== 'none'));
    const nAzar = Math.random() < 0.4 ? FRASE_NOMINAL_DATA.numerales[0] : elegir(FRASE_NOMINAL_DATA.numerales);
    const aAzar = elegir(FRASE_NOMINAL_DATA.adjetivos.filter((x) => x.id !== 'none'));
    const sAzar = elegir(FRASE_NOMINAL_DATA.sustantivos);
    const puAzar = sAzar.esAnimado && nAzar.esPlural && Math.random() < 0.5;

    setObjetivo({
      fraseEsperada: construirTexto(dAzar, pAzar, nAzar, aAzar, sAzar, puAzar),
      consignaEs: construirTraduccion(dAzar, pAzar, nAzar, aAzar, sAzar, puAzar),
    });
    reiniciar();
    setEvaluado(false);
  };

  const activarDesafio = () => {
    setModoDesafio(true);
    generarNuevoDesafio();
  };

  const comprobarDesafio = () => {
    if (!objetivo || evaluado) return;
    setEvaluado(true);
    const acierto = fraseArmada === objetivo.fraseEsperada;

    if (acierto) {
      const nuevaRacha = rachaNom + 1;
      setRachaNom(nuevaRacha);
      const esBono = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const nuevoPts = puntosNom + (esBono ? 11 : 1);
      setPuntosNom(nuevoPts);
      localStorage.setItem('kimun_nominal_pts', String(nuevoPts));
      notificarCambioPuntos();
      if (esBono) dispararPremioRacha10(nuevaRacha);
    } else {
      setRachaNom(0);
      const nuevoPts = Math.max(0, puntosNom - 1);
      setPuntosNom(nuevoPts);
      localStorage.setItem('kimun_nominal_pts', String(nuevoPts));
      notificarCambioPuntos();
    }
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-sky-400 flex items-center gap-2">
            <Layers className="w-5 h-5" />
            Constructor de Frases Nominales
          </h3>
          <p className="text-xs text-slate-400">
            Orden fijo del mapudungun: Demostrativo + Posesivo + Numeral + Adjetivo + Sustantivo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {modoDesafio && (
            <>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold">
                <Flame className="w-3.5 h-3.5" /> {rachaNom}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                {puntosNom} pts
              </span>
            </>
          )}

          <button
            type="button"
            onClick={() => (modoDesafio ? setModoDesafio(false) : activarDesafio())}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              modoDesafio
                ? 'bg-slate-800 text-slate-300 border border-slate-700'
                : 'bg-amber-600 hover:bg-amber-500 text-white shadow'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>{modoDesafio ? 'Volver a modo libre' : 'Desafío Evaluado'}</span>
          </button>

          <button
            type="button"
            onClick={reiniciar}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Limpiar
          </button>
        </div>
      </div>

      {modoDesafio && objetivo && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Consigna del Desafío (Usa los 5 casilleros en orden)
          </div>
          <p className="text-sm sm:text-base font-bold text-white">
            Arma en Mapudungun: <span className="text-amber-300">«{objetivo.consignaEs}»</span>
          </p>
        </div>
      )}

      {/* 5 SELECTORES EN ORDEN ESTRICTO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-slate-400">1. Demostrativo</label>
          <select
            value={dem.id}
            onChange={(e) => {
              setDem(FRASE_NOMINAL_DATA.demostrativos.find((d) => d.id === e.target.value));
              setEvaluado(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            {FRASE_NOMINAL_DATA.demostrativos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.forma ? `${d.forma} — ${d.significado}` : d.significado}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-slate-400">2. Posesivo</label>
          <select
            value={pos.id}
            onChange={(e) => {
              setPos(FRASE_NOMINAL_DATA.posesivos.find((p) => p.id === e.target.value));
              setEvaluado(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            {FRASE_NOMINAL_DATA.posesivos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.forma ? `${p.forma} — ${p.significado}` : p.significado}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-slate-400">3. Numeral</label>
          <select
            value={num.id}
            onChange={(e) => {
              setNum(FRASE_NOMINAL_DATA.numerales.find((n) => n.id === e.target.value));
              setEvaluado(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            {FRASE_NOMINAL_DATA.numerales.map((n) => (
              <option key={n.id} value={n.id}>
                {n.forma ? `${n.forma} — ${n.significado}` : n.significado}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-slate-400">4. Adjetivo</label>
          <select
            value={adj.id}
            onChange={(e) => {
              setAdj(FRASE_NOMINAL_DATA.adjetivos.find((a) => a.id === e.target.value));
              setEvaluado(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            {FRASE_NOMINAL_DATA.adjetivos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.forma ? `${a.forma} — ${a.significado}` : a.significado}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-emerald-400">
            5. Sustantivo (Núcleo)
          </label>
          <select
            value={sust.id}
            onChange={(e) => {
              const nuevo = FRASE_NOMINAL_DATA.sustantivos.find((s) => s.id === e.target.value);
              setSust(nuevo);
              if (!nuevo.esAnimado) setUsarPu(false);
              setEvaluado(false);
            }}
            className="w-full bg-slate-950 border border-emerald-700/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            {FRASE_NOMINAL_DATA.sustantivos.map((s) => (
              <option key={s.id} value={s.id}>
                {s.forma} — {s.significado}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* OPCIÓN DE PLURALIZADOR 'PU' PARA SERES ANIMADOS */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <label
          className={`flex items-center gap-2 select-none ${
            sust.esAnimado ? 'text-slate-300 cursor-pointer' : 'text-slate-500 cursor-not-allowed'
          }`}
        >
          <input
            type="checkbox"
            disabled={!sust.esAnimado}
            checked={usarPu}
            onChange={(e) => {
              setUsarPu(e.target.checked);
              setEvaluado(false);
            }}
            className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0"
          />
          <span>
            Agregar pluralizador <strong>pu</strong> (solo para seres animados como personas o animales)
          </span>
        </label>
      </div>

      {/* RESULTADO / EVALUACIÓN */}
      <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Frase nominal resultante
          </p>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-300 tracking-wide">
            {fraseArmada}
          </div>
          {!modoDesafio && (
            <p className="text-xs text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Traducción literal: “{traduccionEspanol}”</span>
            </p>
          )}
        </div>

        {modoDesafio && objetivo ? (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!evaluado ? (
              <button
                type="button"
                onClick={comprobarDesafio}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
              >
                Comprobar frase (+1 pt)
              </button>
            ) : (
              <button
                type="button"
                onClick={generarNuevoDesafio}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow transition"
              >
                Siguiente desafío →
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled
            title="Audio disponible solo con grabación propia"
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/50 text-slate-600 text-xs font-semibold opacity-30 cursor-not-allowed shrink-0"
          >
            <Volume2 className="w-4 h-4" /> Escuchar frase
          </button>
        )}
      </div>

      {modoDesafio && evaluado && objetivo && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            fraseArmada === objetivo.fraseEsperada
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
              : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
          }`}
        >
          {fraseArmada === objetivo.fraseEsperada ? (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>¡Küme! Armaste exactamente «{objetivo.fraseEsperada}» (+1 pt)</span>
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 shrink-0" />
              <span>
                Incorrecto (-1 pt). La forma esperada era: <strong>«{objetivo.fraseEsperada}»</strong>
              </span>
            </>
          )}
        </div>
      )}
    </section>
  );
}
