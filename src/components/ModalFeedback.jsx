import { useState } from 'react';
import { MessageSquarePlus, X, Send, CheckCircle2 } from 'lucide-react';

const CORREO_DESTINO = 'edicioneschalkana@gmail.com';
const PREFIJO_MENSAJE = 'Problema o sugestión: ';

export default function ModalFeedback({ abierto, alCerrar }) {
  const [mensaje, setMensaje] = useState(PREFIJO_MENSAJE);
  const [correoContacto, setCorreoContacto] = useState('');
  const [enviado, setEnviado] = useState(false);

  if (!abierto) return null;

  const manejarCambioTexto = (e) => {
    const valor = e.target.value;
    // Mantiene el prefijo obligatorio al inicio
    if (!valor.startsWith(PREFIJO_MENSAJE)) {
      setMensaje(PREFIJO_MENSAJE + valor.replace(/^Problema o sugestión:\s*/i, ''));
    } else {
      setMensaje(valor);
    }
  };

  const enviarReporte = (e) => {
    e.preventDefault();
    const contenidoReal = mensaje.slice(PREFIJO_MENSAJE.length).trim();
    if (!contenidoReal) return;

    const asunto = encodeURIComponent('Reporte o Sugestión - Kimün App');
    const cuerpoTexto = correoContacto.trim()
      ? `${mensaje.trim()}\n\nCorreo de contacto: ${correoContacto.trim()}`
      : mensaje.trim();

    window.location.href = `mailto:${CORREO_DESTINO}?subject=${asunto}&body=${encodeURIComponent(cuerpoTexto)}`;
    setEnviado(true);
  };

  const cerrarModal = () => {
    setEnviado(false);
    setMensaje(PREFIJO_MENSAJE);
    setCorreoContacto('');
    alCerrar();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 relative">
        <button
          type="button"
          onClick={cerrarModal}
          aria-label="Cerrar ventana"
          className="absolute right-4 top-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400">
            <MessageSquarePlus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Reportar problema o sugestión</h3>
            <p className="text-xs text-slate-400">
              Tu comentario ayuda a mejorar Kimün App ({CORREO_DESTINO})
            </p>
          </div>
        </div>

        <form onSubmit={enviarReporte} className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">
              Describe el problema o tu idea
            </label>
            <textarea
              rows={4}
              required
              value={mensaje}
              onChange={manejarCambioTexto}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400">
              Tu correo (opcional, por si deseas respuesta)
            </label>
            <input
              type="email"
              value={correoContacto}
              onChange={(e) => setCorreoContacto(e.target.value)}
              placeholder="tu-correo@ejemplo.com"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <button
            type="submit"
            disabled={!mensaje.slice(PREFIJO_MENSAJE.length).trim()}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-bold transition"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar correo</span>
          </button>

          {enviado && (
            <p className="text-xs text-emerald-400 flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Se abrió tu aplicación de correo para enviar el mensaje.</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
