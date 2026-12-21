import { useState, useEffect } from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  Printer,
  UserCheck,
} from 'lucide-react';

const INSIGNIAS_CONFIG = [
  {
    id: 'primeros_pasos',
    titulo: 'Wüne Chillkatufe',
    subtitulo: 'Primeros Pasos (25+ pts)',
    requisito: (r, apr) => r.total >= 25 || apr >= 10,
  },
  {
    id: 'vocabulario_100',
    titulo: 'Kimün Nemül',
    subtitulo: '100 Palabras Aprendidas',
    requisito: (_, apr) => apr >= 100,
  },
  {
    id: 'racha_10',
    titulo: 'Newen Rakiduam',
    subtitulo: 'Racha de 10 Aciertos',
    requisito: (r) => r.mejorRacha >= 10,
  },
  {
    id: 'nivel_1_completo',
    titulo: 'Chillkatufe Kümeche',
    subtitulo: 'Nivel 1 Completo (5.000 pts)',
    requisito: (r) => r.total >= 5000,
  },
];

function leerProgresoLocal() {
  const quiz = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
  const oraciones = Number(localStorage.getItem('kimun_oraciones_pts')) || 0;
  const tarjetas = Number(localStorage.getItem('kimun_tarjetas_pts')) || 0;
  const mejorRacha = Number(localStorage.getItem('kimun_mejor_racha')) || 0;
  return {
    total: Math.max(0, quiz + oraciones + tarjetas),
    mejorRacha,
  };
}

export default function InsigniasDiploma() {
  const [resumen, setResumen] = useState(() => leerProgresoLocal());
  const [aprendidasCount, setAprendidasCount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_tarjetas_aprendidas') || '[]').length;
    } catch {
      return 0;
    }
  });
  const [nombreEstudiante, setNombreEstudiante] = useState(
    () => localStorage.getItem('kimun_nombre_estudiante') || ''
  );

  useEffect(() => {
    const actualizar = () => {
      setResumen(leerProgresoLocal());
      try {
        setAprendidasCount(
          JSON.parse(localStorage.getItem('kimun_tarjetas_aprendidas') || '[]').length
        );
      } catch {}
    };
    window.addEventListener('kimun-puntos-actualizados', actualizar);
    return () => window.removeEventListener('kimun-puntos-actualizados', actualizar);
  }, []);


  const guardarNombre = (valor) => {
    setNombreEstudiante(valor);
    localStorage.setItem('kimun_nombre_estudiante', valor);
  };

  const nivelActual = Math.floor(resumen.total / 5000) + 1;
  const desbloqueadas = INSIGNIAS_CONFIG.filter((ins) =>
    ins.requisito(resumen, aprendidasCount)
  );

  const generarDiplomaPdf = () => {
    const nombreFinal = nombreEstudiante.trim() || 'Estudiante de Mapudungun';
    const fechaHoy = new Date().toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const ventana = window.open('', '_blank', 'width=950,height=700');
    if (!ventana) {
      alert('Permite las ventanas emergentes en tu navegador para generar el diploma.');
      return;
    }

    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Diploma Kimün App - ${nombreFinal}</title>
        </head>
        <body style="margin:0;padding:24px;background:#f8fafc;font-family:Georgia,serif;color:#0f172a;">
          <div style="border:6px double #065f46;border-radius:16px;padding:42px;background:#ffffff;text-align:center;max-width:820px;margin:0 auto;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
            <div style="font-size:13px;letter-spacing:3px;text-transform:uppercase;color:#059669;font-family:sans-serif;font-weight:bold;">
              Ediciones Chakana · Alfabeto Mapuche Unificado
            </div>
            <h1 style="font-size:36px;margin:14px 0 6px 0;color:#064e3b;">
              DIPLOMA DE RECONOCIMIENTO
            </h1>
            <p style="font-size:16px;color:#475569;margin:0 0 24px 0;">
              Se otorga el presente certificado en Mapudungun a:
            </p>

            <div style="font-size:32px;font-weight:bold;color:#0f172a;border-bottom:2px solid #cbd5e1;display:inline-block;padding:6px 36px;margin-bottom:24px;">
              ${nombreFinal}
            </div>

            <p style="font-size:16px;line-height:1.6;color:#334155;max-width:640px;margin:0 auto 24px auto;">
              Por su dedicación y avance en el estudio y revitalización del <strong>Mapudungun</strong> mediante <strong>Kimün App</strong>, alcanzando el <strong>Nivel ${nivelActual}</strong> con <strong>${resumen.total} puntos acumulados</strong>, <strong>${aprendidasCount} términos dominados</strong> y <strong>${desbloqueadas.length} de ${INSIGNIAS_CONFIG.length} insignias culturales</strong>.
            </p>

            <div style="margin:24px auto;padding:12px 20px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;display:inline-block;font-family:sans-serif;font-size:13px;color:#065f46;">
              <strong>Mari mari · Chaltu may · Pewkallal</strong>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:42px;padding-top:16px;border-top:1px solid #e2e8f0;font-family:sans-serif;font-size:12px;color:#64748b;">
              <div style="text-align:left;">
                Emitido el ${fechaHoy}<br/>
                Plataforma: kimun-mapudungun.vercel.app
              </div>
              <div style="text-align:right;">
                <strong style="color:#065f46;">Ediciones Chakana</strong><br/>
                Programa de Aprendizaje Intercultural
              </div>
            </div>
          </div>
        </body>
      </html>
    `);

    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 300);
  };

    return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Insignias Culturales y Diploma Oficial
          </h3>
          <p className="text-xs text-slate-400">
            Logros desbloqueados ({desbloqueadas.length}/{INSIGNIAS_CONFIG.length}) y certificado imprimible
          </p>
        </div>
      </div>

      {/* CUADRÍCULA DE INSIGNIAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {INSIGNIAS_CONFIG.map((ins) => {
          const lograda = ins.requisito(resumen, aprendidasCount);
          return (
            <div
              key={ins.id}
              className={`p-3.5 rounded-xl border transition flex flex-col justify-between space-y-2 ${
                lograda
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-white shadow'
                  : 'bg-slate-950/60 border-slate-800 text-slate-500 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-300">
                  {ins.titulo}
                </span>
                {lograda ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-slate-300">{ins.subtitulo}</div>
            </div>
          );
        })}
      </div>

      {/* GENERADOR DE DIPLOMA PERSONALIZADO */}
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            Nombre completo para tu Diploma (PDF):
          </label>
          <input
            type="text"
            value={nombreEstudiante}
            onChange={(e) => guardarNombre(e.target.value)}
            placeholder="Escribe tu nombre y apellido aquí..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="button"
          onClick={generarDiplomaPdf}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition shrink-0 sm:mt-5"
        >
          <Printer className="w-4 h-4" />
          <span>Generar Diploma PDF</span>
        </button>
      </div>
    </section>
  );
}
