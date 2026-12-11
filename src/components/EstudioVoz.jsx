import { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Upload,
  Pencil,
  Trash2,
  Check,
  X,
  Volume2,
  RotateCcw,
} from 'lucide-react';

const STORAGE_GRABACIONES = 'kimun_estudio_voz_grabaciones';

export default function EstudioVoz() {
  const [grabaciones, setGrabaciones] = useState(() => {
    try {
      const guardadas = localStorage.getItem(STORAGE_GRABACIONES);
      if (guardadas) {
        const parsed = JSON.parse(guardadas);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [grabando, setGrabando] = useState(false);
  const [tituloNuevo, setTituloNuevo] = useState('');
  const [notaNueva, setNotaNueva] = useState('');
  const [errorMic, setErrorMic] = useState('');

  // Estados para editar una grabación existente
  const [editandoId, setEditandoId] = useState(null);
  const [formEdit, setFormEdit] = useState({
    titulo: '',
    nota: '',
    audioDataUrl: '',
  });

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GRABACIONES, JSON.stringify(grabaciones));
    } catch {}
  }, [grabaciones]);

  const blobToDataUrl = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

      const iniciarGrabacion = async () => {
    setErrorMic('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const dataUrl = await blobToDataUrl(blob);
        const nueva = {
          id: Date.now(),
          titulo: tituloNuevo.trim() || `Toma #${grabaciones.length + 1}`,
          nota: notaNueva.trim() || 'Grabación directa de micrófono',
          audioDataUrl: dataUrl,
          fecha: new Date().toLocaleDateString('es-CL'),
        };
        setGrabaciones((prev) => [nueva, ...prev]);
        setTituloNuevo('');
        setNotaNueva('');
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setGrabando(true);
    } catch {
      setErrorMic('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
    }
  };

  const detenerGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.stop();
      setGrabando(false);
    }
  };

  const subirArchivoAudio = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await blobToDataUrl(file);
    const nueva = {
      id: Date.now(),
      titulo: tituloNuevo.trim() || file.name.replace(/\.[^/.]+$/, ''),
      nota: notaNueva.trim() || 'Audio cargado desde archivo',
      audioDataUrl: dataUrl,
      fecha: new Date().toLocaleDateString('es-CL'),
    };
    setGrabaciones((prev) => [nueva, ...prev]);
    setTituloNuevo('');
    setNotaNueva('');
    e.target.value = '';
  };

  const iniciarEdicion = (grab) => {
    setEditandoId(grab.id);
    setFormEdit({
      titulo: grab.titulo,
      nota: grab.nota,
      audioDataUrl: grab.audioDataUrl,
    });
  };

  const reemplazarAudioEnEdicion = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await blobToDataUrl(file);
    setFormEdit((prev) => ({ ...prev, audioDataUrl: dataUrl }));
    e.target.value = '';
  };

  const guardarEdicion = (id) => {
    if (!formEdit.titulo.trim()) return;
    setGrabaciones((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              titulo: formEdit.titulo.trim(),
              nota: formEdit.nota.trim(),
              audioDataUrl: formEdit.audioDataUrl,
            }
          : g
      )
    );
    setEditandoId(null);
  };

  const eliminarGrabacion = (id, titulo) => {
    if (!window.confirm(`¿Eliminar la grabación "${titulo}"?`)) return;
    setGrabaciones((prev) => prev.filter((g) => g.id !== id));
  };

    return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Mic className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-lg font-bold text-white">Estudio de Voz y Pronunciación</h2>
            <p className="text-xs text-slate-400">
              Graba, sube, edita o elimina audios representativos en mapuzugun
            </p>
          </div>
        </div>
        <span className="text-xs text-slate-400">
          {grabaciones.length} {grabaciones.length === 1 ? 'grabación' : 'grabaciones'}
        </span>
      </div>

      {/* Formulario de nueva grabación o subida */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={tituloNuevo}
            onChange={(e) => setTituloNuevo(e.target.value)}
            placeholder="Palabra o frase (ej: Mari mari kom pu che)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <input
            type="text"
            value={notaNueva}
            onChange={(e) => setNotaNueva(e.target.value)}
            placeholder="Significado o nota fonética (opcional)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {!grabando ? (
            <button
              type="button"
              onClick={iniciarGrabacion}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition shadow"
            >
              <Mic className="w-4 h-4" /> Grabar con micrófono
            </button>
          ) : (
            <button
              type="button"
              onClick={detenerGrabacion}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold animate-pulse transition"
            >
              <Square className="w-4 h-4" /> Detener y guardar toma
            </button>
          )}

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium cursor-pointer border border-slate-700 transition">
            <Upload className="w-4 h-4 text-sky-400" />
            <span>Subir archivo de audio</span>
            <input
              type="file"
              accept="audio/*"
              onChange={subirArchivoAudio}
              className="hidden"
            />
          </label>
        </div>

        {errorMic && <p className="text-xs text-rose-400">{errorMic}</p>}
      </div>

      {/* Lista de grabaciones con Editar y Eliminar */}
      {grabaciones.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl">
          Aún no hay grabaciones guardadas. Graba con tu micrófono o sube un audio arriba.
        </div>
      ) : (
        <div className="space-y-3">
          {grabaciones.map((grab) => {
            const enEdicion = editandoId === grab.id;
            return (
              <div
                key={grab.id}
                className="bg-slate-950 border border-slate-800 hover:border-emerald-800/60 rounded-xl p-4 space-y-3 transition"
              >
                {enEdicion ? (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-amber-400 uppercase">
                      Editando grabación
                    </div>
                    <input
                      type="text"
                      value={formEdit.titulo}
                      onChange={(e) =>
                        setFormEdit({ ...formEdit, titulo: e.target.value })
                      }
                      placeholder="Título o palabra"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={formEdit.nota}
                      onChange={(e) =>
                        setFormEdit({ ...formEdit, nota: e.target.value })
                      }
                      placeholder="Significado o nota"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 cursor-pointer border border-slate-700">
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reemplazar archivo de audio</span>
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={reemplazarAudioEnEdicion}
                          className="hidden"
                        />
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditandoId(null)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                        >
                          <X className="w-3.5 h-3.5" /> Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => guardarEdicion(grab.id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" /> Guardar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <h3 className="text-base font-bold text-white">{grab.titulo}</h3>
                          <p className="text-xs text-slate-400">
                            {grab.nota} · {grab.fecha}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(grab)}
                          className="p-2 bg-slate-900 hover:bg-amber-600 text-slate-400 hover:text-white rounded-lg transition"
                          title="Editar nombre, nota o reemplazar audio"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarGrabacion(grab.id, grab.titulo)}
                          className="p-2 bg-slate-900 hover:bg-rose-600 text-slate-400 hover:text-white rounded-lg transition"
                          title="Eliminar grabación"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <audio
                      controls
                      src={grab.audioDataUrl}
                      className="w-full h-9 rounded-lg"
                    />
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
