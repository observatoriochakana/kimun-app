import { useState } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  HeartHandshake,
  Mail,
  ExternalLink,
  X,
  CheckCircle2,
  Send,
  Eye,
  EyeOff,
  Globe,
  CreditCard,
} from 'lucide-react';

const CLAVE_MAESTRA = 'tierra12345';
const LINK_PAGO_NACIONAL = 'https://mpago.la/2iVUkB9';
const LINK_PAGO_EXTRANJERO = 'https://mpago.la/2iVUkB9';
const CORREO_DESTINO = 'edicioneschakana@gmail.com';

export default function ModalAcceso({ abierto, alCerrar, desbloqueada, alDesbloquear }) {
  const [vista, setVista] = useState('opciones'); // 'opciones' | 'donacion'
  const [viaAporte, setViaAporte] = useState('Chile (Mercado Pago)');
  const [claveInput, setClaveInput] = useState('');
  const [mostrarClave, setMostrarClave] = useState(true);
  const [errorClave, setErrorClave] = useState('');
  const [correoUsuario, setCorreoUsuario] = useState('');
  const [correoEnviado, setCorreoEnviado] = useState(false);

  if (!abierto) return null;

  const verificarClave = (e) => {
    e.preventDefault();
    if (claveInput.trim().toLowerCase() === CLAVE_MAESTRA) {
localStorage.setItem('kimun_app_desbloqueada', '1');
document.cookie = 'kimun_app_desbloqueada=1; path=/; max-age=31536000; SameSite=Lax';
      setErrorClave('');
      setClaveInput('');
      alDesbloquear();
      alCerrar();
    } else {
      setErrorClave('Clave incorrecta. Verifica e intenta nuevamente.');
    }
  };

  const iniciarPago = (tipo) => {
    const esExtranjero = tipo === 'extranjero';
    const url = esExtranjero ? LINK_PAGO_EXTRANJERO : LINK_PAGO_NACIONAL;
    setViaAporte(esExtranjero ? 'Internacional (Tarjeta Extranjera)' : 'Chile (Mercado Pago)');
    window.open(url, '_blank', 'noopener,noreferrer');
    setVista('donacion');
    setCorreoEnviado(false);
  };

  const enviarSolicitudCorreo = (e) => {
    e.preventDefault();
    if (!correoUsuario.trim()) return;

    const asunto = encodeURIComponent(`Solicitud de clave de acceso - Kimün App (${viaAporte})`);
    const cuerpo = encodeURIComponent(
      `Mari mari, solicito clave de acceso a Kimun app, chaltumai. Trafkin (donación) lista.\n\nVía de aporte: ${viaAporte}\nCorreo de contacto del usuario: ${correoUsuario.trim()}`
    );

    window.location.href = `mailto:${CORREO_DESTINO}?subject=${asunto}&body=${cuerpo}`;
    setCorreoEnviado(true);
  };

    return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 relative">
        <button
          type="button"
          onClick={() => {
            setVista('opciones');
            alCerrar();
          }}
          aria-label="Cerrar ventana"
          className="absolute right-4 top-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ENCABEZADO */}
        <div className="flex items-center gap-3 pr-8">
          <div
            className={`p-2.5 rounded-xl ${
              desbloqueada
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            {desbloqueada ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {desbloqueada ? 'Acceso Completo Activo' : 'Acceso a Kimün App'}
            </h3>
            <p className="text-xs text-slate-400">
              {desbloqueada
                ? 'Todas las herramientas y funciones están liberadas'
                : 'Desbloquea todos los módulos, audios y ejercicios'}
            </p>
          </div>
        </div>

        {vista === 'opciones' ? (
          <div className="space-y-4">
            {/* OPCIÓN 1: INGRESAR CLAVE */}
            <form
              onSubmit={verificarClave}
              className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3"
            >
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" /> 1. Ingresar clave de acceso
              </label>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={mostrarClave ? 'text' : 'password'}
                    value={claveInput}
                    onChange={(e) => {
                      setClaveInput(e.target.value);
                      setErrorClave('');
                    }}
                    placeholder="Escribe tu clave aquí..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-3.5 pr-9 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarClave((prev) => !prev)}
                    title={mostrarClave ? 'Ocultar clave' : 'Mostrar clave'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  >
                    {mostrarClave ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shrink-0"
                >
                  Liberar
                </button>
              </div>

              {errorClave && <p className="text-xs text-rose-400 font-medium">{errorClave}</p>}

              <button
                type="button"
                onClick={() => {
                  setVista('donacion');
                  setCorreoEnviado(false);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-sky-600/25 hover:bg-sky-600/35 border border-sky-500/50 text-sky-300 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>¿Ya realizaste tu aporte? Solicitar clave aquí</span>
              </button>
            </form>

            {/* OPCIÓN 2: DONAR NACIONAL O EXTRANJERO */}
            <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" /> 2. Donar y liberar app (Trafkin)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Realiza tu aporte voluntario desde Chile o el extranjero y solicita tu clave de
                acceso completo:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => iniciarPago('nacional')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow transition"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Chile (Mercado Pago)</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => iniciarPago('extranjero')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow transition"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>Extranjero (Tarjeta)</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>
              </div>
            </div>
          </div>
) : (
  
          /* VENTANA DE SOLICITUD POR CORREO TRAS DONAR */
          <form
            onSubmit={enviarSolicitudCorreo}
            className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Mail className="w-4 h-4" /> Solicitar clave tras Trafkin
              </span>
              <button
                type="button"
                onClick={() => setVista('opciones')}
                className="text-[11px] text-slate-400 hover:text-white underline"
              >
                ← Volver
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Escribe tu correo electrónico para enviar la solicitud a{' '}
              <strong className="text-emerald-300">{CORREO_DESTINO}</strong>:
            </p>

            <input
              type="email"
              required
              value={correoUsuario}
              onChange={(e) => setCorreoUsuario(e.target.value)}
              placeholder="tu-correo@ejemplo.com"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 italic">
              “Mari mari, solicito clave de acceso a Kimun app, chaltumai. Trafkin (donación) lista.”
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar correo de solicitud</span>
            </button>

            <a
              href={LINK_PAGO_NACIONAL}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-[11px] text-slate-400 hover:text-amber-300 underline pt-1"
            >
              Volver a abrir enlace de pago
            </a>

            {correoEnviado && (
              <p className="text-xs text-emerald-400 flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Se abrió tu cliente de correo para enviar el mensaje.</span>
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
