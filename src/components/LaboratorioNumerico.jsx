import { useState, useMemo } from 'react';
import {
  Hash,
  Volume2,
  Shuffle,
  BookmarkPlus,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { numeroAMapudungun, numeroAEspanol } from '../utils/numerosMapudungun';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';
import { notificarCambioPuntos } from '../utils/gamificacion';

const DIGITOS = Array.from({ length: 10 }, (_, i) => i);
const NOMBRES_BASE = ['', 'kiñe', 'epu', 'küla', 'meli', 'kechu', 'kayu', 'regle', 'pura', 'aylla'];

export default function LaboratorioNumerico({ onGuardarPalabra }) {
  const [miles, setMiles] = useState(1);
  const [centenas, setCentenas] = useState(9);
  const [decenas, setDecenas] = useState(9);
  const [unidades, setUnidades] = useState(8);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const [retoActivo, setRetoActivo] = useState(null);
  const [respuestaReto, setRespuestaReto] = useState(null);

  const valorTotal = miles * 1000 + centenas * 100 + decenas * 10 + unidades;

  const asignarNumero = (n) => {
    const clamped = Math.max(1, Math.min(9999, n));
    setMiles(Math.floor(clamped / 1000));
    setCentenas(Math.floor((clamped % 1000) / 100));
    setDecenas(Math.floor((clamped % 100) / 10));
    setUnidades(clamped % 10);
  };

  const cambiarPorPaso = (delta) => {
    const base = valorTotal === 0 ? 1 : valorTotal + delta;
    if (base < 1) asignarNumero(9999);
    else if (base > 9999) asignarNumero(1);
    else asignarNumero(base);
  };

  const partesColoreadas = useMemo(() => {
    if (valorTotal === 0) return [{ texto: 'Elige al menos un dígito (1 – 9999)', tipo: 'vacio' }];
    const lista = [];
    if (miles > 0) {
      lista.push({
        texto: miles === 1 ? 'warangka' : `${NOMBRES_BASE[miles]} warangka`,
        color: 'text-sky-300',
      });
    }
    if (centenas > 0) {
      lista.push({
        texto: centenas === 1 ? 'pataka' : `${NOMBRES_BASE[centenas]} pataka`,
        color: 'text-emerald-300',
      });
    }
    if (decenas > 0) {
      lista.push({
        texto: decenas === 1 ? 'mari' : `${NOMBRES_BASE[decenas]} mari`,
        color: 'text-amber-300',
      });
    }
    if (unidades > 0) {
      lista.push({
        texto: NOMBRES_BASE[unidades],
        color: 'text-rose-300',
      });
    }
    return lista;
  }, [miles, centenas, decenas, unidades, valorTotal]);

  const textoMapudungun = useMemo(
    () => (valorTotal > 0 ? numeroAMapudungun(valorTotal) : '—'),
    [valorTotal]
  );

  const textoEspanol = useMemo(
    () => (valorTotal > 0 ? numeroAEspanol(valorTotal) : 'Cero'),
    [valorTotal]
  );

  const numeroAleatorio = () => {
    asignarNumero(Math.floor(Math.random() * 9999) + 1);
  };

  const generarMiniReto = () => {
    const objetivo = Math.floor(Math.random() * 999) + 1;
    const opcionesSet = new Set([objetivo]);
    while (opcionesSet.size < 4) {
      opcionesSet.add(Math.floor(Math.random() * 999) + 1);
    }
    const opciones = Array.from(opcionesSet).sort(() => Math.random() - 0.5);
    setRetoActivo({
      numero: objetivo,
      mapu: numeroAMapudungun(objetivo),
      opciones,
    });
    setRespuestaReto(null);
    pronunciarMapudungun(numeroAMapudungun(objetivo), { usarVozFrancesaParaU: true });
  };

  const responderMiniReto = (numElegido) => {
    if (respuestaReto !== null) return;
    setRespuestaReto(numElegido);
    if (numElegido === retoActivo.numero) {
      const actual = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
      localStorage.setItem('kimun_quiz_pts', String(actual + 1));
      notificarCambioPuntos();
    }
  };

  const guardarNumero = () => {
    if (valorTotal === 0 || !onGuardarPalabra) return;
    onGuardarPalabra({
      palabra: `${valorTotal} · ${textoMapudungun}`,
      significado: textoEspanol,
    });
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  };

    return (
    <section className="w-full bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
            <Hash className="w-5 h-5 shrink-0" />
            Laboratorio Numérico (1 – 9999)
          </h2>
          <p className="text-xs text-slate-400">
            Arma cifras por miles, centenas, decenas y unidades
          </p>
        </div>

        <button
          type="button"
          onClick={numeroAleatorio}
          title="Generar número al azar"
          className="w-24 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-amber-600 text-slate-200 hover:text-white text-xs font-semibold transition shrink-0"
        >
          <Shuffle className="w-3.5 h-3.5" /> Azar
        </button>
      </div>

      {/* 4 SELECTORES EN CUADRÍCULA FIJA 2x2 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-bold uppercase tracking-wider text-sky-400 block truncate">
            Miles · Warangka
          </label>
          <select
            value={miles}
            onChange={(e) => setMiles(Number(e.target.value))}
            className="w-full h-10 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-sky-500"
          >
            {DIGITOS.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? '0000 · Sin miles' : `${d}000 · ${d === 1 ? 'warangka' : `${NOMBRES_BASE[d]} warangka`}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block truncate">
            Centenas · Pataka
          </label>
          <select
            value={centenas}
            onChange={(e) => setCentenas(Number(e.target.value))}
            className="w-full h-10 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
          >
            {DIGITOS.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? '000 · Sin centenas' : `${d}00 · ${d === 1 ? 'pataka' : `${NOMBRES_BASE[d]} pataka`}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block truncate">
            Decenas · Mari
          </label>
          <select
            value={decenas}
            onChange={(e) => setDecenas(Number(e.target.value))}
            className="w-full h-10 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-amber-500"
          >
            {DIGITOS.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? '00 · Sin decenas' : `${d}0 · ${d === 1 ? 'mari' : `${NOMBRES_BASE[d]} mari`}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-bold uppercase tracking-wider text-rose-400 block truncate">
            Unidades
          </label>
          <select
            value={unidades}
            onChange={(e) => setUnidades(Number(e.target.value))}
            className="w-full h-10 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-rose-500"
          >
            {DIGITOS.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? '0 · Sin unidades' : `${d} · ${NOMBRES_BASE[d]}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BARRA DE NAVEGACIÓN: ANTERIOR Y SIGUIENTE CON ANCHO IDÉNTICO */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => cambiarPorPaso(-1)}
          className="w-full h-10 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Anterior (-1)
        </button>

        <button
          type="button"
          onClick={() => cambiarPorPaso(1)}
          className="w-full h-10 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition"
        >
          Siguiente (+1) <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* RESULTADO CON ALTURA MÍNIMA FIJA PARA EVITAR SALTOS */}
      <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="w-24 text-center py-1 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xl font-extrabold">
            {valorTotal}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={valorTotal === 0}
              onClick={() => pronunciarMapudungun(textoMapudungun, { usarVozFrancesaParaU: true })}
              className="w-28 h-9 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition"
            >
              <Volume2 className="w-4 h-4" /> Escuchar
            </button>
            <button
              type="button"
              disabled={valorTotal === 0}
              onClick={guardarNumero}
              title="Guardar en Mi Glosario"
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition"
            >
              <BookmarkPlus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="min-h-[64px] flex flex-wrap items-center gap-x-2 gap-y-1 text-xl sm:text-2xl font-extrabold">
          {partesColoreadas.map((p, idx) => (
            <span key={idx} className={p.color || 'text-slate-500'}>
              {p.texto}
            </span>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{textoEspanol}</span>
          </span>
          {guardadoOk && <span className="text-emerald-400 font-semibold shrink-0">¡Guardado!</span>}
        </div>
      </div>

      {/* MINI-RETO AUDITIVO DE NÚMEROS (+1 PT) */}
      <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 shrink-0" /> Desafío Numérico (+1 pt)
          </span>
          <button
            type="button"
            onClick={generarMiniReto}
            className="w-28 h-8 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition"
          >
            {retoActivo ? 'Otro número' : 'Probar oído'}
          </button>
        </div>

        {retoActivo && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="truncate">
                ¿Qué número es <strong className="text-amber-300">«{retoActivo.mapu}»</strong>?
              </span>
              <button
                type="button"
                onClick={() => pronunciarMapudungun(retoActivo.mapu, { usarVozFrancesaParaU: true })}
                className="text-emerald-400 hover:underline flex items-center gap-1 shrink-0 ml-2"
              >
                <Volume2 className="w-3.5 h-3.5" /> Oír
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {retoActivo.opciones.map((op) => {
                const esOk = op === retoActivo.numero;
                const elegida = respuestaReto === op;
                let estilo = 'bg-slate-900 border-slate-700 text-white hover:border-sky-500';
                if (respuestaReto !== null) {
                  if (esOk) estilo = 'bg-emerald-600/20 border-emerald-500 text-emerald-300';
                  else if (elegida) estilo = 'bg-rose-600/20 border-rose-500 text-rose-300';
                  else estilo = 'bg-slate-900/40 border-slate-800 text-slate-500';
                }

                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => responderMiniReto(op)}
                    className={`w-full h-9 rounded-lg border font-mono text-sm font-bold flex items-center justify-center gap-1 transition ${estilo}`}
                  >
                    <span>{op}</span>
                    {respuestaReto !== null && esOk && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {respuestaReto !== null && elegida && !esOk && <XCircle className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
