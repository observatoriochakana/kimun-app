import { useState } from 'react';
import { Volume2, Languages, Sparkles, CheckCircle2, Flame } from 'lucide-react';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';
import { notificarCambioPuntos, dispararPremioRacha10 } from '../utils/gamificacion';

const VERBOS_BASE = [
  { raiz: 'Kim', infinitivo: 'Kimün', espanol: 'Saber / Aprender / Conocer', ejemplo: 'Kake aṉtü kimün mapudungun.' },
  { raiz: 'Dungu', infinitivo: 'Dungun', espanol: 'Hablar / Conversar', ejemplo: 'Ayüwün mew dunguiñ taiñ kewün.' },
  { raiz: 'Amu', infinitivo: 'Amun', espanol: 'Ir / Caminar hacia allá', ejemplo: 'Puliwen mew amuan mawida mew.' },
  { raiz: 'Küpa', infinitivo: 'Küpan', espanol: 'Venir hacia acá', ejemplo: 'Tañi wenüy küpay trawün mew.' },
  { raiz: 'Küdaw', infinitivo: 'Küdawün', espanol: 'Trabajar', ejemplo: 'Kiñewün küdawkeiñ lelfün mew.' },
  { raiz: 'I', infinitivo: 'In', espanol: 'Comer', ejemplo: 'Rangi aṉtü iaiñ eñum korü.' },
  { raiz: 'Pütoko', infinitivo: 'Pütokon', espanol: 'Beber / Tomar líquido', ejemplo: 'Puliwen mew pütokokeiñ mate.' },
  { raiz: 'Umawtu', infinitivo: 'Umawtun', espanol: 'Dormir / Descansar', ejemplo: 'Pun mew küme umawtuaiñ.' },
  { raiz: 'Treka', infinitivo: 'Trekan', espanol: 'Caminar / Avanzar', ejemplo: 'Nor rüpü mew trekaley taiñ kimün.' },
  { raiz: 'Ülkantu', infinitivo: 'Ülkantun', espanol: 'Cantar', ejemplo: 'We Tripantu mew ülkantuaiñ.' },
  { raiz: 'Puru', infinitivo: 'Purun', espanol: 'Danzar en ceremonia', ejemplo: 'Rewe wallpa purukey kom lof.' },
  { raiz: 'Kellu', infinitivo: 'Kellun', espanol: 'Ayudar / Colaborar', ejemplo: 'Newen mew kelluayu peñi.' },
  { raiz: 'Allkütu', infinitivo: 'Allkütun', espanol: 'Escuchar / Entender', ejemplo: 'Allkütuiñ füchakeche ñi ngülam.' },
  { raiz: 'Pe', infinitivo: 'Pen', espanol: 'Ver / Encontrar', ejemplo: 'Wüle pewayiñ trawün ruka mew.' },
  { raiz: 'Wiri', infinitivo: 'Wirin', espanol: 'Escribir / Dibujar', ejemplo: 'Alfabeto Unificado mew wiriaiñ.' },
  { raiz: 'Chillkatu', infinitivo: 'Chillkatun', espanol: 'Estudiar / Leer', ejemplo: 'Kake puliwen chillkatukeymi.' },
  { raiz: 'Nütramka', infinitivo: 'Nütramkan', espanol: 'Conversar / Relatar', ejemplo: 'Kütralwe inaltu nütramkaaiñ.' },
  { raiz: 'Düwe', infinitivo: 'Düwen', espanol: 'Tejer en telar', ejemplo: 'Witral mew düwekey ti papay.' },
  { raiz: 'Piwkeye', infinitivo: 'Piwkeyen', espanol: 'Amar / Querer', ejemplo: 'Kom piwke mew piwkeyeayu.' },
  { raiz: 'Yam', infinitivo: 'Yamün', espanol: 'Respetar / Honrar', ejemplo: 'Yamafiyiñ taiñ Ñuke Mapu.' },
];

const PERSONAS = [
  { id: '1s', pronombre: 'Iñche', etiqueta: 'Yo', grupo: 'Singular', ind: 'n', hip: 'li', imp: 'chi' },
  { id: '2s', pronombre: 'Eymi', etiqueta: 'Tú', grupo: 'Singular', ind: 'ymi', hip: 'lmi', imp: 'nge' },
  { id: '3s', pronombre: 'Fey', etiqueta: 'Él / Ella', grupo: 'Singular', ind: 'y', hip: 'le', imp: 'pe' },
  { id: '1d', pronombre: 'Inchiw', etiqueta: 'Nosotros dos', grupo: 'Dual', ind: 'yu', hip: 'liyu', imp: 'yu' },
  { id: '2d', pronombre: 'Eymu', etiqueta: 'Ustedes dos', grupo: 'Dual', ind: 'ymu', hip: 'lmu', imp: 'mu' },
  { id: '3d', pronombre: 'Feyengu', etiqueta: 'Ellos/as dos', grupo: 'Dual', ind: 'yngu', hip: 'lengu', imp: 'pengu' },
  { id: '1p', pronombre: 'Inchiñ', etiqueta: 'Nosotros/as', grupo: 'Plural', ind: 'iñ', hip: 'liyiñ', imp: 'iñ' },
  { id: '2p', pronombre: 'Eymün', etiqueta: 'Ustedes', grupo: 'Plural', ind: 'ymün', hip: 'lmün', imp: 'mün' },
  { id: '3p', pronombre: 'Feyengün', etiqueta: 'Ellos/as', grupo: 'Plural', ind: 'yngün', hip: 'lengün', imp: 'pengün' },
];

const TIEMPOS = [
  { id: 'presente', nombre: 'Presente', partAfirm: 'Raíz + persona', partNeg: '-la-', desc: 'Acción real o estado actual.' },
  { id: 'habitual', nombre: 'Habitual', partAfirm: '-ke-', partNeg: '-kela-', desc: 'Acción cotidiana o costumbre.' },
  { id: 'progresivo', nombre: 'Progresivo', partAfirm: '-le- / -küle-', partNeg: '-lela- / -külela-', desc: 'Acción en desarrollo (estar haciendo).' },
  { id: 'pasado', nombre: 'Pasado', partAfirm: '-fu-', partNeg: '-lafu-', desc: 'Acción ocurrida en el pasado.' },
  { id: 'futuro', nombre: 'Futuro', partAfirm: '-a-', partNeg: '-laa-', desc: 'Acción que ocurrirá después.' },
  { id: 'condicional', nombre: 'Condicional', partAfirm: '-afu-', partNeg: '-layafu-', desc: 'Posibilidad o deseo (ej: sabría / iría).' },
  { id: 'hipotetico', nombre: 'Hipotético (Si...)', partAfirm: '-l-', partNeg: '-nol-', desc: 'Condición o supuesto (ej: si sé / si no sé).' },
  { id: 'imperativo', nombre: 'Imperativo', partAfirm: '-nge / -pe / -iñ', partNeg: '-kil-', desc: 'Orden, petición o exhortación.' },
];

function conjugarForma(raiz, tiempo, persona, esNegativo = false) {
  const cons = /[mnñlrwy]$/i.test(raiz);
  const enlace = cons ? 'ü' : '';

  if (tiempo === 'presente') {
    if (!esNegativo) {
      if (persona.id === '1s' || persona.id === '1p') {
        return raiz + enlace + persona.ind; // ej: Kimün, Kimiñ
      }
      // Tras consonante, la semivocal 'y' pasa a vocal 'i' (ymi -> imi, y -> i, yu -> iyu...)
      const suf = cons ? persona.ind.replace(/^y/, 'i') : persona.ind;
      return raiz + suf;
    }
    return raiz + 'la' + persona.ind;
  }
  if (tiempo === 'habitual') {
    return raiz + (esNegativo ? 'kela' : 'ke') + persona.ind;
  }
  if (tiempo === 'progresivo') {
    const baseProg = cons ? raiz + 'küle' : raiz + 'le';
    return baseProg + (esNegativo ? 'la' : '') + persona.ind;
  }
  if (tiempo === 'pasado') {
    return raiz + (esNegativo ? 'lafu' : 'fu') + persona.ind;
  }
  if (tiempo === 'futuro') {
    // Evita 'aa' inserta 'y' epentética: la + a -> laya (ej: Kimlayan)
    return raiz + (esNegativo ? 'laya' : 'a') + persona.ind;
  }
  if (tiempo === 'condicional') {
    return raiz + (esNegativo ? 'layafu' : 'afu') + persona.ind;
  }
  if (tiempo === 'hipotetico') {
    if (esNegativo) return raiz + 'no' + persona.hip;
    const enlHip = cons && (persona.id === '2s' || persona.id === '2d' || persona.id === '2p') ? 'ü' : '';
    return raiz + enlHip + persona.hip;
  }
  if (tiempo === 'imperativo') {
    if (esNegativo) {
      const impNeg = persona.id === '1p' ? 'liñ' : persona.id === '1d' ? 'liyu' : persona.imp;
      return raiz + 'kil' + impNeg;
    }
    const enlImp = cons && (persona.id === '1p' || persona.id === '2d' || persona.id === '2p') ? 'ü' : '';
    return raiz + enlImp + persona.imp;
  }
  return raiz;
}

export default function Conjugacion() {
  const [verboIdx, setVerboIdx] = useState(0);
  const [tiempo, setTiempo] = useState('presente');
  const [esNegativo, setEsNegativo] = useState(false);
  const [vista, setVista] = useState('tabla');
  const [filtroDif, setFiltroDif] = useState('todas');
  const [reto, setReto] = useState(null);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  const [etiquetaRes, setEtiquetaRes] = useState('');
    const [puntosConj, setPuntosConj] = useState(
    () => Number(localStorage.getItem('kimun_conj_pts')) || 0
  );
  const [rachaConj, setRachaConj] = useState(
    () => Number(localStorage.getItem('kimun_conj_racha')) || 0
  );
  const [progresoConj, setProgresoConj] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kimun_conj_dif')) || {};
    } catch {
      return {};
    }
  });

  const verboActual = VERBOS_BASE[verboIdx];
  const infoTiempo = TIEMPOS.find((t) => t.id === tiempo);

  const guardarProgreso = (clave, nuevoNivel) => {
    const actualizado = { ...progresoConj, [clave]: nuevoNivel };
    setProgresoConj(actualizado);
    localStorage.setItem('kimun_conj_dif', JSON.stringify(actualizado));
  };

  const hablar = (txt) => {
    pronunciarMapudungun(txt, { usarVozFrancesaParaU: true, rate: 0.85 });
  };

  const generarReto = (difSeleccionada = filtroDif) => {
    let v, t, p, neg, clave;
    const clavesFiltradas = Object.entries(progresoConj)
      .filter(([, nivel]) => nivel === difSeleccionada)
      .map(([k]) => k);

    if (difSeleccionada !== 'todas' && clavesFiltradas.length > 0) {
      clave = clavesFiltradas[Math.floor(Math.random() * clavesFiltradas.length)];
      const [raizK, tId, pId, negStr] = clave.split('|');
      v = VERBOS_BASE.find((item) => item.raiz === raizK) || VERBOS_BASE[0];
      t = TIEMPOS.find((item) => item.id === tId) || TIEMPOS[0];
      p = PERSONAS.find((item) => item.id === pId) || PERSONAS[0];
      neg = negStr === '1';
    } else {
      if (difSeleccionada !== 'todas') setFiltroDif('todas');
      v = VERBOS_BASE[Math.floor(Math.random() * VERBOS_BASE.length)];
      t = TIEMPOS[Math.floor(Math.random() * TIEMPOS.length)];
      p = PERSONAS[Math.floor(Math.random() * PERSONAS.length)];
      neg = Math.random() < 0.45;
      clave = `${v.raiz}|${t.id}|${p.id}|${neg ? '1' : '0'}`;
    }

    const correcta = conjugarForma(v.raiz, t.id, p, neg);
    const distractores = new Set([correcta]);
    while (distractores.size < 4) {
      const pAzar = PERSONAS[Math.floor(Math.random() * PERSONAS.length)];
      const tAzar = TIEMPOS[Math.floor(Math.random() * TIEMPOS.length)];
      distractores.add(conjugarForma(v.raiz, tAzar.id, pAzar, Math.random() < 0.5));
    }

    setReto({
      clave,
      verbo: v,
      tiempo: t,
      persona: p,
      neg,
      correcta,
      opciones: Array.from(distractores).sort(() => Math.random() - 0.5),
    });
    setRespuestaUsuario(null);
    setEtiquetaRes('');
  };

  const responderReto = (opcion) => {
    setRespuestaUsuario(opcion);
    hablar(`${reto.persona.pronombre} ${reto.correcta}`);
    const previo = progresoConj[reto.clave];

    if (opcion === reto.correcta) {
      guardarProgreso(reto.clave, 'facil');
      setEtiquetaRes('🟢 Recordatorio: Fácil (+1 pt)');
      const nuevaRacha = rachaConj + 1;
      setRachaConj(nuevaRacha);
      localStorage.setItem('kimun_conj_racha', String(nuevaRacha));

      const esBono10 = nuevaRacha > 0 && nuevaRacha % 10 === 0;
      const incremento = esBono10 ? 11 : 1;

      setPuntosConj((prev) => {
        const nuevo = prev + incremento;
        localStorage.setItem('kimun_conj_pts', String(nuevo));
        return nuevo;
      });
      notificarCambioPuntos();
      if (esBono10) dispararPremioRacha10(nuevaRacha);
    } else {
      setRachaConj(0);
      localStorage.setItem('kimun_conj_racha', '0');
      setPuntosConj((prev) => {
        const nuevo = Math.max(0, prev - 1);
        localStorage.setItem('kimun_conj_pts', String(nuevo));
        return nuevo;
      });
      notificarCambioPuntos();

      if (previo === 'dificil' || previo === 'muy_dificil') {
        guardarProgreso(reto.clave, 'muy_dificil');
        setEtiquetaRes('🔴 Recordatorio: Muy difícil (-1 pt)');
      } else {
        guardarProgreso(reto.clave, 'dificil');
        setEtiquetaRes('🟠 Recordatorio: Difícil (-1 pt)');
      }
    }
  };

  const activarPractica = () => {
    setVista('practica');
    generarReto();
  };

  const conteo = {
    facil: Object.values(progresoConj).filter((v) => v === 'facil').length,
    dificil: Object.values(progresoConj).filter((v) => v === 'dificil').length,
    muy_dificil: Object.values(progresoConj).filter((v) => v === 'muy_dificil').length,
  };
    const nivelRetoActual = reto ? progresoConj[reto.clave] : null;
  const totalCombinaciones = VERBOS_BASE.length * TIEMPOS.length * 2 * PERSONAS.length;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Conjugación Verbal</h2>
            <p className="text-[11px] text-slate-400">
              8 Tiempos/Modos × Afirmativo/Negativo × 9 Personas
            </p>
          </div>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
          <button
            type="button"
            onClick={() => setVista('tabla')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              vista === 'tabla' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tabla y Reglas
          </button>
          <button
            type="button"
            onClick={activarPractica}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              vista === 'practica' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Practicar Conjugación
          </button>
        </div>
      </div>

            {vista === 'tabla' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-7">
              <label className="block text-[11px] text-slate-400 mb-1">1. Elige un verbo:</label>
              <select
                value={verboIdx}
                onChange={(e) => setVerboIdx(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500"
              >
                {VERBOS_BASE.map((v, idx) => (
                  <option key={v.infinitivo} value={idx}>
                    {v.infinitivo} — {v.espanol}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="block text-[11px] text-slate-400 mb-1">2. Polaridad:</label>
              <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                <button
                  type="button"
                  onClick={() => setEsNegativo(false)}
                  className={`py-1.5 rounded-lg text-xs font-bold transition ${
                    !esNegativo ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ✓ Afirmativo
                </button>
                <button
                  type="button"
                  onClick={() => setEsNegativo(true)}
                  className={`py-1.5 rounded-lg text-xs font-bold transition ${
                    esNegativo ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ✕ Negativo
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">3. Elige tiempo o modo:</label>
            <div className="flex flex-wrap gap-1.5">
              {TIEMPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTiempo(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    tiempo === t.id
                      ? esNegativo
                        ? 'bg-rose-600 text-white shadow'
                        : 'bg-emerald-600 text-white shadow'
                      : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {t.nombre}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-emerald-400 font-semibold">
                Raíz: <span className="font-mono text-white">{verboActual.raiz}-</span> · Partícula:{' '}
                <span className={`font-mono ${esNegativo ? 'text-rose-400' : 'text-amber-300'}`}>
                  {esNegativo ? infoTiempo.partNeg : infoTiempo.partAfirm}
                </span>
              </p>
              <p className="text-[11px] text-slate-400">{infoTiempo.desc}</p>
            </div>
            <p className="text-xs text-slate-300 italic flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Ej: “{verboActual.ejemplo}”</span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PERSONAS.map((p) => {
              const conjugada = conjugarForma(verboActual.raiz, tiempo, p, esNegativo);
              return (
                <div
                  key={p.id}
                  onClick={() => hablar(`${p.pronombre} ${conjugada}`)}
                  className="cursor-pointer bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-2.5 flex items-center justify-between transition group"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                      {p.grupo} · {p.etiqueta}
                    </span>
                    <p className="text-xs text-slate-400">{p.pronombre}</p>
                    <p className={`text-sm sm:text-base font-bold ${esNegativo ? 'text-rose-300' : 'text-emerald-300'} group-hover:text-white`}>
                      {conjugada}
                    </p>
                  </div>
                  <Volume2 className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                </div>
              );
            })}
          </div>
        </>
      ) : (
        reto && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 max-w-xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-emerald-400 font-semibold uppercase">{reto.tiempo.nombre}</span>
                <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${reto.neg ? 'bg-rose-950 text-rose-300 border border-rose-500/40' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'}`}>
                  {reto.neg ? 'Negativo' : 'Afirmativo'}
                </span>
                {nivelRetoActual && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[11px] text-slate-300">
                    {nivelRetoActual === 'facil' && '🟢 Fácil'}
                    {nivelRetoActual === 'dificil' && '🟠 Difícil'}
                    {nivelRetoActual === 'muy_dificil' && '🔴 Muy difícil'}
                  </span>
                )}
              </div>

                              <div className="flex items-center gap-1.5">
                <span
                  title="Racha de aciertos seguidos"
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                    rachaConj > 0
                      ? 'bg-orange-500/20 border-orange-500/40 text-orange-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" /> {rachaConj}
                </span>

                <span
                  title="Puntos acumulados en Conjugación"
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold"
                >
                  {puntosConj} pts
                </span>
              </div>

              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-[11px] font-semibold">
                Aprendidos: <strong className="text-white">{conteo.facil}</strong> de{' '}
                <strong className="text-white">{totalCombinaciones}</strong>
              </span>

              <select
                value={filtroDif}
                onChange={(e) => {
                  setFiltroDif(e.target.value);
                  generarReto(e.target.value);
                }}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs font-medium focus:outline-none focus:border-emerald-500"
              >
                <option value="todas">Repasar: Todas</option>
                <option value="facil" disabled={conteo.facil === 0}>🟢 Fáciles ({conteo.facil})</option>
                <option value="dificil" disabled={conteo.dificil === 0}>🟠 Difíciles ({conteo.dificil})</option>
                <option value="muy_dificil" disabled={conteo.muy_dificil === 0}>🔴 Muy difíciles ({conteo.muy_dificil})</option>
              </select>
            </div>

            <div>

              <p className="text-xs text-slate-400">
                Conjuga <strong className="text-white">{reto.verbo.infinitivo}</strong> ({reto.verbo.espanol}) en{' '}
                <strong className="text-slate-200">{reto.tiempo.nombre} {reto.neg ? 'Negativo' : 'Afirmativo'}</strong> para:
              </p>
              <h3 className="text-lg font-bold text-white mt-0.5">
                {reto.persona.pronombre} <span className="text-xs font-normal text-slate-400">({reto.persona.etiqueta})</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {reto.opciones.map((op) => {
                let estilo = 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-100';
                if (respuestaUsuario) {
                  if (op === reto.correcta) estilo = 'bg-emerald-950/80 border-emerald-500 text-emerald-200';
                  else if (op === respuestaUsuario) estilo = 'bg-rose-950/80 border-rose-500 text-rose-200';
                  else estilo = 'bg-slate-900/40 border-slate-800/40 text-slate-500';
                }
                return (
                  <button
                    key={op}
                    type="button"
                    disabled={!!respuestaUsuario}
                    onClick={() => responderReto(op)}
                    className={`p-2.5 rounded-xl border text-left font-bold text-sm transition ${estilo}`}
                  >
                    {reto.persona.pronombre} {op}
                  </button>
                );
              })}
            </div>

            {respuestaUsuario && (
              <div className="pt-2 space-y-2.5">
                <div className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${respuestaUsuario === reto.correcta ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200' : 'bg-rose-950/60 border-rose-500/50 text-rose-200'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {respuestaUsuario === reto.correcta
                        ? `✅ ¡Küme! "${reto.persona.pronombre} ${reto.correcta}"`
                        : `❌ Incorrecto · Era: "${reto.persona.pronombre} ${reto.correcta}"`}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200">
                      {etiquetaRes}
                    </span>
                  </div>
                  <button type="button" onClick={() => hablar(`${reto.persona.pronombre} ${reto.correcta}`)} className="px-2 py-1 rounded bg-slate-900 text-white">🔊</button>
                </div>
                <button type="button" onClick={() => generarReto()} className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition">
                  Siguiente verbo →
                </button>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
}
