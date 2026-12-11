import React, { useState } from 'react';
import { RAICES, PARTICULAS, REGLAS_GRAFIA } from '../data/morfologia';

export default function LaboratorioMorfologico({ onGuardarPalabra }) {
  const [raizSeleccionada, setRaizSeleccionada] = useState(RAICES[0]);
  const [particulasActivas, setParticulasActivas] = useState([]);
  const [textoOriginal, setTextoOriginal] = useState('');
  const [textoReescrito, setTextoReescrito] = useState('');
  const [notaEdicion, setNotaEdicion] = useState('');

  const GRUPOS_EXCLUYENTES = [
    ['pa', 'pu'],                // Dirección: hacia acá vs. hacia allá
    ['n', 'ymi', 'y', 'yiñ', 'iñ'], // Persona gramatical (solo una persona por verbo)
    ['tu', 'fu'],                // Mutuamente excluyentes según tu regla
  ];

  const toggleParticula = (particula) => {
    const existe = particulasActivas.some((p) => p.id === particula.id);

    if (existe) {
      setParticulasActivas(particulasActivas.filter((p) => p.id !== particula.id));
      return;
    }

    // Buscar si pertenece a un grupo excluyente
    const grupo = GRUPOS_EXCLUYENTES.find((g) => g.includes(particula.forma));

    // Quitar cualquier otra partícula activa que pertenezca al mismo grupo
    const filtradas = grupo
      ? particulasActivas.filter((p) => !grupo.includes(p.forma))
      : particulasActivas;

    const nuevas = [...filtradas, particula].sort((a, b) => a.orden - b.orden);
    setParticulasActivas(nuevas);
  };

    const terminaEnConsonante = /[mnñlrwy]$/i.test(raizSeleccionada.raiz);
  const sufijosUnidos = particulasActivas.map((p) => p.forma).join('');
  const necesitaEnlace = terminaEnConsonante && /^(n|yiñ)$/.test(sufijosUnidos);
  const enlace = necesitaEnlace ? 'ü' : '';

  const palabraConstruida = raizSeleccionada.raiz + enlace + sufijosUnidos;

  const convertirARaguileo = () => {
    let resultado = textoOriginal;
    REGLAS_GRAFIA.forEach((regla) => {
      resultado = resultado.replace(regla.de, regla.a);
    });
    setTextoReescrito(resultado);
    setNotaEdicion('Adaptación aproximada a grafemario Raguileo (tx, g, v).');
  };

  const enviarAlEditor = () => {
    setTextoOriginal(palabraConstruida);
    setTextoReescrito(palabraConstruida);
    setNotaEdicion(
      `Raíz: ${raizSeleccionada.raiz} (${raizSeleccionada.significado})` +
        (particulasActivas.length
          ? ` + Partículas: ${particulasActivas.map((p) => `-${p.forma}`).join(', ')}`
          : '')
    );
  };

  const guardarEnGlosario = () => {
    if (!textoReescrito.trim()) return;
    if (onGuardarPalabra) {
      onGuardarPalabra({
        palabra: textoReescrito.trim(),
        significado: notaEdicion || 'Término editado en laboratorio',
        fecha: new Date().toLocaleDateString(),
      });
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-emerald-400">Laboratorio Morfológico</h2>
            <p className="text-xs text-slate-400">Combina una raíz (folil) con partículas</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            Aglutinación
          </span>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
            1. Elige una raíz (Folil)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {RAICES.map((item) => {
              const activa = raizSeleccionada.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setRaizSeleccionada(item)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    activa
                      ? 'bg-emerald-600/30 border-emerald-400 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="font-bold text-sm">{item.raiz}-</div>
                  <div className="text-[11px] text-slate-400 truncate">{item.significado}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
            2. Agrega partículas (Sufijos)
          </label>
          <div className="flex flex-wrap gap-2">
            {PARTICULAS.map((part) => {
              const seleccionada = particulasActivas.some((p) => p.id === part.id);
              return (
                <button
                  key={part.id}
                  onClick={() => toggleParticula(part)}
                  title={part.funcion}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    seleccionada
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  -{part.forma}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="text-xs text-slate-400">Palabra resultante:</div>
          <div className="text-3xl font-extrabold tracking-wide text-emerald-300">
            {raizSeleccionada.raiz}
            {enlace && <span className="text-sky-300">{enlace}</span>}
            {particulasActivas.map((p) => (
              <span key={p.id} className="text-amber-300">
                {p.forma}
              </span>
            ))}
          </div>

          <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800/80">
            <div>
              <span className="text-emerald-400 font-semibold">{raizSeleccionada.raiz}:</span>{' '}
              {raizSeleccionada.significado}
            </div>
            {particulasActivas.map((p) => (
              <div key={p.id}>
                <span className="text-amber-400 font-semibold">-{p.forma}:</span> {p.funcion}
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={enviarAlEditor}
              className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              Pasar al Editor →
            </button>
            <button
              onClick={() => setParticulasActivas([])}
              className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-emerald-400">Editor de Reescritura</h2>
            <p className="text-xs text-slate-400">Ajusta grafías y guarda tus términos</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
            Wirin
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Palabra o frase base</label>
            <input
              type="text"
              value={textoOriginal}
              onChange={(e) => {
                setTextoOriginal(e.target.value);
                setTextoReescrito(e.target.value);
              }}
              placeholder="Ej: kimün, küme mongen, nütramkan..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={convertirARaguileo}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-emerald-300 border border-slate-700 transition"
            >
              Probar grafía Raguileo (tx, g, v)
            </button>
            <button
              type="button"
              onClick={() => {
                setTextoReescrito(textoOriginal);
                setNotaEdicion('Grafía Unificada restaurada.');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 transition"
            >
              Restaurar base
            </button>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Versión reescrita / final</label>
            <textarea
              rows={2}
              value={textoReescrito}
              onChange={(e) => setTextoReescrito(e.target.value)}
              placeholder="Edita aquí tu versión final..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-emerald-500/40 text-emerald-200 font-semibold text-base focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Nota de significado o desglose
            </label>
            <input
              type="text"
              value={notaEdicion}
              onChange={(e) => setNotaEdicion(e.target.value)}
              placeholder="Escribe el significado o análisis de la palabra..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-emerald-400"
            />
          </div>

          <button
            type="button"
            onClick={guardarEnGlosario}
            disabled={!textoReescrito.trim()}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold transition shadow-lg shadow-emerald-950/50"
          >
            + Guardar en mi Glosario Personal
          </button>
        </div>
      </div>
    </section>
  );
}
