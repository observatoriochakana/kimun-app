import { useState } from 'react';
import {
  BookOpen,
  X,
  Search,
  Layers,
  Mic,
  Brain,
  Languages,
  FlaskConical,
  ArrowRightLeft,
  Award,
  Gauge,
  KeyRound,
  Keyboard,
} from 'lucide-react';

const SECCIONES_MANUAL = [
  {
    id: 'general',
    titulo: 'Barra Superior y VU Meter',
    icono: Gauge,
    items: [
      {
        subtitulo: 'Botones de la esquina superior derecha',
        detalle:
          '• Corazón (Trafkin): Permite realizar un aporte voluntario en Mercado Pago.\n• Ingresar / Liberada: Abre la ventana para introducir tu clave de acceso completo o solicitarla tras tu aporte.\n• Altavoz (Silenciar / Activar): Activa o desactiva todos los sonidos y efectos de la aplicación.\n• Descargar (Instalar App): Instala Kimün App en tu teléfono o computador para usarla sin internet.\n• Actualizar (Flechas circulares): Sincroniza los audios, puntos y entradas del diccionario.',
      },
      {
        subtitulo: 'Doble Medidor de Progreso (VU Meter LED)',
        detalle:
          '• Barra Superior (5.000 PTS · 100 luces): Muestra tu avance global en el nivel actual. Cada luz encendida equivale a 50 puntos acumulados.\n• Barra Inferior (Bloque de 50 PTS): Muestra punto por punto cuánto te falta para encender la siguiente luz superior.',
      },
      {
        subtitulo: 'Pie de página (Soporte)',
        detalle:
          'Al final de la pantalla encontrarás el botón «Reportar un problema o dar sugestión» para enviar un correo directo al equipo de Ediciones Chakana.',
      },
    ],
  },
{
    id: 'diccionario',
    titulo: '1. Diccionario y 2. Tarjetas',
    icono: Search,
    items: [
      {
        subtitulo: 'Pestaña Diccionario (Acceso libre)',
        detalle:
          '• Buscador: Escribe en español, mapudungun o en cifras (ej. 1984) para filtrar al instante.\n• Categorías: Filtra por temática (incluyendo «Colores» puros, «Colores en Oraciones» y la tabla ordenada «Números 1-9999»).\n• Botones de cada tarjeta: Marca la palabra como aprendida (✓ +1 pt), reproduce tu grabación propia (🔊) si existe, o edita la entrada y graba tu voz con el micrófono (✏️).',
      },
      {
        subtitulo: 'Pestaña Tarjetas (Flashcards)',
        detalle:
          '• Filtros superiores: Filtra por categoría y por estado («Todas», «Solo pendientes» o «Solo aprendidas»), o mezcla el mazo con «Aleatorio».\n• Atajos de teclado en PC: Usa Flecha Izquierda (←) para Anterior, Barra Espaciadora para voltear y ver la traducción, Enter para Marcar como aprendida (+1 pt) y Flecha Derecha (→) para Siguiente.',
      },
    ],
  },
  {
    id: 'practica',
    titulo: '3. Traductor, 4. Quiz y 5. Conjugación',
    icono: Brain,
    items: [
      {
        subtitulo: 'Pestaña Traductor (Español ↔ Mapudungun offline)',
        detalle:
          '• Motor morfológico + 5.001 entradas: Traduce palabras, números (1–9999) y frases completas detectando tiempos verbales (presente, pasado -fu-, futuro -a-, condicional -afuy-), negación (-la-), plurales (pu), posposiciones (mew) e interrogativos (¿... am?).\n• Invertir idioma y desglose: Permite alternar entre Español → Mapudungun y Mapudungun → Español, copiar el resultado y revisar el análisis término por término.',
      },
      {
        subtitulo: 'Pestaña Quiz (4 Modos de Evaluación)',
        detalle:
          '• 1. Alternativas: Elige la traducción correcta entre 4 opciones.\n• 2. Ordenar: Forma la frase ordenando las palabras sueltas.\n• 3. Escribir: Escribe en Alfabeto Unificado usando el teclado especial (ü, ḻ, ṉ, ṯ, ñ).\n• 4. Conjugación: Evalúa formas verbales por persona y tiempo.\n• Puntaje: Cada acierto suma +1 pt, cada error resta -1 pt y cada racha de 10 aciertos seguidos otorga un bono de +10 puntos.',
      },
      {
        subtitulo: 'Pestaña Conjugación (Disponible en PC / Tablet)',
        detalle:
          'Tabla interactiva por verbo, tiempo (Presente, Habitual, Progresivo, Pasado, Futuro, Condicional, Hipotético, Imperativo), modo (Afirmativo / Negativo) y persona (Singular, Dual, Plural), con modo de práctica integrado.',
      },
    ],
  },
  {
    id: 'laboratorios',
    titulo: '6. Laboratorio y 7. Oraciones',
    icono: FlaskConical,
    items: [
      {
        subtitulo: 'Laboratorio Morfológico (Izquierda)',
        detalle:
          'Elige una raíz verbal (folil) y combina sufijos por categoría (Voz, Dirección, Aspecto, Evidencial, Negación, Tiempo, Objeto, Persona). Los sufijos incompatibles con el que ya activaste se bloquean automáticamente en rojo. Puedes guardar tus palabras creadas en «Mi Glosario».',
      },
      {
        subtitulo: 'Laboratorio Numérico 1–9999 (Derecha)',
        detalle:
          'Construye cualquier cifra del 1 al 9999 seleccionando Miles (warangka), Centenas (pataka), Decenas (mari) y Unidades, navega con «Anterior (-1)» y «Siguiente (+1)», o pon a prueba tu oído en el Desafío Numérico (+1 pt).',
      },
      {
        subtitulo: 'Pestaña Oraciones (Relaciones Gramaticales)',
        detalle:
          '• Simulador Directa / Inversa: Muestra cómo cambia el verbo según quién realiza la acción y quién la recibe.\n• Práctica Dinámica: Ejercicios por nivel con racha y puntos persistentes.\n• Constructor Nominal: Une determinantes, números, adjetivos y sustantivos.',
      },
    ],
  },
  {
    id: 'kimunplus',
    titulo: '8. Kimün+ (Cultura y Progreso)',
    icono: Award,
    items: [
      {
        subtitulo: 'Progreso Unificado y Respaldo JSON',
        detalle:
          'Resume todos tus puntos acumulados, mejor racha y palabras dominadas. Usa «Exportar JSON» para descargar una copia de seguridad de tu avance y «Restaurar» para cargarla en otro dispositivo.',
      },
      {
        subtitulo: 'Pentukun, Lecturas (Epew/Nütram), Variantes y Allkütun',
        detalle:
          '• Pentukun: Diálogos situacionales según el interlocutor (Peñi, Papay, Lamngen, Ruka, Pewkallal).\n• Lecturas Interactivas: Relatos tradicionales donde al tocar cada palabra se despliega su raíz y sufijos, con opción de imprimir ficha.\n• Variantes Territoriales y Allkütun: Guía dialectal y entrenamiento auditivo de pares mínimos y dictado.',
      },
    ],
  },
];

export default function ManualUsuario({ abierto, alCerrar }) {
  const [seccionActiva, setSeccionActiva] = useState(SECCIONES_MANUAL[0].id);

  if (!abierto) return null;

  const actual =
    SECCIONES_MANUAL.find((s) => s.id === seccionActiva) || SECCIONES_MANUAL[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[88dvh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* ENCABEZADO */}
        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Manual de Usuario · Kimün App
              </h3>
              <p className="text-xs text-slate-400">
                Guía completa de pestañas, filtros, puntajes y herramientas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar manual"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* NAVEGACIÓN DE TEMAS */}
        <div className="flex flex-wrap gap-1.5 p-3 bg-slate-950/70 border-b border-slate-800">
          {SECCIONES_MANUAL.map((sec) => {
            const Icono = sec.icono;
            const activa = sec.id === seccionActiva;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSeccionActiva(sec.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activa
                    ? 'bg-sky-600 text-white shadow'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icono className="w-3.5 h-3.5 shrink-0" />
                <span>{sec.titulo}</span>
              </button>
            );
          })}
        </div>

        {/* CONTENIDO SCROLLEABLE */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {actual.items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2"
            >
              <h4 className="text-sm font-bold text-emerald-400">{item.subtitulo}</h4>
              <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {item.detalle}
              </p>
            </div>
          ))}
        </div>

        {/* PIE DEL MANUAL */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Keyboard className="w-4 h-4 text-amber-400" />
            Atajos activos en Tarjetas: ← · Espacio · Enter · →
          </span>
          <button
            type="button"
            onClick={alCerrar}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
