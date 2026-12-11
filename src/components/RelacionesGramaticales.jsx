import { useState, useMemo } from 'react';
import ConstructorNominal from './ConstructorNominal';
import {
  ArrowRightLeft,
  Volume2,
  UserCheck,
  Users,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import {
  VERBOS_TRANSITIVOS,
  PARTICIPANTES,
  construirInteraccion,
  EJERCICIOS_INTERACCION,
} from '../data/relacionesGramaticales';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

export default function RelacionesGramaticales() {
  const [verboSel, setVerboSel] = useState(VERBOS_TRANSITIVOS[0]);
  const [agenteId, setAgenteId] = useState('1s');
  const [pacienteId, setPacienteId] = useState('3p');

  const [idxEjercicio, setIdxEjercicio] = useState(0);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  const [puntos, setPuntos] = useState(0);

  const resultado = useMemo(
    () => construirInteraccion(verboSel, agenteId, pacienteId),
    [verboSel, agenteId, pacienteId]
  );

  const invertirRoles = () => {
    setAgenteId(pacienteId);
    setPacienteId(agenteId);
  };

  const ejercicioActual = EJERCICIOS_INTERACCION[idxEjercicio];

  const seleccionarOpcion = (op) => {
    if (respuestaUsuario) return;
    setRespuestaUsuario(op);
    if (op === ejercicioActual.formaExacta) {
      setPuntos((p) => p + 1);
    }
    pronunciarMapudungun(op, { usarVozFrancesaParaU: true });
  };

  const siguienteEjercicio = () => {
    setRespuestaUsuario(null);
    setIdxEjercicio((prev) => (prev + 1) % EJERCICIOS_INTERACCION.length);
  };

    return (
    <div className="space-y-6">
      <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
        <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5" />
              Oraciones e Inversión (Persona Focal vs. Satélite)
            </h2>
            <p className="text-xs text-slate-400">
              Jerarquía mapuche: 1ª persona → 2ª persona → 3ª próxima → 3ª obviativa
            </p>
          </div>
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 self-start sm:self-auto">
            Directa vs. Inversa
          </span>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            1. Elige un verbo transitivo
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {VERBOS_TRANSITIVOS.map((v) => {
              const activo = verboSel.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVerboSel(v)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    activo
                      ? 'bg-emerald-950/60 border-emerald-500 text-white shadow'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-emerald-300">{v.infinitivo}</div>
                  <div className="text-[11px] text-slate-400 truncate">{v.significado}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" /> Quién realiza la acción (Agente)
            </label>
            <select
              value={agenteId}
              onChange={(e) => setAgenteId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {PARTICIPANTES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={invertirRoles}
            title="Invertir Agente y Paciente (ej. pefiñ ↔ peenew)"
            className="mx-auto mt-2 md:mt-5 p-2.5 rounded-xl bg-slate-800 hover:bg-amber-600 text-slate-200 hover:text-white border border-slate-700 transition flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span className="md:hidden">Invertir roles</span>
          </button>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Quién recibe la acción (Paciente)
            </label>
            <select
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            >
              {PARTICIPANTES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-lg border ${
                resultado.color === 'emerald'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : resultado.color === 'amber'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
              }`}
            >
              Construcción {resultado.tipo}
            </span>

            <button
              type="button"
              onClick={() =>
                pronunciarMapudungun(resultado.oracionEjemplo, { usarVozFrancesaParaU: true })
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              <Volume2 className="w-4 h-4" /> Escuchar oración
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Forma verbal</p>
              <div className="text-3xl font-extrabold text-white tracking-wide">
                {resultado.verboConjugado}
              </div>
              <p className="text-sm text-emerald-300 italic mt-1">“{resultado.oracionEjemplo}”</p>
              <p className="text-xs text-slate-400">{resultado.traduccion}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs">
              <div>
                <span className="text-slate-400">Persona Focal (central): </span>
                <strong className="text-emerald-300">{resultado.focal}</strong>
              </div>
              <div>
                <span className="text-slate-400">Persona Satélite (secundaria): </span>
                <strong className="text-amber-300">{resultado.satelite}</strong>
              </div>
              <p className="text-slate-300 pt-1 border-t border-slate-800 leading-relaxed">
                {resultado.explicacion}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Práctica: ¿Directa o Inversa?
            </h3>
            <p className="text-xs text-slate-400">
              Elige la forma verbal correcta según quién actúa sobre quién
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-800 text-emerald-300 border border-slate-700">
            Aciertos: {puntos} · Pregunta {idxEjercicio + 1}/{EJERCICIOS_INTERACCION.length}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
          <p className="text-sm sm:text-base font-bold text-white">
            ¿Cómo se dice: <span className="text-emerald-300">“{ejercicioActual.consigna}”</span>?
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ejercicioActual.opciones.map((op) => {
              const esCorrecta = op === ejercicioActual.formaExacta;
              const elegida = respuestaUsuario === op;

              let estilo = 'bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-500';
              if (respuestaUsuario) {
                if (esCorrecta) {
                  estilo = 'bg-emerald-600/20 border-emerald-500 text-emerald-300';
                } else if (elegida) {
                  estilo = 'bg-rose-600/20 border-rose-500 text-rose-300';
                } else {
                  estilo = 'bg-slate-900/50 border-slate-800 text-slate-500';
                }
              }

              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => seleccionarOpcion(op)}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-bold transition flex items-center justify-center gap-1.5 ${estilo}`}
                >
                  <span>{op}</span>
                  {respuestaUsuario && esCorrecta && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {respuestaUsuario && elegida && !esCorrecta && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {respuestaUsuario && (
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed">{ejercicioActual.pista}</p>
              <button
                type="button"
                onClick={siguienteEjercicio}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Siguiente ejercicio</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <ConstructorNominal />
    </div>
  );
}

