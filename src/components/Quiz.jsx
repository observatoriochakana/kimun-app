import { useState, useEffect, useMemo } from 'react';
import { Volume2, Brain, Sparkles, Flame, RotateCcw } from 'lucide-react';
import { DICCIONARIO_ITEMS, CATEGORIAS_DICCIONARIO } from '../utils/diccionarioData';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

const TECLAS = ['ü', 'ḻ', 'ṉ', 'ṯ', 'ñ', 'Ü', 'Ḻ', 'Ṉ', 'Ṯ', 'Ñ'];

const VERBOS_QUIZ = [
  { id: 'kim', raiz: 'kim', inf: 'Kimün', esp: 'saber / conocer' },
  { id: 'amu', raiz: 'amu', inf: 'Amun', esp: 'ir' },
  { id: 'kupa', raiz: 'küpa', inf: 'Küpan', esp: 'venir' },
  { id: 'kudaw', raiz: 'küdaw', inf: 'Küdawün', esp: 'trabajar' },
  { id: 'pe', raiz: 'pe', inf: 'Pen', esp: 'ver / encontrar' },
  { id: 'nutram', raiz: 'nütram', inf: 'Nütramün', esp: 'conversar' },
  { id: 'monge', raiz: 'monge', inf: 'Mongen', esp: 'vivir / sanar' },
  { id: 'allku', raiz: 'allkü', inf: 'Allkün', esp: 'escuchar' },
];

const PERSONAS_QUIZ = [
  { id: '1s', pron: 'Iñche (Yo)', ind: 'n' },
  { id: '2s', pron: 'Eymi (Tú)', ind: 'ymi' },
  { id: '3s', pron: 'Fey (Él/Ella)', ind: 'y' },
  { id: '1d', pron: 'Iñchiw (Nosotros 2)', ind: 'yu' },
  { id: '2d', pron: 'Eymu (Ustedes 2)', ind: 'ymu' },
  { id: '1p', pron: 'Iñchiñ (Nosotros pl.)', ind: 'iñ' },
  { id: '2p', pron: 'Eymün (Ustedes pl.)', ind: 'ymün' },
  { id: '3p', pron: 'Fey engün (Ellos/as)', ind: 'yngün' },
];

const TIEMPOS_QUIZ = [
  { id: 'presente', label: 'Presente (Afirmativo)' },
  { id: 'neg_pres', label: 'Presente (Negativo)' },
  { id: 'futuro', label: 'Futuro (Afirmativo)' },
  { id: 'pasado', label: 'Pasado (Afirmativo)' },
];

function conjugarQuiz(raiz, tiempoId, pers) {
  const cons = /[mnñlrwy]$/i.test(raiz);
  const enlace = cons ? 'ü' : '';
  if (tiempoId === 'presente') {
    if (pers.id === '1s' || pers.id === '1p') return raiz + enlace + pers.ind;
    return raiz + (cons ? pers.ind.replace(/^y/, 'i') : pers.ind);
  }
  if (tiempoId === 'neg_pres') return raiz + 'la' + pers.ind;
  if (tiempoId === 'futuro') return raiz + 'a' + pers.ind;
  if (tiempoId === 'pasado') return raiz + 'fu' + pers.ind;
  return raiz;
}

export default function Quiz() {
  const [modo, setModo] = useState('multiple');
  const [categoria, setCategoria] = useState('Todas');
  const [filtroDificultad, setFiltroDificultad] = useState('todas');
  const [actual, setActual] = useState(null);
  const [opciones, setOpciones] = useState([]);
  const [elegidaId, setElegidaId] = useState(null);
  const [desordenadas, setDesordenadas] = useState([]);
  const [armada, setArmada] = useState([]);
  const [texto, setTexto] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [racha, setRacha] = useState(0);
  const [puntos, setPuntos] = useState(() => Number(localStorage.getItem('kimun_quiz_pts')) || 0);
  const [progreso, setProgreso] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_dificultad')) || {};
    } catch {
      return {};
    }
  });

  const categoriasOrdenadas = useMemo(() => {
    const intermedias = CATEGORIAS_DICCIONARIO.filter(
      (c) => c !== 'Todas' && c !== 'Frases Útiles'
    ).sort((a, b) => a.localeCompare(b, 'es'));
    const lista = ['Todas', ...intermedias];
    if (CATEGORIAS_DICCIONARIO.includes('Frases Útiles')) lista.push('Frases Útiles');
    return lista;
  }, []);

  useEffect(() => {
    localStorage.setItem('kimun_quiz_pts', String(puntos));
    notificarCambioPuntos();
  }, [puntos]);

  useEffect(() => {
    localStorage.setItem('kimun_dificultad', JSON.stringify(progreso));
  }, [progreso]);

  const hablar = (txt) => {
    pronunciarMapudungun(txt, { usarVozFrancesaParaU: true, rate: 0.88 });
  };

  const nuevaPregunta = (progActual = progreso) => {
    setElegidaId(null);
    setMensaje(null);
    setTexto('');
    setArmada([]);

    if (modo === 'conjugacion') {
      const v = VERBOS_QUIZ[Math.floor(Math.random() * VERBOS_QUIZ.length)];
      const p = PERSONAS_QUIZ[Math.floor(Math.random() * PERSONAS_QUIZ.length)];
      const t = TIEMPOS_QUIZ[Math.floor(Math.random() * TIEMPOS_QUIZ.length)];
      const correcta = conjugarQuiz(v.raiz, t.id, p);

      const distrSet = new Set([correcta]);
      while (distrSet.size < 4) {
        const altP = PERSONAS_QUIZ[Math.floor(Math.random() * PERSONAS_QUIZ.length)];
        const altT = TIEMPOS_QUIZ[Math.floor(Math.random() * TIEMPOS_QUIZ.length)];
        distrSet.add(conjugarQuiz(v.raiz, altT.id, altP));
      }

      const opsConj = Array.from(distrSet)
        .map((forma, idx) => ({ id: `conj-${idx}-${forma}`, mapudungun: forma }))
        .sort(() => Math.random() - 0.5);

      setActual({
        id: `conj_${v.id}_${t.id}_${p.id}`,
        categoria: 'CONJUGACIÓN VERBAL',
        espanol: `${v.inf} (${v.esp}) · ${p.pron} · ${t.label}`,
        mapudungun: correcta,
        ejemplo: `${p.pron.split(' ')[0]} ${correcta}.`,
      });
      setOpciones(opsConj);
      return;
    }

    let lista = DICCIONARIO_ITEMS.filter(
      (i) => categoria === 'Todas' || i.categoria === categoria
    );

    if (filtroDificultad !== 'todas') {
      const filtradaDif = lista.filter((i) => progActual[i.id] === filtroDificultad);
      if (filtradaDif.length > 0) lista = filtradaDif;
      else setFiltroDificultad('todas');
    }

    if (modo === 'ordenar') {
      const frases = lista.filter((i) => i.mapudungun.trim().split(/\s+/).length >= 2);
      if (frases.length > 0) lista = frases;
    }

    const item = lista[Math.floor(Math.random() * lista.length)];
    setActual(item);

    const distractores = [];
    const usados = new Set([item.id]);
    while (distractores.length < 3 && usados.size < DICCIONARIO_ITEMS.length) {
      const candidato =
        DICCIONARIO_ITEMS[Math.floor(Math.random() * DICCIONARIO_ITEMS.length)];
      if (!usados.has(candidato.id)) {
        usados.add(candidato.id);
        distractores.push(candidato);
      }
    }

    setOpciones([...distractores, item].sort(() => Math.random() - 0.5));
    setDesordenadas(
      item.mapudungun
        .trim()
        .split(/\s+/)
        .sort(() => Math.random() - 0.5)
    );
  };

  useEffect(() => {
    nuevaPregunta();
  }, [modo, categoria, filtroDificultad]);

  if (!actual) return null;

  const validar = (esOk, opcionId = null) => {
    if (mensaje) return;
    if (opcionId !== null) setElegidaId(opcionId);
    hablar(actual.mapudungun);

    const estadoPrevio = progreso[actual.id];
    let nuevoEstado = 'facil';
    let etiqueta = '🟢 Recordatorio: Fácil';

    if (esOk) {
      const nuevaRacha = racha + 1;
      const esBono10 = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const suma = esBono10 ? 11 : 1;

      setPuntos((p) => p + suma);
      setRacha(nuevaRacha);
      if (esBono10) dispararPremioRacha10(nuevaRacha);

      nuevoEstado = 'facil';
      etiqueta = '🟢 Recordatorio: Fácil';
      setMensaje({
        ok: true,
        etiqueta,
        txt: esBono10
          ? `🔥 ¡Racha ${nuevaRacha}! +11 pts · "${actual.mapudungun}"`
          : `✅ ¡Küme! +1 pt · "${actual.mapudungun}"`,
      });
    } else {
      setPuntos((p) => Math.max(0, p - 1));
      setRacha(0);
      if (estadoPrevio === 'dificil' || estadoPrevio === 'muy_dificil') {
        nuevoEstado = 'muy_dificil';
        etiqueta = '🔴 Recordatorio: Muy difícil';
      } else {
        nuevoEstado = 'dificil';
        etiqueta = '🟠 Recordatorio: Difícil';
      }
      setMensaje({
        ok: false,
        etiqueta,
        txt: `❌ Incorrecto (-1 pt) · Era: "${actual.mapudungun}"`,
      });
    }

    setProgreso((prev) => ({ ...prev, [actual.id]: nuevoEstado }));
  };

    const conteo = {
    facil: Object.values(progreso).filter((v) => v === 'facil').length,
    dificil: Object.values(progreso).filter((v) => v === 'dificil').length,
    muy_dificil: Object.values(progreso).filter((v) => v === 'muy_dificil').length,
  };
  const nivelActual = progreso[actual.id];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 md:p-4 shadow-xl space-y-3 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Brain className="w-4 h-4 text-emerald-400" />
          <select
            value={categoria}
            disabled={modo === 'conjugacion'}
            onChange={(e) => setCategoria(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 disabled:opacity-50"
          >
            {categoriasOrdenadas.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={filtroDificultad}
            disabled={modo === 'conjugacion'}
            onChange={(e) => setFiltroDificultad(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 disabled:opacity-50"
          >
            <option value="todas">Repasar: Todas</option>
            <option value="facil" disabled={conteo.facil === 0}>
              Fáciles ({conteo.facil})
            </option>
            <option value="dificil" disabled={conteo.dificil === 0}>
              Difíciles ({conteo.dificil})
            </option>
            <option value="muy_dificil" disabled={conteo.muy_dificil === 0}>
              Muy difíciles ({conteo.muy_dificil})
            </option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {racha > 0 && (
            <span className="flex items-center gap-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-lg text-xs font-bold">
              <Flame className="w-3 h-3" /> {racha}
            </span>
          )}
          <span className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs sm:text-sm font-bold shadow">
            Puntos: {puntos}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {[
          ['multiple', '1. Alternativas'],
          ['ordenar', '2. Ordenar'],
          ['escribir', '3. Escribir'],
          ['conjugacion', '4. Conjugación'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setModo(id)}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition ${
              modo === id
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 md:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              {actual.categoria} · #{actual.id}
            </span>
            {nivelActual && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                {nivelActual === 'facil' && 'Fácil'}
                {nivelActual === 'dificil' && 'Difícil'}
                {nivelActual === 'muy_dificil' && 'Muy difícil'}
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-500">
            {modo === 'conjugacion' ? 'Elige la forma verbal correcta' : 'Traduce al Mapudungun'}
          </span>
        </div>

        <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
          “{actual.espanol}”
        </h3>

        {(modo === 'multiple' || modo === 'conjugacion') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {opciones.map((op) => {
              const esCorrecta =
                modo === 'conjugacion'
                  ? op.mapudungun === actual.mapudungun
                  : op.id === actual.id;
              let estilo =
                'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-emerald-500/50 text-slate-100';
              if (mensaje) {
                if (esCorrecta) estilo = 'bg-emerald-950/80 border-emerald-500 text-emerald-200';
                else if (op.id === elegidaId)
                  estilo = 'bg-rose-950/80 border-rose-500 text-rose-200';
                else estilo = 'bg-slate-900/50 border-slate-800/50 text-slate-500';
              }
              return (
                <button
                  key={op.id}
                  type="button"
                  disabled={!!mensaje}
                  onClick={() => validar(esCorrecta, op.id)}
                  className={`w-full py-2.5 px-3 rounded-lg border text-left text-sm font-medium transition ${estilo}`}
                >
                  {op.mapudungun}
                </button>
              );
            })}
          </div>
        )}

        {modo === 'ordenar' && (
          <div className="space-y-2">
            <div className="min-h-[42px] p-2 bg-slate-900 border border-slate-800 rounded-lg flex gap-1.5 flex-wrap">
              {armada.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    !mensaje &&
                    (setArmada(armada.filter((_, idx) => idx !== i)),
                    setDesordenadas([...desordenadas, p]))
                  }
                  className="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs sm:text-sm font-semibold"
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {desordenadas.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    !mensaje &&
                    (setDesordenadas(desordenadas.filter((_, idx) => idx !== i)),
                    setArmada([...armada, p]))
                  }
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm border border-slate-700"
                >
                  {p}
                </button>
              ))}
            </div>
            {!mensaje && (
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDesordenadas([...desordenadas, ...armada]);
                    setArmada([]);
                  }}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => validar(armada.join(' ') === actual.mapudungun.trim())}
                  className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition"
                >
                  Comprobar
                </button>
              </div>
            )}
          </div>
        )}

        {modo === 'escribir' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              validar(texto.trim().toLowerCase() === actual.mapudungun.trim().toLowerCase());
            }}
            className="space-y-2"
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe en Alfabeto Mapuche Unificado..."
              disabled={!!mensaje}
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white text-sm border border-slate-700 focus:outline-none focus:border-emerald-500"
            />
            <div className="flex gap-1 flex-wrap">
              {TECLAS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => !mensaje && setTexto((prev) => prev + t)}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-sm font-bold transition"
                >
                  {t}
                </button>
              ))}
            </div>
            {!mensaje && (
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition"
              >
                Comprobar
              </button>
            )}
          </form>
        )}

        {mensaje && (
          <div
            className={`mt-2 p-3 rounded-xl border space-y-2 ${
              mensaje.ok
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-xs sm:text-sm">{mensaje.txt}</strong>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200">
                  {mensaje.etiqueta}
                </span>
              </div>
              <button
                type="button"
                onClick={() => hablar(actual.mapudungun)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> Escuchar
              </button>
            </div>
            {actual.ejemplo && (
              <p className="text-xs text-slate-300 italic flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Ej: “{actual.ejemplo}”</span>
              </p>
            )}
            <button
              type="button"
              onClick={() => nuevaPregunta()}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition"
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
