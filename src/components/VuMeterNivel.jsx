import { useState, useEffect } from 'react';
import { Flame, Trophy, X } from 'lucide-react';
import { obtenerPuntosTotalesGlobales } from '../utils/gamificacion';

const NIVELES = [
  { nivel: 1, nombre: 'CHILLKATUFE (APRENDIZ)', min: 0, max: 5000 },
  { nivel: 2, nombre: 'KIMELTUFE (ESTUDIANTE)', min: 5000, max: 10000 },
  { nivel: 3, nombre: 'WEICHAFE (GUERRERO/A)', min: 10000, max: 15000 },
  { nivel: 4, nombre: 'KIMCHE (SABIO/A)', min: 15000, max: 20000 },
  { nivel: 5, nombre: 'GENPIN (MAESTRO/A DEL HABLA)', min: 20000, max: 25000 },
];

export default function VuMeterNivel() {
  const [puntos, setPuntos] = useState(() => obtenerPuntosTotalesGlobales());
  const [modalRacha, setModalRacha] = useState(null);

  useEffect(() => {
    const actualizar = () => setPuntos(obtenerPuntosTotalesGlobales());
    const abrirRacha = (e) => setModalRacha(e.detail?.racha || 10);

    window.addEventListener('kimun-puntos-actualizados', actualizar);
    window.addEventListener('storage', actualizar);
    window.addEventListener('kimun-racha-10', abrirRacha);

    return () => {
      window.removeEventListener('kimun-puntos-actualizados', actualizar);
      window.removeEventListener('storage', actualizar);
      window.removeEventListener('kimun-racha-10', abrirRacha);
    };
  }, []);

  const infoNivel =
    NIVELES.find((n) => puntos >= n.min && puntos < n.max) || NIVELES[NIVELES.length - 1];

  const rango = infoNivel.max - infoNivel.min;
  const progresoEnNivel = Math.min(rango, Math.max(0, puntos - infoNivel.min));
  const totalSegmentos = 100;
  const segmentosActivos =
    progresoEnNivel > 0
      ? Math.min(totalSegmentos, Math.ceil((progresoEnNivel / rango) * totalSegmentos))
      : 0;

  const obtenerColorSegmento = (idx, encendido) => {
    const ratio = idx / totalSegmentos;

    if (!encendido) {
      if (ratio >= 0.85) return 'bg-rose-950/35 border border-rose-900/30';
      if (ratio >= 0.68) return 'bg-amber-950/35 border border-amber-900/30';
      if (ratio >= 0.45) return 'bg-emerald-950/35 border border-emerald-900/30';
      return 'bg-slate-800/80 border border-slate-700/40';
    }

    if (ratio >= 0.88) {
      return 'bg-gradient-to-t from-rose-600 to-red-400 shadow-[0_0_8px_rgba(244,63,94,0.85)]';
    }
    if (ratio >= 0.72) {
      return 'bg-gradient-to-t from-amber-500 to-yellow-300 shadow-[0_0_7px_rgba(251,191,36,0.75)]';
    }
    if (ratio >= 0.48) {
      return 'bg-gradient-to-t from-emerald-600 to-emerald-300 shadow-[0_0_7px_rgba(52,211,153,0.7)]';
    }
    if (ratio >= 0.24) {
      return 'bg-gradient-to-t from-teal-500 to-cyan-300 shadow-[0_0_6px_rgba(34,211,238,0.65)]';
    }
    return 'bg-gradient-to-t from-blue-600 to-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.65)]';
  };

  return (
    <>
      <div className="bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl px-3.5 py-2.5 space-y-2 shadow-inner">
        <div className="flex items-center justify-between text-[11px] font-bold tracking-wider">
          <span className="text-sky-400">
            NIVEL {infoNivel.nivel}: {infoNivel.nombre}
          </span>
          <span className="text-slate-300 font-mono">
            {puntos} / {infoNivel.max} PTS ·{' '}
            <span className="text-emerald-400">{segmentosActivos}/100</span>
          </span>
        </div>

        <div
          className="grid gap-[1.5px] h-3.5 p-1 rounded-lg bg-slate-900/95 border border-slate-800/90"
          style={{ gridTemplateColumns: `repeat(${totalSegmentos}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: totalSegmentos }).map((_, idx) => {
            const encendido = idx < segmentosActivos;
            return (
              <div
                key={idx}
                className={`rounded-[1.5px] transition-all duration-300 ${obtenerColorSegmento(
                  idx,
                  encendido
                )}`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-42 gap-[2px] h-2.5" style={{ gridTemplateColumns: `repeat(${totalSegmentos}, minmax(0, 1fr))` }}>
          {Array.from({ length: totalSegmentos }).map((_, idx) => {
            const encendido = idx < segmentosActivos;
            let colorBarra = 'bg-slate-800/90';
            if (encendido) {
              if (idx > totalSegmentos * 0.8) colorBarra = 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]';
              else if (idx > totalSegmentos * 0.5) colorBarra = 'bg-emerald-400';
              else colorBarra = 'bg-sky-400';
            }
            return <div key={idx} className={`rounded-[1px] transition-all duration-300 ${colorBarra}`} />;
          })}
        </div>
      </div>

      {/* VENTANA EMERGENTE RACHA DE 10 */}
      {modalRacha && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-slate-900 border border-amber-500/50 rounded-2xl p-6 text-center shadow-2xl space-y-4 relative animate-in zoom-in-95">
            <button
              type="button"
              onClick={() => setModalRacha(null)}
              className="absolute right-3 top-3 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex p-3.5 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/40">
              <Flame className="w-9 h-9 animate-bounce" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
                ¡Racha de {modalRacha} aciertos seguidos!
              </span>
              <h3 className="text-2xl font-extrabold text-white flex items-center justify-center gap-2">
                <Trophy className="w-6 h-6 text-emerald-400" /> +10 Puntos Bonus
              </h3>
              <p className="text-xs text-slate-300 pt-1">
                ¡Küme küdaw! Tu constancia hace crecer tu kimün (conocimiento).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalRacha(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
            >
              ¡Seguir practicando!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
