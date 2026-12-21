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
  Landmark,
  Copy,
  Check,
} from 'lucide-react';

import {
  generarCodigoSincronizacion,
  aplicarCodigoSincronizacion,
} from '../utils/sincronizacionCodigo';

const CLAVE_MAESTRA = 'tierra12345';
const LINK_PAGO_NACIONAL = 'https://mpago.la/2iVUkB9';
const LINK_PAGO_EXTRANJERO = 'https://mpago.la/2iVUkB9';
const CORREO_DESTINO = 'edicioneschakana@gmail.com';

const DATOS_TRANSFERENCIA = {
  titular: 'Observatorio Chakana SPA',
  rut: '77.517.549-3',
  banco: 'Mercado Pago',
  tipoCuenta: 'Cuenta Vista / Cuenta Corriente',
  numeroCuenta: '1005208303',
  correo: 'edicioneschakana@gmail.com',
};

export default function ModalAcceso({ abierto, alCerrar, desbloqueada, alDesbloquear }) {
  const [vista, setVista] = useState('opciones');
  const [viaAporte, setViaAporte] = useState('Chile (Webpay / Banco)');
  const [mostrarTransferencia, setMostrarTransferencia] = useState(false);
  const [datosCopiados, setDatosCopiados] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [mostrarClave, setMostrarClave] = useState(true);
  const [errorClave, setErrorClave] = useState('');
  const [correoUsuario, setCorreoUsuario] = useState('');
  const [correoEnviado, setCorreoEnviado] = useState(false);
  const [mostrarSync, setMostrarSync] = useState(false);
  const [codigoSyncInput, setCodigoSyncInput] = useState('');
  const [codigoCopiado, setCodigoCopiado] = useState(false);
  const [mensajeSync, setMensajeSync] = useState('');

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
    setViaAporte(esExtranjero ? 'Internacional (Tarjeta Extranjera)' : 'Chile (Webpay / Banco)');
    window.open(url, '_blank', 'noopener,noreferrer');
    setVista('donacion');
    setCorreoEnviado(false);
  };

  const copiarDatosBancarios = () => {
    const texto = `Titular: ${DATOS_TRANSFERENCIA.titular}\nRUT: ${DATOS_TRANSFERENCIA.rut}\nBanco: ${DATOS_TRANSFERENCIA.banco}\nTipo: ${DATOS_TRANSFERENCIA.tipoCuenta}\nN° Cuenta: ${DATOS_TRANSFERENCIA.numeroCuenta}\nCorreo: ${DATOS_TRANSFERENCIA.correo}`;
    navigator.clipboard.writeText(texto);
    setDatosCopiados(true);
    setTimeout(() => setDatosCopiados(false), 2500);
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
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 relative">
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
            {/* OPCIÓN 1: INGRESAR CLAVE + BOTÓN DE SOLICITUD */}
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
            {/* OPCIÓN 2: ADQUIRIR / LIBERAR APP */}
            <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/40 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 shrink-0" /> 2. Liberar Acceso Completo
                </div>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold">
                  $10.000 CLP
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-snug">
                <strong>Pago único de por vida</strong> (sin mensualidades). Tu clave sirve para{' '}
                <strong className="text-white">todos tus dispositivos personales</strong> (teléfono,
                tablet y PC).
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-white">No necesitas cuenta en Mercado Pago.</strong> Paga
                como invitado con CuentaRUT, Débito, Crédito o desde la app de tu banco:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => iniciarPago('nacional')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow transition"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Chile (Webpay / Banco)</span>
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

              <button
                type="button"
                onClick={() => setMostrarTransferencia((prev) => !prev)}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-semibold transition flex items-center justify-center gap-1.5"
              >
                <Landmark className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {mostrarTransferencia
                    ? 'Ocultar datos de transferencia bancaria'
                    : 'Ver datos para Transferencia Bancaria (App Banco)'}
                </span>
              </button>

              {mostrarTransferencia && (
                <div className="p-3 rounded-xl bg-slate-900/95 border border-emerald-500/30 space-y-2 text-xs">
                  <div className="space-y-1 text-slate-300 font-mono text-[11px]">
                    <div><strong className="text-slate-400">Titular:</strong> {DATOS_TRANSFERENCIA.titular}</div>
                    <div><strong className="text-slate-400">RUT:</strong> {DATOS_TRANSFERENCIA.rut}</div>
                    <div><strong className="text-slate-400">Banco:</strong> {DATOS_TRANSFERENCIA.banco}</div>
                    <div><strong className="text-slate-400">Cuenta:</strong> {DATOS_TRANSFERENCIA.tipoCuenta}</div>
                    <div><strong className="text-slate-400">N° Cuenta:</strong> {DATOS_TRANSFERENCIA.numeroCuenta}</div>
                    <div><strong className="text-slate-400">Correo:</strong> {DATOS_TRANSFERENCIA.correo}</div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={copiarDatosBancarios}
                      className="flex-1 py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      {datosCopiados ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{datosCopiados ? '¡Datos copiados!' : 'Copiar datos'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setViaAporte('Transferencia Bancaria Chile');
                        setVista('donacion');
                        setCorreoEnviado(false);
                      }}
                      className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold transition"
                    >
                      Ya transferí →
                    </button>
                  </div>
                </div>
              )}
            </div>
            {/* OPCIÓN 3: SINCRONIZAR AVANCE ENTRE TELÉFONO Y PC */}
            <div className="p-4 rounded-xl bg-slate-950/90 border border-sky-500/30 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMostrarSync((prev) => !prev);
                  setMensajeSync('');
                }}
                className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-sky-400"
              >
                <span>3. Sincronizar avance (Teléfono ↔ PC)</span>
                <span className="text-[11px] text-slate-400">
                  {mostrarSync ? 'Ocultar ▲' : 'Abrir ▼'}
                </span>
              </button>

              {mostrarSync && (
                <div className="space-y-2.5 pt-1 text-xs">
                  <p className="text-slate-400 leading-relaxed">
                    Copia tu código en este dispositivo y pégalo en otro para trasladar tus puntos,
                    tarjetas aprendidas y clave:
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      const cod = generarCodigoSincronizacion();
                      navigator.clipboard.writeText(cod);
                      setCodigoCopiado(true);
                      setTimeout(() => setCodigoCopiado(false), 2500);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    {codigoCopiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>
                      {codigoCopiado
                        ? '¡Código copiado al portapapeles!'
                        : 'Copiar código de este dispositivo'}
                    </span>
                  </button>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={codigoSyncInput}
                      onChange={(e) => setCodigoSyncInput(e.target.value)}
                      placeholder="Pega aquí un código KIMUN-..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          aplicarCodigoSincronizacion(codigoSyncInput);
                          setMensajeSync('¡Avance sincronizado! Recargando...');
                          setTimeout(() => window.location.reload(), 900);
                        } catch (err) {
                          setMensajeSync(err.message || 'Código inválido');
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shrink-0"
                    >
                      Cargar
                    </button>
                  </div>

                  {mensajeSync && (
                    <p className="text-xs font-semibold text-amber-300">{mensajeSync}</p>
                  )}
                </div>
              )}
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
