import { useState, useMemo } from 'react';
import { Layers, Volume2, Sparkles, RotateCcw } from 'lucide-react';
import { FRASE_NOMINAL_DATA } from '../data/relacionesGramaticales';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

export default function ConstructorNominal() {
  const [dem, setDem] = useState(FRASE_NOMINAL_DATA.demostrativos[1]); // ta
  const [pos, setPos] = useState(FRASE_NOMINAL_DATA.posesivos[2]); // mi
  const [num, setNum] = useState(FRASE_NOMINAL_DATA.numerales[2]); // epu
  const [adj, setAdj] = useState(FRASE_NOMINAL_DATA.adjetivos[2]); // kurü
  const [sust, setSust] = useState(FRASE_NOMINAL_DATA.sustantivos[0]); // kawell
  const [usarPu, setUsarPu] = useState(false);

  const fraseArmada = useMemo(() => {
    const piezas = [
      dem.forma,
      pos.forma,
      num.forma,
      adj.forma,
      usarPu && sust.esAnimado ? 'pu' : '',
      sust.forma,
    ].filter(Boolean);

    return piezas.join(' ');
  }, [dem, pos, num, adj, sust, usarPu]);

  const traduccionEspanol = useMemo(() => {
    const partes = [];
    if (dem.id !== 'none') partes.push(dem.significado.split(' ')[0]);
    if (pos.id !== 'none') partes.push(pos.significado.split(' ')[0]);
    if (num.id !== 'none') partes.push(num.significado.split(' ')[0]);
    partes.push(sust.significado + (num.esPlural || usarPu ? '(s)' : ''));
    if (adj.id !== 'none') partes.push(adj.significado);
    return partes.join(' ');
  }, [dem, pos, num, adj, sust, usarPu]);

  const reiniciar = () => {
    setDem(FRASE_NOMINAL_DATA.demostrativos[0]);
    setPos(FRASE_NOMINAL_DATA.posesivos[0]);
    setNum(FRASE_NOMINAL_DATA.numerales[0]);
    setAdj(FRASE_NOMINAL_DATA.adjetivos[0]);
    setSust(FRASE_NOMINAL_DATA.sustantivos[0]);
    setUsarPu(false);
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

        <button
          type="button"
          onClick={reiniciar}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Solo sustantivo
        </button>
      </div>

      {/* 5 SELECTORES EN ORDEN ESTRICTO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-slate-400">1. Demostrativo</label>
          <select
            value={dem.id}
            onChange={(e) =>
              setDem(FRASE_NOMINAL_DATA.demostrativos.find((d) => d.id === e.target.value))
            }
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
            onChange={(e) =>
              setPos(FRASE_NOMINAL_DATA.posesivos.find((p) => p.id === e.target.value))
            }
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
            onChange={(e) =>
              setNum(FRASE_NOMINAL_DATA.numerales.find((n) => n.id === e.target.value))
            }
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
            onChange={(e) =>
              setAdj(FRASE_NOMINAL_DATA.adjetivos.find((a) => a.id === e.target.value))
            }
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
            onChange={(e) => setUsarPu(e.target.checked)}
            className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0"
          />
          <span>
            Agregar pluralizador <strong>pu</strong> (solo para seres animados como personas o animales)
          </span>
        </label>
      </div>

      {/* RESULTADO Y AUDIO */}
      <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Frase nominal resultante
          </p>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-300 tracking-wide">
            {fraseArmada}
          </div>
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Traducción literal: “{traduccionEspanol}”</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => pronunciarMapudungun(fraseArmada, { usarVozFrancesaParaU: true })}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition shrink-0"
        >
          <Volume2 className="w-4 h-4" /> Escuchar frase
        </button>
      </div>
    </section>
  );
}
