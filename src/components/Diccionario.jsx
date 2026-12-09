import { useState, useMemo } from 'react';
import {
  Search,
  Volume2,
  BookMarked,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DICCIONARIO_ITEMS, CATEGORIAS_DICCIONARIO } from '../utils/diccionarioData';

export default function Diccionario() {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [mostrarCategoriasMovil, setMostrarCategoriasMovil] = useState(false);

  // Ordena alfabéticamente desde la segunda hasta la penúltima, dejando 'Todas' al inicio y 'Frases Útiles' al final
  const categoriasOrdenadas = useMemo(() => {
    const intermedias = CATEGORIAS_DICCIONARIO.filter(
      (cat) => cat !== 'Todas' && cat !== 'Frases Útiles'
    ).sort((a, b) => a.localeCompare(b, 'es'));

    const lista = ['Todas', ...intermedias];
    if (CATEGORIAS_DICCIONARIO.includes('Frases Útiles')) {
      lista.push('Frases Útiles');
    }
    return lista;
  }, []);

  const itemsFiltrados = DICCIONARIO_ITEMS.filter((item) => {
    const coincideCategoria =
      categoriaActiva === 'Todas' || item.categoria === categoriaActiva;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      item.mapudungun.toLowerCase().includes(texto) ||
      item.espanol.toLowerCase().includes(texto) ||
      item.ejemplo.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  const pronunciar = (palabra) => {
    window.speechSynthesis.cancel();
    const textoLimpio = palabra.replace(/ü/g, 'e').replace(/Ü/g, 'E');
    const utterance = new SpeechSynthesisUtterance(textoLimpio);
    utterance.lang = 'es-CL';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
      {/* Título */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <BookMarked className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Diccionario Unificado y Frases Útiles
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          {itemsFiltrados.length} entradas disponibles
        </span>
      </div>

      {/* Buscador */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar en mapudungun o español (ej: agua, mari, sol, gracias)..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Selector contraíble solo visible en teléfono */}
      <div className="sm:hidden">
        <button
          type="button"
          onClick={() => setMostrarCategoriasMovil((prev) => !prev)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-medium text-slate-200"
        >
          <span>
            Categoría:{' '}
            <strong className="text-emerald-400">{categoriaActiva}</strong>
          </span>
          {mostrarCategoriasMovil ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>

      {/* Botones de categorías: contraíbles en teléfono, siempre visibles en computador */}
      <div
        className={`${
          mostrarCategoriasMovil ? 'flex' : 'hidden'
        } sm:flex flex-wrap gap-2`}
      >
        {categoriasOrdenadas.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategoriaActiva(cat);
              setMostrarCategoriasMovil(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              categoriaActiva === cat
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lista de resultados */}
      {itemsFiltrados.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm">
          No se encontraron palabras con "{busqueda}". Intenta con otro término.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
          {itemsFiltrados.map((item) => (
            <div
              key={item.id}
              className="bg-slate-950 border border-slate-800 hover:border-emerald-800/70 rounded-xl p-4 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                      {item.categoria}
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      {item.mapudungun}
                    </h3>
                  </div>
                  <button
                    onClick={() => pronunciar(item.mapudungun)}
                    className="p-2 bg-slate-900 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg transition"
                    title="Escuchar pronunciación"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-300 mt-1">{item.espanol}</p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-900 flex items-center gap-1.5 text-xs text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{item.ejemplo}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
