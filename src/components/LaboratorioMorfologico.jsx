import { useState, useMemo } from 'react';
import {
  FlaskConical,
  Volume2,
  RotateCcw,
  ArrowRight,
  BookmarkPlus,
  Sparkles,
} from 'lucide-react';
import { RAICES, PARTICULAS } from '../data/morfologia';
import {
  construirPalabraMapudungun,
  generarGlosaEspanol,
  convertirGrafemario,
} from '../utils/motorMorfologico';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

const CATEGORIAS_PARTICULAS = [
  'Todas',
  'Voz',
  'Dirección',
  'Aspecto',
  'Evidencial',
  'Negación',
  'Tiempo',
  'Objeto',
  'Persona',
];

export default function LaboratorioMorfologico({ onGuardarPalabra }) {
  const [raizSeleccionada, setRaizSeleccionada] = useState(RAICES[0]);
  const [particulasActivas, setParticulasActivas] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');

  // Estados del Editor de Reescritura
  const [textoEditor, setTextoEditor] = useState('');
  const [notaEditor, setNotaEditor] = useState('');
  const [grafemarioActivo, setGrafemarioActivo] = useState('unificado');
  const [guardadoOk, setGuardadoOk] = useState(false);

  const GRUPOS_UNICOS = ['voz', 'direccion', 'evidencial', 'negacion', 'objeto', 'persona'];

  const estaBloqueada = (particula) => {
    if (particulasActivas.some((p) => p.id === particula.id)) return false;

    if (GRUPOS_UNICOS.includes(particula.grupo)) {
      if (particulasActivas.some((p) => p.grupo === particula.grupo)) return true;
    }

    if (particula.id === 'tu' && particulasActivas.some((p) => p.id === 'fu')) return true;
    if (particula.id === 'fu' && particulasActivas.some((p) => p.id === 'tu')) return true;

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

  const enviarAlEditor = () => {
    setTextoEditor(palabraConstruida);
    setNotaEditor(glosaAutomatica);
    setGrafemarioActivo('unificado');
  };

  const aplicarGrafemario = (tipo) => {
    const base = textoEditor || palabraConstruida;
    setGrafemarioActivo(tipo);
    setTextoEditor(convertirGrafemario(base, tipo));
  };

  const manejarGuardar = (e) => {
    e.preventDefault();
    const finalPalabra = (textoEditor || palabraConstruida).trim();
    if (!finalPalabra) return;

    if (onGuardarPalabra) {
      onGuardarPalabra({
        palabra: finalPalabra,
        significado: notaEditor.trim() || glosaAutomatica,
      });
    }
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2200);
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* COLUMNA IZQUIERDA: CONSTRUCTOR MORFOLÓGICO */}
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

        {/* 1. RAÍCES */}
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
                  onClick={() => setRaizSeleccionada(r)}
                  className={`text-left p-2.5 rounded-xl border transition ${
                    activa
                      ? 'bg-emerald-950/60 border-emerald-500 text-white shadow'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-emerald-300">{r.raiz}-</div>
                  <div className="text-[11px] text-slate-400 truncate">{r.significado}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. PARTÍCULAS CON FILTRO POR CATEGORÍA */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              2. Agrega partículas (Sufijos)
            </label>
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

          <div className="flex flex-wrap gap-1.5">
            {particulasVisibles.map((part) => {
              const activa = particulasActivas.some((p) => p.id === part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => toggleParticula(part)}
                  title={`${part.categoria}: ${part.funcion}`}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    activa
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  -{part.forma}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. RESULTADO CON SEGMENTACIÓN, AUDIO Y GLOSA */}
        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Palabra resultante:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => pronunciarMapudungun(palabraConstruida, { usarVozFrancesaParaU: true })}
                title="Escuchar pronunciación"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
              >
                <Volume2 className="w-4 h-4" /> Escuchar
              </button>
              <button
                type="button"
                onClick={enviarAlEditor}
                title="Pasar al Editor de Reescritura"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              >
                Editar <ArrowRight className="w-3.5 h-3.5" />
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

          <div className="pt-2 border-t border-slate-800/80 flex items-start gap-2 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{glosaAutomatica}</span>
          </div>
        </div>
      </section>

      {/* COLUMNA DERECHA: EDITOR DE REESCRITURA Y CONVERSOR DE GRAFEMARIOS */}
      <form
        onSubmit={manejarGuardar}
        className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-amber-400">Editor y Grafemarios</h2>
            <p className="text-xs text-slate-400">
              Convierte entre Unificado, Azümchefe y Raguileo
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
            Wirin
          </span>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-slate-300">Palabra o frase en Unificado</label>
          <input
            type="text"
            value={textoEditor}
            onChange={(e) => setTextoEditor(e.target.value)}
            placeholder={`Ej: ${palabraConstruida}`}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => aplicarGrafemario('unificado')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
              grafemarioActivo === 'unificado'
                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            Unificado (ch, tr, ng, ü)
          </button>
          <button
            type="button"
            onClick={() => aplicarGrafemario('azumchefe')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
              grafemarioActivo === 'azumchefe'
                ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            Azümchefe (tx, g, lh, nh)
          </button>
          <button
            type="button"
            onClick={() => aplicarGrafemario('raguileo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
              grafemarioActivo === 'raguileo'
                ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            Raguileo (c, x, g, j, v)
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-slate-300">Significado o análisis morfológico</label>
          <textarea
            rows={2}
            value={notaEditor}
            onChange={(e) => setNotaEditor(e.target.value)}
            placeholder="Escribe el significado o análisis de la palabra..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow transition"
        >
          <BookmarkPlus className="w-4 h-4" />
          {guardadoOk ? '¡Guardado en tu Glosario Personal!' : 'Guardar en mi Glosario Personal'}
        </button>
      </form>
    </div>
  );
}
