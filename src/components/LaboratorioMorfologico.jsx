import { useState, useMemo } from 'react';
import {
  FlaskConical,
  Volume2,
  RotateCcw,
  Sparkles,
  BookmarkPlus,
} from 'lucide-react';
import { RAICES, PARTICULAS } from '../data/morfologia';
import {
  construirPalabraMapudungun,
  generarGlosaEspanol,
} from '../utils/motorMorfologico';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';
import LaboratorioNumerico from './LaboratorioNumerico';

const CATEGORIAS_PARTICULAS = [
  'Todas',
  'Voz',
  'Dirección',
  'Aspecto',
  'Evidencial',
  'Negación',
  'Tiempo',
  'Objeto',
  'Modo',
  'Persona',
];

const GRUPOS_UNICOS = ['voz', 'direccion', 'evidencial', 'negacion', 'objeto', 'modo', 'persona'];

export default function LaboratorioMorfologico({ onGuardarPalabra }) {
  const [raizSeleccionada, setRaizSeleccionada] = useState(RAICES[0]);
  const [particulasActivas, setParticulasActivas] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [guardadoOk, setGuardadoOk] = useState(false);

  const estaBloqueada = (particula) => {
    if (particulasActivas.some((p) => p.id === particula.id)) return false;

    if (GRUPOS_UNICOS.includes(particula.grupo)) {
      if (particulasActivas.some((p) => p.grupo === particula.grupo)) return true;
    }

    // -tu y -fu no se combinan directamente en este casillero
    if (particula.id === 'tu' && particulasActivas.some((p) => p.id === 'fu')) return true;
    if (particula.id === 'fu' && particulasActivas.some((p) => p.id === 'tu')) return true;

    // -le (estativo) solo aplica cuando la raíz termina en vocal (tras consonante es -küle)
    if (particula.id === 'le' && /[bcdfghjklmnñpqrstvwxyz]$/i.test(raizSeleccionada.raiz)) {
      return true;
    }

    // Modo (-li, -chi) ya incluye 1ª persona y es incompatible con terminaciones de persona y tiempo real (-a, -fu)
    if (particula.grupo === 'modo') {
      if (particulasActivas.some((p) => p.grupo === 'persona' || p.grupo === 'tiempo')) return true;
    }
    if (particula.grupo === 'persona' || particula.grupo === 'tiempo') {
      if (particulasActivas.some((p) => p.grupo === 'modo')) return true;
    }

    // -kil (negación prohibitiva/volitiva) no se combina con tiempo real (-a, -fu) ni con optativo -li
    if (particula.id === 'kil') {
      if (particulasActivas.some((p) => p.grupo === 'tiempo' || p.id === 'li')) return true;
    }
    if (particula.grupo === 'tiempo' || particula.id === 'li') {
      if (particulasActivas.some((p) => p.id === 'kil')) return true;
    }

    return false;
  };

  const toggleParticula = (particula) => {
    const existe = particulasActivas.some((p) => p.id === particula.id);
    if (existe) {
      setParticulasActivas(particulasActivas.filter((p) => p.id !== particula.id));
      return;
    }

    if (estaBloqueada(particula)) return;

    const nuevas = [...particulasActivas, particula].sort((a, b) => a.orden - b.orden);
    setParticulasActivas(nuevas);
  };

  const { palabra: palabraConstruida, segmentos } = useMemo(
    () => construirPalabraMapudungun(raizSeleccionada, particulasActivas),
    [raizSeleccionada, particulasActivas]
  );

  const glosaAutomatica = useMemo(
    () => generarGlosaEspanol(raizSeleccionada, particulasActivas),
    [raizSeleccionada, particulasActivas]
  );

  const particulasVisibles = useMemo(() => {
    if (categoriaFiltro === 'Todas') return PARTICULAS;
    return PARTICULAS.filter((p) => p.categoria === categoriaFiltro);
  }, [categoriaFiltro]);

  const guardarPalabraConstruida = () => {
    if (!palabraConstruida || !onGuardarPalabra) return;
    onGuardarPalabra({
      palabra: palabraConstruida,
      significado: glosaAutomatica,
    });
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* COLUMNA IZQUIERDA: LABORATORIO MORFOLÓGICO */}
      <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
              <FlaskConical className="w-5 h-5" />
              Laboratorio Morfológico
            </h2>
            <p className="text-xs text-slate-400">
              Combina raíz (folil) + sufijos respetando casilleros y fonética
            </p>
          </div>
          {particulasActivas.length > 0 && (
            <button
              type="button"
              onClick={() => setParticulasActivas([])}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Limpiar
            </button>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            1. Elige una raíz (Folil)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {RAICES.map((r) => {
              const activa = raizSeleccionada.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRaizSeleccionada(r);
                    if (/[bcdfghjklmnñpqrstvwxyz]$/i.test(r.raiz)) {
                      setParticulasActivas((prev) => prev.filter((p) => p.id !== 'le'));
                    }
                  }}
                >
                  <div className="font-bold text-sm text-emerald-300">{r.raiz}-</div>
                  <div className="text-[11px] text-slate-400 truncate">{r.significado}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              2. Agrega partículas (Sufijos)
            </label>
            <div className="flex flex-wrap gap-1">
              {CATEGORIAS_PARTICULAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoriaFiltro(cat)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition ${
                    categoriaFiltro === cat
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {particulasVisibles.map((part) => {
              const activa = particulasActivas.some((p) => p.id === part.id);
              const bloqueada = estaBloqueada(part);

              let estiloBoton =
                'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600';
              if (activa) {
                estiloBoton = 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm';
              } else if (bloqueada) {
                estiloBoton =
                  'bg-rose-950/70 border-rose-500 text-rose-300 cursor-not-allowed';
              }

              return (
                <button
                  key={part.id}
                  type="button"
                  disabled={bloqueada}
                  onClick={() => toggleParticula(part)}
                  title={
                    bloqueada
                      ? 'Bloqueada: desmarca la partícula activa de su grupo para habilitar'
                      : `${part.categoria}: ${part.funcion}`
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${estiloBoton}`}
                >
                  -{part.forma}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Palabra resultante:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  pronunciarMapudungun(palabraConstruida, { usarVozFrancesaParaU: true })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
              >
                <Volume2 className="w-4 h-4" /> Escuchar
              </button>
              <button
                type="button"
                onClick={guardarPalabraConstruida}
                title="Guardar en Mi Glosario"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              >
                <BookmarkPlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-2xl sm:text-3xl font-extrabold tracking-wide break-words">
            {segmentos.map((seg, idx) => (
              <span
                key={idx}
                className={
                  seg.tipo === 'raiz'
                    ? 'text-emerald-300'
                    : seg.tipo === 'enlace'
                    ? 'text-sky-400'
                    : 'text-amber-300'
                }
              >
                {seg.texto}
              </span>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs text-slate-300">
            <span className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{glosaAutomatica}</span>
            </span>
            {guardadoOk && <span className="text-emerald-400 font-semibold">¡Guardado!</span>}
          </div>
        </div>
      </section>

      {/* COLUMNA DERECHA: LABORATORIO NUMÉRICO */}
      <LaboratorioNumerico onGuardarPalabra={onGuardarPalabra} />
    </div>
  );
}
