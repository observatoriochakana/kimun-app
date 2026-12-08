import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Volume2,
  Mic,
  Square,
  Play,
  RotateCcw,
  AudioWaveform,
  Shuffle,
  Search,
  Sparkles,
} from 'lucide-react';
import { DICCIONARIO_ITEMS } from '../utils/diccionarioData';

// Genera una guía fonética aproximada a partir del Alfabeto Mapuche Unificado
function generarFonetica(texto) {
  return texto
    .replace(/ng/gi, 'ŋ')
    .replace(/ü/g, 'ë')
    .replace(/Ü/g, 'Ë')
    .replace(/ḻ/g, 'l·')
    .replace(/ṉ/g, 'n·')
    .replace(/ṯ/g, 't·')
    .replace(/mew/gi, 'meu')
    .replace(/wü/gi, 'uë')
    .replace(/we/gi, 'ue')
    .replace(/wi/gi, 'ui')
    .replace(/wa/gi, 'ua');
}

// Detecta letras características del mapudungun y entrega consejos contextuales
function generarConsejoPronunciacion(texto) {
  const t = texto.toLowerCase();
  const consejos = [];

  if (t.includes('ü')) {
    consejos.push(
      'La "ü" se pronuncia poniendo los labios como para decir "u", pero intentando pronunciar una "e" o "i" cerrada.'
    );
  }
  if (t.includes('ng')) {
    consejos.push(
      'La "ng" suena como la "ng" inglesa en "sing" (nasal velar), incluso al inicio de palabra como en "ngülam".'
    );
  }
  if (t.includes('tr')) {
    consejos.push(
      'La "tr" se articula llevando la punta de la lengua ligeramente hacia atrás del paladar (sonido retroflejo).'
    );
  }
  if (t.includes('r')) {
    consejos.push(
      'La "r" en mapudungun es siempre suave y retrofleja, nunca vibrante fuerte como en español.'
    );
  }
  if (t.includes('ḻ') || t.includes('ṉ') || t.includes('ṯ')) {
    consejos.push(
      'Las consonantes subrayadas (ḻ, ṉ, ṯ) son interdentales: apoya suavemente la punta de la lengua entre los dientes.'
    );
  }
  if (t.includes('w')) {
    consejos.push(
      'La "w" suena como una "u" breve semiconsonántica (ej. "mew" suena "meu").'
    );
  }

  if (consejos.length === 0) {
    return 'Se pronuncia de forma clara y pausada, acentuando suavemente la última sílaba o la penúltima según el ritmo natural.';
  }
  return consejos.slice(0, 2).join(' ');
}

export default function EstudioVoz() {
  const [categoria, setCategoria] = useState('Saludos');
  const [busqueda, setBusqueda] = useState('');
  const [fraseActiva, setFraseActiva] = useState(
    () =>
      DICCIONARIO_ITEMS.find((i) =>
        i.mapudungun.toLowerCase().includes('mari mari')
      ) || DICCIONARIO_ITEMS[0]
  );
  const [grabando, setGrabando] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [errorMic, setErrorMic] = useState('');
  const [nivelesOnda, setNivelesOnda] = useState(Array(24).fill(10));

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const animationRef = useRef(null);
  const audioContextRef = useRef(null);

  const categorias = useMemo(() => {
    const unicas = Array.from(new Set(DICCIONARIO_ITEMS.map((i) => i.categoria)));
    return ['Todas', ...unicas];
  }, []);

  const listaSugerida = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    let filtrados = DICCIONARIO_ITEMS;

    if (categoria !== 'Todas') {
      filtrados = filtrados.filter((i) => i.categoria === categoria);
    }
    if (q) {
      filtrados = filtrados.filter(
        (i) =>
          i.mapudungun.toLowerCase().includes(q) ||
          i.espanol.toLowerCase().includes(q)
      );
    }
    return filtrados.slice(0, 6);
  }, [categoria, busqueda]);

  const seleccionarAleatoria = () => {
    const pool =
      categoria === 'Todas'
        ? DICCIONARIO_ITEMS
        : DICCIONARIO_ITEMS.filter((i) => i.categoria === categoria);
    if (pool.length === 0) return;
    const azar = pool[Math.floor(Math.random() * pool.length)];
    setFraseActiva(azar);
    setAudioUrl(null);
  };

  // Reproducir guía de audio
  const escucharGuia = (textoMapu, lento = false) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // Adaptación suave para síntesis de voz
    const textoParaVoz = textoMapu
      .replace(/ü/g, 'u')
      .replace(/Ü/g, 'U')
      .replace(/ḻ/g, 'l')
      .replace(/ṉ/g, 'n')
      .replace(/ṯ/g, 't');

    const utterance = new SpeechSynthesisUtterance(textoParaVoz);
    utterance.lang = 'es-CL';
    utterance.rate = lento ? 0.62 : 0.92;
    window.speechSynthesis.speak(utterance);
  };

  // Iniciar grabación con visualización de ondas
  const iniciarGrabacion = async () => {
    setErrorMic('');
    setAudioUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const actualizarOndas = () => {
        analyser.getByteFrequencyData(dataArray);
        const barras = Array.from(dataArray.slice(0, 24)).map((val) =>
          Math.max(10, Math.min(100, Math.round((val / 255) * 100)))
        );
        setNivelesOnda(barras);
        animationRef.current = requestAnimationFrame(actualizarOndas);
      };
      actualizarOndas();

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setGrabando(true);
    } catch (err) {
      setErrorMic('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
    }
  };

  const detenerGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.stop();
      setGrabando(false);
      cancelAnimationFrame(animationRef.current);
      setNivelesOnda(Array(24).fill(10));
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    }
  };

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.speechSynthesis.cancel();
    };
  }, []);

  const foneticaActual = generarFonetica(fraseActiva.mapudungun);
  const consejoActual = generarConsejoPronunciacion(fraseActiva.mapudungun);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <AudioWaveform className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Estudio de Voz y Pronunciación</h2>
        </div>
        <span className="text-xs text-slate-400">
          Conectado a {DICCIONARIO_ITEMS.length} frases · Escucha, graba y compara
        </span>
      </div>

      {/* Filtros y buscador sobre las 5.000 entradas */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2 text-sm font-medium focus:outline-none focus:border-emerald-500"
        >
          {categorias.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'Todas' ? 'Todas las categorías' : cat}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar palabra o frase para practicar..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button
          onClick={seleccionarAleatoria}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white rounded-xl text-sm font-medium transition"
          title="Elegir una frase al azar"
        >
          <Shuffle className="w-4 h-4" /> Frase al azar
        </button>
      </div>

      {/* Selector rápido de frases filtradas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {listaSugerida.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setFraseActiva(item);
              setAudioUrl(null);
            }}
            className={`p-3 rounded-xl border text-left transition ${
              fraseActiva.id === item.id
                ? 'bg-emerald-950/60 border-emerald-500 text-white'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <p className="font-semibold text-sm line-clamp-1">{item.mapudungun}</p>
            <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{item.espanol}</p>
          </button>
        ))}
      </div>

      {/* Tarjeta de práctica activa */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
              {fraseActiva.categoria} · #{fraseActiva.id}
            </span>
            <span className="text-xs text-slate-400">{fraseActiva.espanol}</span>
          </div>

          <h3 className="text-2xl font-bold text-white mt-1.5">
            {fraseActiva.mapudungun}
          </h3>

          <p className="text-sm text-slate-400 mt-1">
            Guía fonética:{' '}
            <span className="text-emerald-300 font-mono">{foneticaActual}</span>
          </p>

          {fraseActiva.ejemplo && (
            <p className="text-xs text-slate-300 italic mt-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>“{fraseActiva.ejemplo}”</span>
            </p>
          )}

          <p className="text-xs text-slate-400 mt-3 bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
            💡 <strong className="text-slate-200">Consejo de pronunciación:</strong>{' '}
            {consejoActual}
          </p>
        </div>

        {/* Botones de escucha */}
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={() => escucharGuia(fraseActiva.mapudungun, false)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            <Volume2 className="w-4 h-4" /> Escuchar normal
          </button>
          <button
            onClick={() => escucharGuia(fraseActiva.mapudungun, true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            <Play className="w-4 h-4 text-emerald-400" /> Escuchar lento
          </button>
        </div>
      </div>

      {/* Grabadora con ondas visuales */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-200">Tu Grabación</span>
          {grabando && (
            <span className="flex items-center gap-1.5 text-xs text-rose-400 animate-pulse">
              <span className="w-2 h-2 bg-rose-500 rounded-full"></span> Grabando...
            </span>
          )}
        </div>

        {/* Visualizador de Ondas */}
        <div className="h-16 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center gap-1.5 px-4 overflow-hidden">
          {nivelesOnda.map((altura, i) => (
            <div
              key={i}
              style={{ height: `${altura}%` }}
              className={`w-1.5 rounded-full transition-all duration-75 ${
                grabando ? 'bg-emerald-400' : 'bg-slate-700'
              }`}
            />
          ))}
        </div>

        {errorMic && <p className="text-xs text-rose-400">{errorMic}</p>}

        {/* Controles de grabación y reproducción */}
        <div className="flex flex-wrap items-center gap-3">
          {!grabando ? (
            <button
              onClick={iniciarGrabacion}
              className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              <Mic className="w-4 h-4" /> Grabar mi voz
            </button>
          ) : (
            <button
              onClick={detenerGrabacion}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              <Square className="w-4 h-4 text-rose-400" /> Detener grabación
            </button>
          )}

          {audioUrl && (
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <audio src={audioUrl} controls className="h-9 w-full rounded-lg" />
              <button
                onClick={() => setAudioUrl(null)}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg"
                title="Borrar grabación"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
