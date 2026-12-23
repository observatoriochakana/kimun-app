import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import {
  pronunciarMapudungun,
  obtenerModoSilencioso,
  establecerModoSilencioso,
} from './utils/foneticaMapudungun';
import VuMeterNivel from './components/VuMeterNivel';
import { notificarCambioPuntos } from './utils/gamificacion';
import ModalFeedback from './components/ModalFeedback';
import ManualUsuario from './components/ManualUsuario';
import {
  HelpCircle,
  MessageSquarePlus,
  Heart,
  Lock,
  Unlock,
  Award,
  VolumeX,
  ArrowRightLeft,
  WifiOff,
  Download,
  Mic,
  BookMarked,
  Brain,
  Layers,
  Languages,
  FlaskConical,
  RotateCw,
  RefreshCw,
  Volume2,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import Traductor from './components/Traductor';
import Diccionario from './components/Diccionario';
import {
  obtenerAgendaRepaso,
  programarTarjeta,
  requiereRepasoHoy,
} from './utils/repasoEspaciado';

import ModalAcceso from './components/ModalAcceso';

const Conjugacion = lazy(() => import('./components/Conjugacion'));
const LaboratorioMorfologico = lazy(() => import('./components/LaboratorioMorfologico'));
const Pentukun = lazy(() => import('./components/Pentukun'));
const LecturasInteractivas = lazy(() => import('./components/LecturasInteractivas'));
const Allkutun = lazy(() => import('./components/Allkutun'));
const PanelProgreso = lazy(() => import('./components/PanelProgreso'));
const VariantesTerritoriales = lazy(() => import('./components/VariantesTerritoriales'));
const Quiz = lazy(() => import('./components/Quiz'));
const InsigniasDiploma = lazy(() => import('./components/InsigniasDiploma'));
const RelacionesGramaticales = lazy(() => import('./components/RelacionesGramaticales'));
const AnalizadorInverso = lazy(() => import('./components/AnalizadorInverso'));
const RutaAprendizaje = lazy(() => import('./components/RutaAprendizaje'));

function TarjetasFlashcards({ items }) {
  const [categoria, setCategoria] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [indice, setIndice] = useState(0);
  const [volteada, setVolteada] = useState(false);
  const [aprendidas, setAprendidas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_tarjetas_aprendidas') || '[]');
    } catch {
      return [];
    }
  });
  const [barajadas, setBarajadas] = useState(null);

  const itemsValidos = useMemo(
    () =>
      (Array.isArray(items) ? items : []).filter(
        (i) => i && typeof i === 'object' && i.mapudungun && i.categoria
      ),
    [items]
  );

  const categorias = useMemo(() => {
    const unicas = Array.from(new Set(itemsValidos.map((i) => i.categoria)));
    const intermedias = unicas
      .filter((c) => c !== 'Todas' && c !== 'Frases Útiles')
      .sort((a, b) => a.localeCompare(b, 'es'));
    const lista = ['Todas', ...intermedias];
    if (unicas.includes('Frases Útiles')) lista.push('Frases Útiles');
    return lista;
  }, [itemsValidos]);

    const [agendaRepaso, setAgendaRepaso] = useState(() => obtenerAgendaRepaso());

  const calificarDominio = (nivel) => {
    if (!tarjetaActual) return;
    const nuevaAgenda = programarTarjeta(tarjetaActual.id, nivel);
    setAgendaRepaso(nuevaAgenda);

    if (!aprendidas.includes(tarjetaActual.id)) {
      const nuevas = [...aprendidas, tarjetaActual.id];
      setAprendidas(nuevas);
      localStorage.setItem('kimun_tarjetas_aprendidas', JSON.stringify(nuevas));
      localStorage.setItem('kimun_tarjetas_pts', String(nuevas.length));
      notificarCambioPuntos();
    }

    setVolteada(false);
    setIndice((prev) => (prev + 1) % listaFiltrada.length);
  };

  const totalParaRepasarHoy = useMemo(
    () => itemsValidos.filter((it) => requiereRepasoHoy(it.id, agendaRepaso)).length,
    [itemsValidos, agendaRepaso]
  );

   const listaFiltrada = useMemo(() => {
    let base = barajadas
      ? barajadas
      : categoria === 'Todas'
      ? itemsValidos
      : itemsValidos.filter((item) => item.categoria === categoria);

    if (filtroEstado === 'repaso') {
      const rep = base.filter((item) => requiereRepasoHoy(item.id, agendaRepaso));
      if (rep.length > 0) base = rep;
    } else if (filtroEstado === 'pendientes') {
      const pend = base.filter((item) => !aprendidas.includes(item.id));
      if (pend.length > 0) base = pend;
    } else if (filtroEstado === 'aprendidas') {
      const apr = base.filter((item) => aprendidas.includes(item.id));
      if (apr.length > 0) base = apr;
    }
    return base;
  }, [categoria, barajadas, itemsValidos, filtroEstado, aprendidas, agendaRepaso]);

  const tarjetaActual = listaFiltrada[indice] || listaFiltrada[0];

  const cambiarCategoria = (nuevaCat) => {
    setCategoria(nuevaCat);
    setBarajadas(null);
    setIndice(0);
    setVolteada(false);
  };

  const mezclarTarjetas = () => {
    const base =
      categoria === 'Todas'
        ? [...itemsValidos]
        : itemsValidos.filter((item) => item.categoria === categoria);
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    setBarajadas(base);
    setIndice(0);
    setVolteada(false);
  };

  const siguienteTarjeta = () => {
    setVolteada(false);
    setIndice((prev) => (prev + 1) % listaFiltrada.length);
  };

  const anteriorTarjeta = () => {
    setVolteada(false);
    setIndice((prev) => (prev - 1 + listaFiltrada.length) % listaFiltrada.length);
  };

  const marcarAprendida = () => {
    if (!tarjetaActual) return;
    const yaEstaba = aprendidas.includes(tarjetaActual.id);
    const nuevas = yaEstaba
      ? aprendidas.filter((id) => id !== tarjetaActual.id)
      : [...aprendidas, tarjetaActual.id];

    setAprendidas(nuevas);
    localStorage.setItem('kimun_tarjetas_aprendidas', JSON.stringify(nuevas));
    localStorage.setItem('kimun_tarjetas_pts', String(nuevas.length));
    notificarCambioPuntos();
  };

  useEffect(() => {
    const manejarTeclas = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setVolteada(false);
        setIndice((prev) => (prev + 1) % listaFiltrada.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setVolteada(false);
        setIndice((prev) => (prev - 1 + listaFiltrada.length) % listaFiltrada.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setVolteada((v) => !v);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        marcarAprendida();
      }
    };

    window.addEventListener('keydown', manejarTeclas);
    return () => window.removeEventListener('keydown', manejarTeclas);
  }, [listaFiltrada.length, tarjetaActual, aprendidas]);

  const escucharPronunciacion = (e, item) => {
    e.stopPropagation();
    if (!item || !item.audioPropio) return;
    const audio = new Audio(item.audioPropio);
    audio.play().catch(() => {});
  };

  if (!tarjetaActual) return null;
  const esAprendida = aprendidas.includes(tarjetaActual.id);

    return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoria}
            onChange={(e) => cambiarCategoria(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2 text-sm font-medium focus:outline-none focus:border-emerald-500"
          >
            {categorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'Todas'
                  ? `Todas las categorías (${itemsValidos.length})`
                  : cat}
              </option>
            ))}
          </select>
       <select
         value={filtroEstado}
         onChange={(e) => {
           setFiltroEstado(e.target.value);
           setIndice(0);
           setVolteada(false);
         }}
         className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:border-emerald-500"
       >
         <option value="todas">Estado: Todas</option>
         <option value="pendientes">Solo pendientes</option>
         <option value="aprendidas" disabled={aprendidas.length === 0}>
           Solo aprendidas ({aprendidas.length})
         </option>
        <option value="repaso" disabled={totalParaRepasarHoy === 0}>
           Para repasar hoy ({totalParaRepasarHoy})
         </option>

       </select>

          <button
            onClick={mezclarTarjetas}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white rounded-xl text-sm font-medium transition"
          >
            <Shuffle className="w-4 h-4" /> Aleatorio
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="bg-slate-800/90 px-3 py-1.5 rounded-lg border border-slate-700">
            Tarjeta <strong className="text-white">{indice + 1}</strong> de{' '}
            <strong className="text-white">{listaFiltrada.length}</strong>
          </span>
          <span className="bg-emerald-950/60 text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-800/50">
            Aprendidas: <strong>{aprendidas.length}</strong>
          </span>
        </div>
      </div>

      <div
        onClick={() => setVolteada((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setVolteada((v) => !v)}
        className="min-h-[145px] rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-emerald-500/60 px-5 py-3.5 flex flex-col justify-between cursor-pointer transition select-none"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            {tarjetaActual.categoria} · #{tarjetaActual.id}
          </span>

          <div className="flex items-center gap-2">
            {tarjetaActual.audioPropio && (
              <span
                title="Pronunciación grabada con voz real"
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30"
              >
                <Mic className="w-3 h-3" /> Voz real
              </span>
            )}
            <button
              type="button"
              disabled={!tarjetaActual.audioPropio}
              onClick={(e) => escucharPronunciacion(e, tarjetaActual)}
              title={
                tarjetaActual.audioPropio
                  ? 'Escuchar grabación propia'
                  : 'Sin grabación propia'
              }
              className={`p-2 rounded-xl border transition ${
                tarjetaActual.audioPropio
                  ? 'bg-slate-800 hover:bg-emerald-600 border-slate-700 text-slate-200 hover:text-white'
                  : 'bg-slate-900/40 border-slate-800/50 text-slate-600 opacity-30 cursor-not-allowed'
              }`}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-center my-1.5 space-y-1">
          {!volteada ? (
            <>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">
                MAPUDUNGUN (ALFABETO UNIFICADO)
              </p>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
                {tarjetaActual.mapudungun}
              </h3>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-emerald-400">
                {tarjetaActual.mapudungun}
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-300">
                {tarjetaActual.espanol || '(Sin traducción registrada)'}
              </h3>
              {tarjetaActual.ejemplo && (
                <p className="text-xs sm:text-sm text-slate-300 italic pt-0.5 max-w-lg mx-auto">
                  “{tarjetaActual.ejemplo}”
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {volteada && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => calificarDominio('dificil')}
            className="py-2 px-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 text-xs font-bold transition"
          >
            Difícil · Repasar hoy
          </button>
          <button
            type="button"
            onClick={() => calificarDominio('bien')}
            className="py-2 px-2.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/35 border border-amber-500/40 text-amber-300 text-xs font-bold transition"
          >
            Bien · En 3 días
          </button>
          <button
            type="button"
            onClick={() => calificarDominio('facil')}
            className="py-2 px-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition"
          >
            Fácil · En 7 días
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => {
            setVolteada(false);
            setIndice((prev) => (prev - 1 + listaFiltrada.length) % listaFiltrada.length);
          }}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Anterior <span className="hidden sm:inline text-slate-400">(←)</span></span>
        </button>

        <button
          type="button"
          onClick={() => setVolteada((v) => !v)}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-sky-700 text-sky-300 hover:text-white border border-slate-700 text-xs font-semibold transition"
        >
          <RotateCw className="w-4 h-4 shrink-0" />
          <span>
            {volteada ? 'Ver Mapudungun' : 'Ver traducción'}{' '}
            <span className="hidden sm:inline text-sky-400/80">(Espacio)</span>
          </span>
        </button>

        <button
          type="button"
          onClick={marcarAprendida}
          className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition ${
            aprendidas.includes(tarjetaActual.id)
              ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {aprendidas.includes(tarjetaActual.id) ? 'Aprendida (+1)' : 'Marcar aprendida'}{' '}
            <span className="hidden sm:inline opacity-75">(Enter)</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setVolteada(false);
            setIndice((prev) => (prev + 1) % listaFiltrada.length);
          }}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          <span>Siguiente <span className="hidden sm:inline text-emerald-200">(→)</span></span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

    </section>
  );
}

export default function App() {
  const [escalaTexto, setEscalaTexto] = useState(
  () => Number(localStorage.getItem('kimun_escala_texto')) || 100
);


useEffect(() => {
  document.documentElement.style.setProperty('--escala-texto', `${escalaTexto}%`);
  localStorage.setItem('kimun_escala_texto', String(escalaTexto));
}, [escalaTexto]);

  const [pestana, setPestana] = useState('diccionario');
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pestana]);

    const [esMovil, setEsMovil] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const manejarTamano = () => {
      const movil = window.innerWidth < 768;
      setEsMovil(movil);
    if (movil && ['conjugacion', 'laboratorio', 'oraciones', 'kimunplus'].includes(pestana)) {
      setPestana('diccionario');
}
    };
    window.addEventListener('resize', manejarTamano);
    return () => window.removeEventListener('resize', manejarTamano);
  }, [pestana]);

  const [manualAbierto, setManualAbierto] = useState(false);
  const [glosarioPersonal, setGlosarioPersonal] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [actualizando, setActualizando] = useState(false);
  const [avisoActualizado, setAvisoActualizado] = useState('');
  const [eventoInstalar, setEventoInstalar] = useState(null);
  const [sinConexion, setSinConexion] = useState(!navigator.onLine);
  const [silenciado, setSilenciado] = useState(() => obtenerModoSilencioso());

  const [desbloqueada, setDesbloqueada] = useState(() => {
  const enStorage = localStorage.getItem('kimun_app_desbloqueada') === '1';
  const enCookie = document.cookie.includes('kimun_app_desbloqueada=1');
  if (enCookie && !enStorage) {
    localStorage.setItem('kimun_app_desbloqueada', '1');
  }
  return enStorage || enCookie;
});

  const [modalAccesoAbierto, setModalAccesoAbierto] = useState(false);
    const [modalFeedbackAbierto, setModalFeedbackAbierto] = useState(false);

  const seleccionarPestana = (nuevaPestana) => {
    if (!desbloqueada && nuevaPestana !== 'diccionario') {
      setModalAccesoAbierto(true);
      return;
    }
    setPestana(nuevaPestana);
  };

  const alternarSilencio = () => {
    const nuevoEstado = !silenciado;
    setSilenciado(nuevoEstado);
    establecerModoSilencioso(nuevoEstado);
  };

  useEffect(() => {
    const irOffline = () => setSinConexion(true);
    const irOnline = () => setSinConexion(false);

    window.addEventListener('offline', irOffline);
    window.addEventListener('online', irOnline);

    return () => {
      window.removeEventListener('offline', irOffline);
      window.removeEventListener('online', irOnline);
    };
  }, []);

  useEffect(() => {
    const manejarBeforeInstall = (e) => {
      e.preventDefault();
      setEventoInstalar(e);
    };
    window.addEventListener('beforeinstallprompt', manejarBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', manejarBeforeInstall);
  }, []);

  const instalarApp = async () => {
    if (!eventoInstalar) return;
    eventoInstalar.prompt();
    const { outcome } = await eventoInstalar.userChoice;
    if (outcome === 'accepted') {
      setEventoInstalar(null);
    }
  };

  const [itemsActivos, setItemsActivos] = useState(() => {
    try {
      const guardados = localStorage.getItem('kimun_diccionario_v2');
      if (guardados) {
        const parsed = JSON.parse(guardados);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    let activo = true;
    Promise.all([
      import('./utils/diccionarioData'),
      import('./utils/guiaPaillafiluData'),
    ]).then(([{ DICCIONARIO_ITEMS }, { GUIA_PAILLAFILU_ITEMS }]) => {
      if (!activo) return;
      const existentes = new Set(
        DICCIONARIO_ITEMS.map((it) => String(it.mapudungun || '').toLowerCase().trim())
      );
      const nuevosGuia = GUIA_PAILLAFILU_ITEMS.filter(
        (it) => !existentes.has(String(it.mapudungun || '').toLowerCase().trim())
      );
      const combinado = [...DICCIONARIO_ITEMS, ...nuevosGuia];

      try {
        const guardados = localStorage.getItem('kimun_diccionario_v2');
        if (guardados) {
          const parsed = JSON.parse(guardados);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const setGuardados = new Set(
              parsed.map((it) => String(it.mapudungun || '').toLowerCase().trim())
            );
            const faltantes = nuevosGuia.filter(
              (it) => !setGuardados.has(String(it.mapudungun || '').toLowerCase().trim())
            );
            setItemsActivos(faltantes.length > 0 ? [...parsed, ...faltantes] : parsed);
            return;
          }
        }
      } catch {}
      setItemsActivos(combinado);
    });
    return () => {
      activo = false;
    };
  }, [refreshKey]);

  const manejarActualizarApp = () => {
    setActualizando(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setRefreshKey((prev) => prev + 1);
    setAvisoActualizado('App y audios sincronizados');
    setTimeout(() => setActualizando(false), 600);
    setTimeout(() => setAvisoActualizado(''), 2800);
  };

  return (
    
    <div
      className="min-h-[100dvh] text-slate-100 px-3 py-4 sm:p-6 md:p-8 font-sans bg-cover bg-center bg-fixed relative"
      style={{ backgroundImage: "url('/fondo-mapuche.png')" }}
    >
      <div className="fixed inset-0 bg-slate-950/55 pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-6">

        <header className="bg-slate-900/85 backdrop-blur-xl border border-emerald-500/25 rounded-2xl p-3.5 sm:p-4 shadow-[0_10px_30px_rgba(0,0,0,0.6)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/logo-192.png"
                alt="Logo Kimün App"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl shadow-lg shadow-emerald-950/50 object-cover shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Kimün App
                </h1>
                <p className="text-[11px] text-slate-400">
                  Alfabeto Mapuche Unificado · {itemsActivos.length} entradas
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
              {sinConexion && (
                <span
                  title="Usando caché local sin acceso a internet"
                  className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse"
                >
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Offline</span>
                </span>
              )}

              {avisoActualizado && (
                <span className="text-[11px] font-medium px-2 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40">
                  {avisoActualizado}
                </span>
              )}

              <a
                href="https://link.mercadopago.cl/edicioneschakana2026"
                target="_blank"
                rel="noopener noreferrer"
                title="Realizar una donación voluntaria (Trafkin)"
                aria-label="Donar voluntariamente"
                className="p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 hover:text-rose-200 transition active:scale-95"
              >
                <Heart className="w-4 h-4 fill-rose-500/40" />
              </a>

<div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-xl p-0.5 shrink-0">
  <button
    type="button"
    onClick={() => setEscalaTexto((s) => Math.max(85, s - 5))}
    title="Reducir tamaño de letra"
    className="px-1.5 sm:px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition"
  >
    A-
  </button>
  <button
    type="button"
    onClick={() => setEscalaTexto((s) => Math.min(120, s + 5))}
    title="Aumentar tamaño de letra"
    className="px-1.5 sm:px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition"
  >
    A+
  </button>
</div>

              <button
                type="button"
                onClick={() => setManualAbierto(true)}
                title="Abrir Manual de Usuario"
                aria-label="Manual de Usuario"
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/35 border border-sky-500/40 text-sky-300 hover:text-white text-xs font-bold transition active:scale-95"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>Manual</span>
              </button>

              <button
                type="button"
                onClick={() => setModalAccesoAbierto(true)}
                title={desbloqueada ? 'App desbloqueada' : 'Ingresar clave o donar para liberar'}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-bold transition active:scale-95 ${
                  desbloqueada
                    ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30'
                    : 'bg-amber-600 hover:bg-amber-500 border-amber-400/50 text-white shadow-lg shadow-amber-950/40'
                }`}
              >
                {desbloqueada ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{desbloqueada ? 'Liberada' : 'Ingresar'}</span>
              </button>

              <button
                type="button"
                onClick={alternarSilencio}
                title={silenciado ? 'Activar sonido de la app' : 'Silenciar app (modo silencioso)'}
                aria-label={silenciado ? 'Activar sonido' : 'Silenciar app'}
                className={`p-2 rounded-xl border transition active:scale-95 ${
                  silenciado
                    ? 'bg-rose-600/25 border-rose-500/60 text-rose-300 hover:bg-rose-600/35'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                }`}
              >
                {silenciado ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {eventoInstalar && (
                <button
                  type="button"
                  onClick={instalarApp}
                  title="Instalar Kimün App en este dispositivo"
                  aria-label="Instalar Kimün App"
                  className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 transition active:scale-95"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={manejarActualizarApp}
                title="Actualizar y sincronizar toda la app"
                aria-label="Actualizar app"
                className="p-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-950/40 transition active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${actualizando ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
          <nav className="grid grid-cols-4 md:grid-cols-8 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setPestana('diccionario')}
              className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 px-1 py-1.5 md:px-2 md:py-2 rounded-lg text-[10px] md:text-xs font-medium transition ${
                pestana === 'diccionario'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookMarked className="w-4 h-4 shrink-0" />
              <span>Diccionario</span>
            </button>

            <button
              onClick={() => seleccionarPestana('flashcards')}
              className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 px-1 py-1.5 md:px-2 md:py-2 rounded-lg text-[10px] md:text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'flashcards'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Tarjetas</span>
            </button>

            <button
              onClick={() => seleccionarPestana('traductor')}
              className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 px-1 py-1.5 md:px-2 md:py-2 rounded-lg text-[10px] md:text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'traductor'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Languages className="w-4 h-4 shrink-0" />
              <span>Traductor</span>
            </button>

            <button
              onClick={() => seleccionarPestana('quiz')}
              className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 px-1 py-1.5 md:px-2 md:py-2 rounded-lg text-[10px] md:text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'quiz'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Brain className="w-4 h-4 shrink-0" />
              <span>Quiz</span>
            </button>

            <button
              onClick={() => seleccionarPestana('conjugacion')}
              className={`hidden md:flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'conjugacion'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Languages className="w-4 h-4 shrink-0" />
              <span className="truncate">Conjugación</span>
            </button>

            <button
              onClick={() => seleccionarPestana('laboratorio')}
              className={`hidden md:flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'laboratorio'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FlaskConical className="w-4 h-4 shrink-0" />
              <span className="truncate">Laboratorio</span>
            </button>

            <button
              onClick={() => seleccionarPestana('oraciones')}
              className={`hidden md:flex items-center justify-center gap-1 md:gap-1.5 px-1 py-1.5 md:px-2 md:py-2 rounded-lg text-[10px] md:text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'oraciones'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4 shrink-0" />
              <span>Oraciones</span>
            </button>

            <button
              onClick={() => seleccionarPestana('kimunplus')}
              className={`hidden md:flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition ${
                !desbloqueada ? 'opacity-60' : ''
              } ${
                pestana === 'kimunplus'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4 shrink-0" />
              <span className="truncate">Kimün+</span>
            </button>
          </nav>
        </header>

     <VuMeterNivel />

        {pestana === 'diccionario' && (
          <Diccionario
            onCambiarItems={() => setRefreshKey((k) => k + 1)}
            desbloqueada={desbloqueada}
            onPedirAcceso={() => setModalAccesoAbierto(true)}
          />
        )}

        {pestana === 'flashcards' && <TarjetasFlashcards items={itemsActivos} />}
        
        {pestana === 'flashcards' && (
          <div className="space-y-6">
            <TarjetasFlashcards items={itemsActivos} />
            <Suspense fallback={null}>
              <RutaAprendizaje />
            </Suspense>
          </div>
        )}

        {pestana === 'traductor' && <Traductor items={itemsActivos} />}

        {pestana === 'quiz' && (
          <Suspense
            fallback={
              <div className="p-8 text-center text-xs text-slate-400">
                Cargando Quiz...
              </div>
            }
          >
            <Quiz key={`quiz-${refreshKey}`} />
          </Suspense>
        )}

        {!esMovil && (
          <Suspense
            fallback={
              <div className="p-8 text-center text-xs text-slate-400">
                Cargando módulo...
              </div>
            }
          >
            {pestana === 'conjugacion' && <Conjugacion key={`conj-${refreshKey}`} />}
            {pestana === 'oraciones' && <RelacionesGramaticales />}
            {pestana === 'laboratorio' && (
              
              <div className="space-y-6">
                <LaboratorioMorfologico
                  onGuardarPalabra={(nueva) =>
                    setGlosarioPersonal((prev) => [nueva, ...prev])
                  }
                />
                             <AnalizadorInverso />
                {glosarioPersonal.length > 0 && (
                  <section className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 backdrop-blur-md space-y-3">
                    <h3 className="text-sm font-bold text-emerald-400">
                      Mi Glosario del Laboratorio ({glosarioPersonal.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {glosarioPersonal.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-950/80 border border-slate-800"
                        >
                          <div className="font-bold text-emerald-300 text-sm">
                            {item.palabra}
                          </div>
                          <div className="text-xs text-slate-400">
                            {item.significado}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

         {pestana === 'kimunplus' && (
           <div className="space-y-6">
             <PanelProgreso
               glosarioPersonal={glosarioPersonal}
               onRestaurarGlosario={setGlosarioPersonal}
             />
             <InsigniasDiploma />
             <VariantesTerritoriales />
             <Pentukun />
             <LecturasInteractivas />
             <Allkutun />
           </div>
         )}

          </Suspense>
        )}

        <footer className="pt-6 pb-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>Kimün App · Ediciones Chakana</span>
          <button
            type="button"
            onClick={() => setModalFeedbackAbierto(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 hover:text-sky-300 font-medium transition"
          >
            <MessageSquarePlus className="w-4 h-4 text-sky-400" />
            <span>Reportar un problema o dar sugestión</span>
          </button>
        </footer>
      </div>

 <ManualUsuario
   abierto={manualAbierto}
   alCerrar={() => setManualAbierto(false)}
 />

      <ModalFeedback
        abierto={modalFeedbackAbierto}
        alCerrar={() => setModalFeedbackAbierto(false)}
      />

      <ModalAcceso
        abierto={modalAccesoAbierto}
        alCerrar={() => setModalAccesoAbierto(false)}
        desbloqueada={desbloqueada}
        alDesbloquear={() => setDesbloqueada(true)}
      />
    </div>
  );
}
