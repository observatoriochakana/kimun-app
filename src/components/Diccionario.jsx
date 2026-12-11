import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Volume2,
  BookMarked,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import { DICCIONARIO_ITEMS, CATEGORIAS_DICCIONARIO } from '../utils/diccionarioData';

const STORAGE_KEY = 'kimun_diccionario_custom';

export default function Diccionario({ onCambiarItems }) {
  const [items, setItems] = useState(() => {
    try {
      const guardados = localStorage.getItem(STORAGE_KEY);
      if (guardados) {
        const parsed = JSON.parse(guardados);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DICCIONARIO_ITEMS;
  });

  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [mostrarCategoriasMovil, setMostrarCategoriasMovil] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [formEdicion, setFormEdicion] = useState({
    mapudungun: '',
    espanol: '',
    ejemplo: '',
    foneticaAudio: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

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

  const itemsFiltrados = items.filter((item) => {
    if (!item || typeof item !== 'object' || !item.mapudungun) return false;
    const coincideCategoria =
      categoriaActiva === 'Todas' || item.categoria === categoriaActiva;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      String(item.mapudungun || '').toLowerCase().includes(texto) ||
      String(item.espanol || '').toLowerCase().includes(texto) ||
      String(item.ejemplo || '').toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  const pronunciar = (item) => {
    window.speechSynthesis.cancel();
    const baseAudio = item.foneticaAudio?.trim()
      ? item.foneticaAudio
      : item.mapudungun.replace(/ü/g, 'e').replace(/Ü/g, 'E');
    const utterance = new SpeechSynthesisUtterance(baseAudio);
    utterance.lang = 'es-CL';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  const iniciarEdicion = (item) => {
    setEditandoId(item.id);
    setFormEdicion({
      mapudungun: item.mapudungun,
      espanol: item.espanol,
      ejemplo: item.ejemplo || '',
      foneticaAudio: item.foneticaAudio || '',
    });
  };

  const guardarEdicion = (id) => {
    if (!formEdicion.mapudungun.trim() || !formEdicion.espanol.trim()) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              mapudungun: formEdicion.mapudungun.trim(),
              espanol: formEdicion.espanol.trim(),
              ejemplo: formEdicion.ejemplo.trim(),
              foneticaAudio: formEdicion.foneticaAudio.trim(),
            }
          : item
      )
    );
    setEditandoId(null);
    if (onCambiarItems) onCambiarItems();
  };

  const eliminarItem = (id, palabra) => {
    if (!window.confirm(`¿Eliminar "${palabra}" porque no es representativo?`)) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (onCambiarItems) onCambiarItems();
  };

  const restaurarOriginales = () => {
    if (!window.confirm('¿Restaurar todas las entradas y audios originales?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setItems(DICCIONARIO_ITEMS);
    setEditandoId(null);
    if (onCambiarItems) onCambiarItems();
  };

  const hayCambiosLocales =
    items.length !== DICCIONARIO_ITEMS.length ||
    Boolean(localStorage.getItem(STORAGE_KEY));

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <BookMarked className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Diccionario Unificado y Frases Útiles
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {hayCambiosLocales && (
            <button
              type="button"
              onClick={restaurarOriginales}
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar base
            </button>
          )}
          <span className="text-xs text-slate-400">
            {itemsFiltrados.length} entradas disponibles
          </span>
        </div>
      </div>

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

      <div className="sm:hidden">
        <button
          type="button"
          onClick={() => setMostrarCategoriasMovil((prev) => !prev)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-medium text-slate-200"
        >
          <span>
            Categoría: <strong className="text-emerald-400">{categoriaActiva}</strong>
          </span>
          {mostrarCategoriasMovil ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>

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

      {itemsFiltrados.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm">
          No se encontraron palabras con "{busqueda}". Intenta con otro término.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
          {itemsFiltrados.map((item) => {
            const enEdicion = editandoId === item.id;
            return (
              <div
                key={item.id}
                className="bg-slate-950 border border-slate-800 hover:border-emerald-800/70 rounded-xl p-4 flex flex-col justify-between transition"
              >
                {enEdicion ? (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-amber-400 uppercase">
                      Editando entrada y pronunciación
                    </div>
                    <input
                      type="text"
                      value={formEdicion.mapudungun}
                      onChange={(e) =>
                        setFormEdicion({ ...formEdicion, mapudungun: e.target.value })
                      }
                      placeholder="Mapudungun"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={formEdicion.espanol}
                      onChange={(e) =>
                        setFormEdicion({ ...formEdicion, espanol: e.target.value })
                      }
                      placeholder="Español"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200"
                    />
                    <input
                      type="text"
                      value={formEdicion.foneticaAudio}
                      onChange={(e) =>
                        setFormEdicion({ ...formEdicion, foneticaAudio: e.target.value })
                      }
                      placeholder="Guía fonética para audio (opcional)"
                      className="w-full bg-slate-900 border border-sky-700/60 rounded-lg px-3 py-1.5 text-xs text-sky-200"
                    />
                    <input
                      type="text"
                      value={formEdicion.ejemplo}
                      onChange={(e) =>
                        setFormEdicion({ ...formEdicion, ejemplo: e.target.value })
                      }
                      placeholder="Ejemplo"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditandoId(null)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                      >
                        <X className="w-3.5 h-3.5" /> Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => guardarEdicion(item.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> Guardar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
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
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => pronunciar(item)}
                            className="p-2 bg-slate-900 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg transition"
                            title="Escuchar pronunciación"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => iniciarEdicion(item)}
                            className="p-2 bg-slate-900 hover:bg-amber-600 text-slate-400 hover:text-white rounded-lg transition"
                            title="Editar palabra o guía de audio"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => eliminarItem(item.id, item.mapudungun)}
                            className="p-2 bg-slate-900 hover:bg-rose-600 text-slate-400 hover:text-white rounded-lg transition"
                            title="Eliminar entrada no representativa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 mt-1">{item.espanol}</p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-900 flex items-center gap-1.5 text-xs text-slate-400">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{item.ejemplo}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
