import { useState, useMemo, useEffect } from 'react';
import { Award, Download, Upload, Flame, CheckCircle2, Sparkles } from 'lucide-react';
import { notificarCambioPuntos } from '../utils/gamificacion';

export default function PanelProgreso({ glosarioPersonal = [], onRestaurarGlosario }) {
  const [mensaje, setMensaje] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refrescar = () => setTick((t) => t + 1);
    window.addEventListener('kimun-puntos-actualizados', refrescar);
    return () => window.removeEventListener('kimun-puntos-actualizados', refrescar);
  }, []);

  const stats = useMemo(() => {
    const ptsOraciones = Number(localStorage.getItem('kimun_oraciones_pts')) || 0;
    const rachaOraciones = Number(localStorage.getItem('kimun_oraciones_mejor_racha')) || 0;
    const ptsConj = Number(localStorage.getItem('kimun_conj_pts')) || 0;
    const rachaConj = Number(localStorage.getItem('kimun_conj_racha')) || 0;
    const ptsQuiz = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
    const ptsTarjetas = Number(localStorage.getItem('kimun_tarjetas_pts')) || 0;

    let progConj = {};
    try {
      progConj = JSON.parse(localStorage.getItem('kimun_conjugacion_progreso') || '{}');
    } catch {}
    const formasDominadas = Object.values(progConj).filter((v) => v === 'facil').length;

    return {
      totalPuntos: Math.max(0, ptsOraciones + ptsConj + ptsQuiz + ptsTarjetas),
      ptsOraciones,
      ptsConj,
      ptsQuiz,
      ptsTarjetas,
      mejorRacha: Math.max(rachaOraciones, rachaConj),
      formasDominadas,
      palabrasGlosario: glosarioPersonal.length,
    };
  }, [glosarioPersonal, tick]);

  const exportarRespaldo = () => {
    const respaldo = {
      app: 'Kimün App',
      fecha: new Date().toISOString(),
      datos: {
        kimun_oraciones_pts: localStorage.getItem('kimun_oraciones_pts') || '0',
        kimun_oraciones_racha: localStorage.getItem('kimun_oraciones_racha') || '0',
        kimun_oraciones_mejor_racha: localStorage.getItem('kimun_oraciones_mejor_racha') || '0',
        kimun_conj_pts: localStorage.getItem('kimun_conj_pts') || '0',
        kimun_conj_racha: localStorage.getItem('kimun_conj_racha') || '0',
        kimun_quiz_pts: localStorage.getItem('kimun_quiz_pts') || '0',
        kimun_tarjetas_pts: localStorage.getItem('kimun_tarjetas_pts') || '0',
        kimun_tarjetas_aprendidas: localStorage.getItem('kimun_tarjetas_aprendidas') || '[]',
        kimun_dificultad: localStorage.getItem('kimun_dificultad') || '{}',
        kimun_conjugacion_progreso: localStorage.getItem('kimun_conjugacion_progreso') || '{}',
        kimun_diccionario_custom: localStorage.getItem('kimun_diccionario_custom') || '[]',
        glosarioPersonal,
      },
    };

    const blob = new Blob([JSON.stringify(respaldo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kimun-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setMensaje('Respaldo descargado correctamente.');
    setTimeout(() => setMensaje(''), 3000);
  };

  const importarRespaldo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed?.datos) throw new Error('Formato inválido');

        Object.entries(parsed.datos).forEach(([clave, valor]) => {
          if (clave === 'glosarioPersonal' && Array.isArray(valor) && onRestaurarGlosario) {
            onRestaurarGlosario(valor);
          } else if (typeof valor === 'string') {
            localStorage.setItem(clave, valor);
          }
        });

        notificarCambioPuntos();
        setTick((t) => t + 1);
        setMensaje('¡Progreso restaurado! Actualiza con el botón superior para ver todo.');
      } catch {
        setMensaje('El archivo no corresponde a un respaldo válido de Kimün App.');
      }
      setTimeout(() => setMensaje(''), 4000);
    };
    reader.readAsText(file);
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Progreso Unificado y Respaldo
          </h3>
          <p className="text-xs text-slate-400">
            Resumen global de tu aprendizaje y copia de seguridad portátil
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportarRespaldo}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> Exportar JSON
          </button>

          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer transition border border-slate-700">
            <Upload className="w-3.5 h-3.5" /> Restaurar
            <input type="file" accept=".json" onChange={importarRespaldo} className="hidden" />
          </label>
        </div>
      </div>

      {mensaje && (
        <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300 text-xs font-medium">
          {mensaje}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="text-xs text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Puntos Totales
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">{stats.totalPuntos}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Quiz: {stats.ptsQuiz} · Tarj: {stats.ptsTarjetas} · Orac: {stats.ptsOraciones}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="text-xs text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" /> Mejor Racha
          </div>
          <div className="text-2xl font-extrabold text-orange-300 mt-1">{stats.mejorRacha}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Aciertos consecutivos</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="text-xs text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Verbos Dominados
          </div>
          <div className="text-2xl font-extrabold text-sky-300 mt-1">{stats.formasDominadas}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Formas marcadas fáciles</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="text-xs text-slate-400">Glosario Personal</div>
          <div className="text-2xl font-extrabold text-amber-300 mt-1">{stats.palabrasGlosario}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Palabras creadas</div>
        </div>
      </div>
    </section>
  );
}
