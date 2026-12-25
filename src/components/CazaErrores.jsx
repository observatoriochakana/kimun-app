import { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle, RotateCcw, Flame } from 'lucide-react';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

const RETOS_ERRORES = [
  {
    id: 'err-1',
    tema: 'Orden Adjetivo + Sustantivo',
    consigna: '¿Cómo se dice correctamente «perro negro»?',
    correcta: 'Kurü trewa',
    incorrecta: 'Trewa kurü',
    explicacion: 'En Mapudungun el adjetivo (kurü) siempre va ANTES del sustantivo (trewa), nunca después.',
  },
  {
    id: 'err-2',
    tema: 'Pluralizador «pu» (Animados vs. Inanimados)',
    consigna: '¿Cuál de estas dos formas es gramaticalmente correcta para decir «las casas»?',
    correcta: 'Ruka / Kümeke ruka',
    incorrecta: 'Pu ruka',
    explicacion: 'La partícula plural «pu» se reserva para seres animados (personas y animales), no para objetos inanimados como casas o piedras.',
  },
  {
    id: 'err-3',
    tema: 'Posesivo Genitivo «ñi»',
    consigna: '¿Cómo se expresa «la casa de mi padre»?',
    correcta: 'Tañi chaw ñi ruka',
    incorrecta: 'Ruka de tañi chaw',
    explicacion: 'En Mapudungun primero va el poseedor (tañi chaw), luego el posesivo de 3ª persona «ñi» y al final lo poseído (ruka).',
  },
  {
    id: 'err-4',
    tema: 'Posposición «mew»',
    consigna: '¿Cómo se dice «en mi tierra»?',
    correcta: 'Tañi mapu mew',
    incorrecta: 'Mew tañi mapu',
    explicacion: '«Mew» es una posposición (va al final del sintagma), nunca una preposición al inicio.',
  },
  {
    id: 'err-5',
    tema: 'Orden de la Frase Nominal',
    consigna: '¿Cuál es el orden estricto para «mis dos caballos blancos»?',
    correcta: 'Tañi epu lig kawellu',
    incorrecta: 'Epu tañi kawellu lig',
    explicacion: 'El orden fijo de la frase nominal mapuche es: Demostrativo + Posesivo + Numeral + Adjetivo + Sustantivo.',
  },
  {
    id: 'err-6',
    tema: 'Modo Condicional («Si voy»)',
    consigna: '¿Cómo se dice «Si voy» sin calcar el «sí» afirmativo del español?',
    correcta: 'Amuli',
    incorrecta: 'May amun',
    explicacion: '«May» significa «sí» (afirmación). La condición «si [verbo]» se fusiona dentro del verbo con el sufijo «-li» (Amuli).',
  },
  {
    id: 'err-7',
    tema: 'Existencia Negativa («No hay»)',
    consigna: '¿Cómo se dice «No hay agua» de forma natural?',
    correcta: 'Ngelay ko',
    incorrecta: 'No müley ko',
    explicacion: 'La negación verbal se expresa con el sufijo «-la-» (Ngelay / Mülelay), nunca anteponiendo «no».',
  },
  {
    id: 'err-8',
    tema: 'Imperativo Prohibitivo («¡No hagas!»)',
    consigna: '¿Cómo se ordena «¡No te vayas!»?',
    correcta: 'Amukilnge',
    incorrecta: 'Amulaymi',
    explicacion: '«Amulaymi» es una afirmación negativa («tú no vas»). Para prohibir u ordenar se usa el sufijo «-kil-» (Amukilnge).',
  },
];

export default function CazaErrores() {
  const [indice, setIndice] = useState(0);
  const [invertido, setInvertido] = useState(false);
  const [elegida, setElegida] = useState(null);
  const [racha, setRacha] = useState(0);
  const [puntos, setPuntos] = useState(
    () => Number(localStorage.getItem('kimun_oraciones_pts')) || 0
  );

  const reto = RETOS_ERRORES[indice];
  const opciones = invertido
    ? [reto.incorrecta, reto.correcta]
    : [reto.correcta, reto.incorrecta];

  const seleccionar = (opcion) => {
    if (elegida) return;
    setElegida(opcion);
    const acierto = opcion === reto.correcta;

    if (acierto) {
      const nuevaRacha = racha + 1;
      setRacha(nuevaRacha);
      const esBono = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const nuevosPts = puntos + (esBono ? 11 : 1);
      setPuntos(nuevosPts);
      localStorage.setItem('kimun_oraciones_pts', String(nuevosPts));
      notificarCambioPuntos();
      if (esBono) dispararPremioRacha10(nuevaRacha);
    } else {
      setRacha(0);
      const nuevosPts = Math.max(0, puntos - 1);
      setPuntos(nuevosPts);
      localStorage.setItem('kimun_oraciones_pts', String(nuevosPts));
      notificarCambioPuntos();
    }
  };

  const siguiente = () => {
    setElegida(null);
    setInvertido(Math.random() > 0.5);
    setIndice((prev) => (prev + 1) % RETOS_ERRORES.length);
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            Mini-Reto: Detecta el Error Gramatical
          </h3>
          <p className="text-xs text-slate-400">
            Elige la forma gramaticalmente auténtica y evita los calcos del español ({indice + 1}/{RETOS_ERRORES.length})
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-500/40 text-orange-300 font-bold">
            <Flame className="w-3.5 h-3.5" /> {racha}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold">
            {puntos} pts
          </span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Regla: {reto.tema}
          </span>
          <p className="text-sm sm:text-base font-bold text-white">{reto.consigna}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {opciones.map((op) => {
            const esCorrecta = op === reto.correcta;
            const seleccionada = elegida === op;
            let estilo = 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white';
            if (elegida) {
              if (esCorrecta) estilo = 'bg-emerald-950/80 border-emerald-500 text-emerald-300';
              else if (seleccionada) estilo = 'bg-rose-950/80 border-rose-500 text-rose-300';
              else estilo = 'bg-slate-900/40 border-slate-800 text-slate-500';
            }

            return (
              <button
                key={op}
                type="button"
                disabled={!!elegida}
                onClick={() => seleccionar(op)}
                className={`p-3.5 rounded-xl border text-left text-base font-extrabold transition flex items-center justify-between gap-2 ${estilo}`}
              >
                <span>{op}</span>
                {elegida && esCorrecta && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                {elegida && seleccionada && !esCorrecta && <XCircle className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {elegida && (
          <div className="pt-3 border-t border-slate-800 space-y-2.5 text-xs">
            <p className={`font-bold ${elegida === reto.correcta ? 'text-emerald-400' : 'text-rose-400'}`}>
              {elegida === reto.correcta ? '✅ ¡Exacto! (+1 pt)' : '❌ Cuidado con el calco del español (-1 pt)'}
            </p>
            <p className="text-slate-300 leading-relaxed">{reto.explicacion}</p>
            <button
              type="button"
              onClick={siguiente}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Siguiente contraste
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
