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
  Mic,
  Square,
  CheckCircle2,
  Printer,
  FileCheck,
  Sun,
  Info,
} from 'lucide-react';

import { DICCIONARIO_ITEMS, CATEGORIAS_DICCIONARIO } from '../utils/diccionarioData';
import { numeroAMapudungun, numeroAEspanol } from '../utils/numerosMapudungun';
import { notificarCambioPuntos } from '../utils/gamificacion';
import { imprimirGuiaVocabulario } from '../utils/generadorGuiasPdf';

const STORAGE_KEY = 'kimun_diccionario_v2';

function normalizarGrafemario(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/tx/g, 'tr')
    .replace(/v/g, 'u')
    .replace(/lh/g, 'l')
    .replace(/nh/g, 'n')
    .replace(/sh/g, 's')
    .replace(/qu/g, 'k')
    .replace(/c(?=[aou])/g, 'k')
    .replace(/g(?=[aou])/g, 'ng');
}

const FALSOS_AMIGOS_MAPU = [
  {
    par: 'Wüle vs. Liwen',
    explicacion: '«Wüle» significa mañana (el día siguiente), mientras que «Liwen» significa la mañana (horas tempranas del día).',
  },
  {
    par: 'Peñi vs. Lamngen',
    explicacion: '«Peñi» lo usa un hombre hacia otro hombre; «Lamngen» lo usa una mujer hacia cualquier hermano/a y un hombre hacia una mujer.',
  },
  {
    par: 'May vs. -li (Si / Sí)',
    explicacion: '«May» significa «sí» (afirmación). Para decir «si voy» (condicional), se fusiona «-li» al verbo: «Amuli».',
  },
  {
    par: 'Plural «pu»',
    explicacion: '«Pu» pluraliza seres animados (pu che, pu trewa). Objetos o plantas (ruka, kura, rayen) no llevan «pu».',
  },
];

export default function Diccionario({ onCambiarItems, desbloqueada = true, onPedirAcceso }) {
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

  const [aprendidas, setAprendidas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_tarjetas_aprendidas') || '[]');
    } catch {
      return [];
    }
  });

  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [mostrarCategoriasMovil, setMostrarCategoriasMovil] = useState(false);
  const [limiteNumerales, setLimiteNumerales] = useState(100);

  const [editandoId, setEditandoId] = useState(null);
  const [formEdicion, setFormEdicion] = useState({
    mapudungun: '',
    espanol: '',
    ejemplo: '',
    foneticaAudio: '',
    audioPropio: '',
  });

  const [grabandoAudio, setGrabandoAudio] = useState(false);
  const [mostrarFalsosAmigos, setMostrarFalsosAmigos] = useState(false);

const palabraDelDia = useMemo(() => {
  const candidatas = items.filter(
    (it) => it && it.mapudungun && it.espanol && it.ejemplo && it.mapudungun.length <= 22
  );
  if (candidatas.length === 0) return null;
  const hoy = new Date();
  const semilla = hoy.getFullYear() * 1000 + hoy.getMonth() * 32 + hoy.getDate();
  return candidatas[semilla % candidatas.length];
}, [items]);

  const [mediaRecorderRef, setMediaRecorderRef] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const alternarAprendida = (id) => {
    const yaEstaba = aprendidas.includes(id);
    const nuevas = yaEstaba
      ? aprendidas.filter((itemId) => itemId !== id)
      : [...aprendidas, id];

    setAprendidas(nuevas);
    localStorage.setItem('kimun_tarjetas_aprendidas', JSON.stringify(nuevas));
    localStorage.setItem('kimun_tarjetas_pts', String(nuevas.length));
    notificarCambioPuntos();
  };

  const iniciarGrabacionEdit = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormEdicion((prev) => ({ ...prev, audioPropio: reader.result }));
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setMediaRecorderRef(recorder);
      setGrabandoAudio(true);
    } catch {
      alert('No se pudo acceder al micrófono. Verifica los permisos del navegador.');
    }
  };

  const detenerGrabacionEdit = () => {
    if (mediaRecorderRef && grabandoAudio) {
      mediaRecorderRef.stop();
      setGrabandoAudio(false);
    }
  };

  const categoriasOrdenadas = useMemo(() => {
    const intermedias = CATEGORIAS_DICCIONARIO.filter(
      (cat) => cat !== 'Todas' && cat !== 'Frases Útiles'
    ).sort((a, b) => a.localeCompare(b, 'es'));

    const conExtras = [];
    intermedias.forEach((cat) => {
      conExtras.push(cat);
      if (cat === 'Colores') conExtras.push('Colores en Oraciones');
      if (cat === 'Números') conExtras.push('Números 1-9999');
    });

    const lista = ['Todas', ...conExtras];
    if (CATEGORIAS_DICCIONARIO.includes('Frases Útiles')) {
      lista.push('Frases Útiles');
    }
    return lista;
  }, []);

  const numeralesFiltrados = useMemo(() => {
    if (categoriaActiva !== 'Números 1-9999') return [];
    const q = busqueda.trim().toLowerCase();
    const resultados = [];

    for (let n = 1; n <= 9999; n++) {
      const numStr = String(n);
      const mapu = numeroAMapudungun(n);
      const esp = numeroAEspanol(n);

      if (q && !numStr.includes(q) && !mapu.toLowerCase().includes(q) && !esp.toLowerCase().includes(q)) {
        continue;
      }

      resultados.push({
        id: `num-${n}`,
        categoria: 'NÚMEROS 1-9999',
        numeral: n,
        mapudungun: mapu,
        espanol: esp,
        ejemplo: `${n} · ${mapu}`,
      });

      if (!q && resultados.length >= limiteNumerales) break;
    }
    return resultados;
  }, [categoriaActiva, busqueda, limiteNumerales]);

  const itemsFiltrados = useMemo(() => {
    if (categoriaActiva === 'Números 1-9999') return numeralesFiltrados;

    return items.filter((item) => {
      if (!item || typeof item !== 'object' || !item.mapudungun) return false;
      if (categoriaActiva === 'Números' && item.categoria !== 'Números') {
        return false;
      }

      const palabrasMapu = item.mapudungun.trim().split(/\s+/).length;
      const palabrasEsp = String(item.espanol || '').trim().split(/\s+/).length;
      const esColorCompuesto = /^(kallfürayen|chodrayen|ligkura|kurükura)$/i.test(
        item.mapudungun.trim()
      );
      const esColorPuro = palabrasMapu === 1 && palabrasEsp === 1 && !esColorCompuesto;

      let coincideCategoria = false;

      if (categoriaActiva === 'Todas') {
        coincideCategoria = true;
      } else if (categoriaActiva === 'Colores') {
        coincideCategoria = item.categoria === 'Colores' && esColorPuro;
      } else if (categoriaActiva === 'Colores en Oraciones') {
        coincideCategoria = item.categoria === 'Colores' && !esColorPuro;
      } else {
        coincideCategoria = item.categoria === categoriaActiva;
      }

      const texto = busqueda.toLowerCase();
      const textoGraf = normalizarGrafemario(busqueda);
      const mapuNorm = String(item.mapudungun || '').toLowerCase();
      const mapuGraf = normalizarGrafemario(item.mapudungun);
      const espNorm = String(item.espanol || '').toLowerCase();
      const ejNorm = String(item.ejemplo || '').toLowerCase();

      const coincideTexto =
        mapuNorm.includes(texto) ||
        (textoGraf.length >= 2 && mapuGraf.includes(textoGraf)) ||
        espNorm.includes(texto) ||
        ejNorm.includes(texto);
      return coincideCategoria && coincideTexto;

    });
  }, [items, categoriaActiva, busqueda, numeralesFiltrados]);

  const pronunciar = (item) => {
    if (!item.audioPropio) return;
    const audio = new Audio(item.audioPropio);
    audio.play().catch(() => {});
  };

  const iniciarEdicion = (item) => {
    if (!desbloqueada) {
      if (onPedirAcceso) onPedirAcceso();
      return;
    }
    setEditandoId(item.id);
    setGrabandoAudio(false);
    setFormEdicion({
      mapudungun: item.mapudungun,
      espanol: item.espanol,
      ejemplo: item.ejemplo || '',
      foneticaAudio: item.foneticaAudio || '',
      audioPropio: item.audioPropio || '',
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
              audioPropio: formEdicion.audioPropio || '',
            }
          : item
      )
    );
    setEditandoId(null);
    if (onCambiarItems) onCambiarItems();
  };

  const eliminarItem = (id, palabra) => {
    if (!desbloqueada) {
      if (onPedirAcceso) onPedirAcceso();
      return;
    }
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
         <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              imprimirGuiaVocabulario({
                titulo: categoriaActiva,
                items: itemsFiltrados,
                modo: 'estudio',
              })
            }
            title="Imprimir Guía de Estudio de esta categoría"
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-slate-700 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guía PDF</span>
          </button>

          <button
            type="button"
            onClick={() =>
              imprimirGuiaVocabulario({
                titulo: categoriaActiva,
                items: itemsFiltrados,
                modo: 'prueba',
              })
            }
            title="Generar Hoja de Evaluación con espacios en blanco y pauta docente"
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-600 text-sky-300 hover:text-white border border-slate-700 transition"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prueba PDF</span>
          </button>

          <span className="text-xs text-slate-400">
            {categoriaActiva === 'Números 1-9999' && !busqueda.trim()
              ? `Mostrando 1 al ${limiteNumerales} de 9999`
              : `${itemsFiltrados.length} entradas disponibles`}
          </span>
        </div>

      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar en mapudungun, español o número (ej: agua, 1984, mari)..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {!busqueda.trim() && palabraDelDia && (
        <div className="rounded-xl bg-gradient-to-r from-emerald-950/70 via-slate-950/90 to-amber-950/40 border border-emerald-500/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sun className="w-3.5 h-3.5" />
              <span>Palabra del Día · {palabraDelDia.categoria}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-base sm:text-lg font-extrabold text-white">
                {palabraDelDia.mapudungun}
              </span>
              <span className="text-xs sm:text-sm text-emerald-300 font-semibold">
                — {palabraDelDia.espanol}
              </span>
            </div>
            {palabraDelDia.ejemplo && (
              <p className="text-xs text-slate-400 italic">“{palabraDelDia.ejemplo}”</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => alternarAprendida(palabraDelDia.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                aprendidas.includes(palabraDelDia.id)
                  ? 'bg-emerald-600/25 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 hover:bg-emerald-600 border-slate-700 text-slate-200 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{aprendidas.includes(palabraDelDia.id) ? 'Aprendida (+1)' : 'Aprender (+1)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMostrarFalsosAmigos((prev) => !prev)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 text-xs font-semibold transition"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{mostrarFalsosAmigos ? 'Ocultar notas' : 'Notas de uso'}</span>
            </button>
          </div>
        </div>
      )}

      {mostrarFalsosAmigos && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-slate-950/90 border border-sky-500/30 text-xs">
          {FALSOS_AMIGOS_MAPU.map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
              <div className="font-bold text-amber-300">{item.par}</div>
              <p className="text-slate-300 leading-snug">{item.explicacion}</p>
            </div>
          ))}
        </div>
      )}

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
          {itemsFiltrados.map((item, idx) => {
            const enEdicion = editandoId === item.id;
            const esAprendida = aprendidas.includes(item.id);
            return (
              <div
                key={`${categoriaActiva}-${item.id}-${idx}`}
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
                      value={formEdicion.ejemplo}
                      onChange={(e) =>
                        setFormEdicion({ ...formEdicion, ejemplo: e.target.value })
                      }
                      placeholder="Ejemplo"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300"
                    />

                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        {formEdicion.audioPropio
                          ? 'Audio personalizado guardado'
                          : 'Grabar pronunciación con tu voz:'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {!grabandoAudio ? (
                          <button
                            type="button"
                            onClick={iniciarGrabacionEdit}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                          >
                            <Mic className="w-3.5 h-3.5" />
                            <span>{formEdicion.audioPropio ? 'Regrabar' : 'Grabar'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={detenerGrabacionEdit}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold animate-pulse"
                          >
                            <Square className="w-3.5 h-3.5" />
                            <span>Detener</span>
                          </button>
                        )}

                        {formEdicion.audioPropio && !grabandoAudio && (
                          <>
                            <button
                              type="button"
                              onClick={() => new Audio(formEdicion.audioPropio).play()}
                              title="Escuchar grabación actual"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white transition"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormEdicion((prev) => ({ ...prev, audioPropio: '' }))
                              }
                              title="Borrar audio grabado"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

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
                          <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            {item.numeral && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-sm">
                                {item.numeral}
                              </span>
                            )}
                            <span>{item.mapudungun}</span>
                          </h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => alternarAprendida(item.id)}
                            title={
                              esAprendida
                                ? 'Marcada como aprendida (+1 pt)'
                                : 'Marcar como aprendida'
                            }
                            className={`p-2 rounded-lg border transition ${
                              esAprendida
                                ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                                : 'bg-slate-900 hover:bg-slate-800 border-transparent text-slate-400 hover:text-emerald-300'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={!item.audioPropio}
                            onClick={() => pronunciar(item)}
                            title={
                              item.audioPropio
                                ? 'Escuchar pronunciación grabada'
                                : 'Sin grabación propia'
                            }
                            className={`p-2 rounded-lg transition ${
                              item.audioPropio
                                ? 'bg-slate-900 hover:bg-emerald-600 text-emerald-400 hover:text-white'
                                : 'bg-slate-900/40 text-slate-600 opacity-30 cursor-not-allowed'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>

                          {!item.numeral && (
                            <>
                              <button
                                onClick={() => iniciarEdicion(item)}
                                className="p-2 bg-slate-900 hover:bg-amber-600 text-slate-400 hover:text-white rounded-lg transition"
                                title="Editar palabra o grabar audio"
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
                            </>
                          )}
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

          {categoriaActiva === 'Números 1-9999' && !busqueda.trim() && limiteNumerales < 9999 && (
            <div className="md:col-span-2 pt-2 text-center">
              <button
                type="button"
                onClick={() => setLimiteNumerales((prev) => Math.min(9999, prev + 200))}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
              >
                Mostrar más números (mostrando 1 al {limiteNumerales} de 9999)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
