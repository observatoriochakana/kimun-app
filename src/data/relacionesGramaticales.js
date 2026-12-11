export const VERBOS_TRANSITIVOS = [
  { id: 'pe', raiz: 'pe', infinitivo: 'pen', significado: 'ver / encontrar', baseEs: 'vio / encontró' },
  { id: 'leli', raiz: 'leli', infinitivo: 'lelin', significado: 'mirar / observar', baseEs: 'miró' },
  { id: 'kintu', raiz: 'kintu', infinitivo: 'kintun', significado: 'buscar', baseEs: 'buscó' },
  { id: 'kellu', raiz: 'kellu', infinitivo: 'kellun', significado: 'ayudar', baseEs: 'ayudó' },
  { id: 'feypi', raiz: 'feypi', infinitivo: 'feypin', significado: 'decirle algo', baseEs: 'le dijo' },
  { id: 'mutrum', raiz: 'mütrüm', infinitivo: 'mütrümün', significado: 'llamar', baseEs: 'llamó' },
  // 6 verbos nuevos para mayor variedad
  { id: 'kim', raiz: 'kim', infinitivo: 'kimün', significado: 'conocer / saber', baseEs: 'conoció / supo' },
  { id: 'allku', raiz: 'allkü', infinitivo: 'allkün', significado: 'escuchar / oír', baseEs: 'escuchó' },
  { id: 'duam', raiz: 'duam', infinitivo: 'duamün', significado: 'necesitar / querer', baseEs: 'necesitó' },
  { id: 'ramtu', raiz: 'ramtu', infinitivo: 'ramtun', significado: 'preguntar', baseEs: 'preguntó' },
  { id: 'ayü', raiz: 'ayü', infinitivo: 'ayün', significado: 'amar / apreciar', baseEs: 'amó / apreció' },
  { id: 'nütramka', raiz: 'nütramka', infinitivo: 'nütramkan', significado: 'conversarle a', baseEs: 'le conversó' },
];

export const PARTICIPANTES = [
  { id: '1s', label: 'Yo (iñche)', corto: 'Yo', jerarquia: 1 },
  { id: '1d', label: 'Nosotros/as 2 (iñchiw)', corto: 'Nosotros (2)', jerarquia: 1 },
  { id: '1p', label: 'Nosotros/as pl. (iñchiñ)', corto: 'Nosotros (pl.)', jerarquia: 1 },
  { id: '2s', label: 'Tú (eymi)', corto: 'Tú', jerarquia: 2 },
  { id: '2d', label: 'Ustedes 2 (eymu)', corto: 'Ustedes (2)', jerarquia: 2 },
  { id: '2p', label: 'Ustedes pl. (eymün)', corto: 'Ustedes (pl.)', jerarquia: 2 },
  { id: '3p', label: 'Él / Ella central (3ª próxima)', corto: 'Él/Ella (3ª)', jerarquia: 3 },
  { id: '3o', label: 'Otro/a periférico (3ª obviativa)', corto: 'Otro/a (3ª)', jerarquia: 4 },
];

/**
 * Construye la forma verbal transitiva en modo indicativo (no-futuro)
 * según la interacción Agente -> Paciente (Zúñiga 2006, pp. 116-120).
 */
export function construirInteraccion(verbo, agenteId, pacienteId) {
  const r = verbo.raiz;

  if (agenteId === pacienteId) {
    const terminaCons = /[mnñlrwy]$/i.test(r);
    const sufReflejo = terminaCons ? 'uw' : 'w';
    const sufPers = {
      '1s': 'ün', '1d': 'iyu', '1p': 'iyiñ',
      '2s': 'imi', '2d': 'imu', '2p': 'imün',
      '3p': 'i', '3o': 'i',
    }[agenteId];

    return {
      verboConjugado: `${r}${sufReflejo}${sufPers}`,
      tipo: 'Refleja / Recíproca (-uw / -w)',
      color: 'sky',
      focal: `${agenteId} (Agente y Paciente)`,
      satelite: 'Ninguna (acción sobre sí mismo / mutua)',
      explicacion: 'Cuando el agente y el paciente coinciden, se usa el sufijo reflejo-recíproco -(u)w.',
      oracionEjemplo: `${r}${sufReflejo}${sufPers}.`,
      traduccion: `Me/te/se/nos ${verbo.significado.split('/')[0].trim()} (a sí mismo / mutuamente).`,
    };
  }

  const clave = `${agenteId}->${pacienteId}`;

  // 1. Directas hacia 3ª persona (-fi)
  const directas3 = {
    '1s->3p': { suf: 'fiñ', pers: '1ª sing.' },
    '1s->3o': { suf: 'fiñ', pers: '1ª sing.' },
    '1d->3p': { suf: 'fiyu', pers: '1ª dual' },
    '1d->3o': { suf: 'fiyu', pers: '1ª dual' },
    '1p->3p': { suf: 'fiyiñ', pers: '1ª plural' },
    '1p->3o': { suf: 'fiyiñ', pers: '1ª plural' },
    '2s->3p': { suf: 'fimi', pers: '2ª sing.' },
    '2s->3o': { suf: 'fimi', pers: '2ª sing.' },
    '2d->3p': { suf: 'fimu', pers: '2ª dual' },
    '2d->3o': { suf: 'fimu', pers: '2ª dual' },
    '2p->3p': { suf: 'fimün', pers: '2ª plural' },
    '2p->3o': { suf: 'fimün', pers: '2ª plural' },
    '3p->3o': { suf: 'fi', pers: '3ª próxima' },
  };

  if (directas3[clave]) {
    const info = directas3[clave];
    const esTercera = agenteId === '3p';
    return {
      verboConjugado: `${r}${info.suf}`,
      tipo: 'Directa (-fi)',
      color: 'emerald',
      focal: `${info.pers} (Agente)`,
      satelite: '3ª persona (Paciente)',
      explicacion: 'El agente está más arriba en la jerarquía que el paciente (3ª persona), por lo que el verbo lleva -fi.',
      oracionEjemplo: esTercera
        ? `Wentru ${r}fi domo.`
        : `${r}${info.suf} chi wentru.`,
      traduccion: esTercera
        ? `El hombre ${verbo.significado.split('/')[0].trim()} a la mujer.`
        : `(${info.pers}) lo/la ${verbo.significado.split('/')[0].trim()} al hombre.`,
    };
  }

  // 2. Inversas desde 3ª persona (-e...ew / -e...mew)
  const inversas3 = {
    '3p->1s': { suf: 'enew', pers: '1ª sing.' },
    '3o->1s': { suf: 'enew', pers: '1ª sing.' },
    '3p->1d': { suf: 'eyumew', pers: '1ª dual' },
    '3o->1d': { suf: 'eyumew', pers: '1ª dual' },
    '3p->1p': { suf: 'eiñmew', pers: '1ª plural' },
    '3o->1p': { suf: 'eiñmew', pers: '1ª plural' },
    '3p->2s': { suf: 'eymew', pers: '2ª sing.' },
    '3o->2s': { suf: 'eymew', pers: '2ª sing.' },
    '3p->2d': { suf: 'eymumew', pers: '2ª dual' },
    '3o->2d': { suf: 'eymumew', pers: '2ª dual' },
    '3p->2p': { suf: 'eymünmew', pers: '2ª plural' },
    '3o->2p': { suf: 'eymünmew', pers: '2ª plural' },
    '3o->3p': { suf: 'eyew', pers: '3ª próxima' },
  };

  if (inversas3[clave]) {
    const info = inversas3[clave];
    const esTercera = pacienteId === '3p';
    return {
      verboConjugado: `${r}${info.suf}`,
      tipo: 'Inversa (-e...ew / -e...mew)',
      color: 'amber',
      focal: `${info.pers} (Paciente)`,
      satelite: '3ª persona (Agente)',
      explicacion: 'El paciente es jerárquicamente superior al agente: la persona focal es quien recibe la acción y se marca inversión con -e...ew / -e...mew.',
      oracionEjemplo: esTercera
        ? `Domo ${r}eyew wentru.`
        : `${r}${info.suf} chi wentru.`,
      traduccion: esTercera
        ? `A la mujer la ${verbo.significado.split('/')[0].trim()} el hombre.`
        : `El hombre me/te/nos ${verbo.significado.split('/')[0].trim()} (${info.pers}).`,
    };
  }

  // 3. Interacciones de Diálogo (1ª <-> 2ª)
  if (agenteId.startsWith('2') && pacienteId.startsWith('1')) {
    let suf = 'en';
    let detalle = 'Diálogo mínimo (2ª sing. → 1ª sing.): marca -e- + -n.';
    if (agenteId === '2s' && pacienteId === '1s') {
      suf = 'en';
    } else if ((agenteId === '2d' || agenteId === '2p') && pacienteId === '1s') {
      suf = 'mun';
      detalle = '2ª dual/plural → 1ª sing.: usa el marcador -mu- antes de -n.';
    } else if (pacienteId === '1d') {
      suf = 'muyu';
      detalle = '2ª → 1ª dual (nosotros dos): usa -mu- + -yu.';
    } else {
      suf = 'muiñ';
      detalle = '2ª → 1ª plural (nosotros varios): usa -mu- + -iñ.';
    }

    return {
      verboConjugado: `${r}${suf}`,
      tipo: 'Inversa de Diálogo (2ª → 1ª)',
      color: 'amber',
      focal: '1ª persona (Paciente)',
      satelite: '2ª persona (Agente)',
      explicacion: detalle,
      oracionEjemplo: `Eymi ${r}${suf}.`,
      traduccion: `Tú / Ustedes me/nos ${verbo.significado.split('/')[0].trim()}.`,
    };
  }

  // 1ª -> 2ª
  const esMinimo = agenteId === '1s' && pacienteId === '2s';
  const suf1a2 = esMinimo ? 'eyu' : 'wiyiñ';

  return {
    verboConjugado: `${r}${suf1a2}`,
    tipo: esMinimo ? 'Diálogo Mínimo (1ª sing. → 2ª sing.)' : 'Diálogo Expandido (1ª ↔ 2ª)',
    color: 'purple',
    focal: '1ª persona (Agente)',
    satelite: '2ª persona (Paciente)',
    explicacion: esMinimo
      ? 'Entre Yo y Tú (diálogo mínimo), el verbo toma -e- y la terminación dual -yu (tú y yo).'
      : 'Cuando participan 3 o más personas entre 1ª y 2ª (diálogo expandido), se usa la forma unificada -wiyiñ.',
    oracionEjemplo: `Iñche ${r}${suf1a2}.`,
    traduccion: esMinimo
      ? `Yo te ${verbo.significado.split('/')[0].trim()} (a ti).`
      : `Yo/nosotros te/los ${verbo.significado.split('/')[0].trim()} (a ti / a ustedes).`,
  };
}

const PARES_POR_NIVEL = {
  1: [
    ['1s', '3p'], ['3p', '1s'], ['2s', '3p'], ['3p', '2s'], ['1s', '2s'], ['2s', '1s'],
  ],
  2: [
    ['1d', '3p'], ['3p', '1d'], ['1p', '3p'], ['3p', '1p'],
    ['2d', '3p'], ['3p', '2d'], ['2p', '3p'], ['3p', '2p'],
    ['2p', '1s'], ['1p', '2p'], ['3p', '3o'], ['3o', '3p'],
  ],
  3: [
    ['1s', '3p'], ['3p', '1s'], ['1s', '2s'], ['2s', '1s'],
    ['1d', '3p'], ['3p', '1p'], ['2p', '1s'], ['3o', '3p'],
    ['1s', '1s'], ['2s', '2s'], ['3p', '3p'], ['1p', '1p'],
  ],
};

function mezclar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function dividirEnPiezas(raiz, formaExacta) {
  const sufijo = formaExacta.slice(raiz.length);
  if (!sufijo) return [raiz];
  // Descompone sufijos compuestos comunes en piezas didácticas
  const mapasPiezas = {
    fiñ: ['fi', 'ñ'], fimi: ['fi', 'mi'], fiyu: ['fi', 'yu'], fiyiñ: ['fi', 'yiñ'],
    fimu: ['fi', 'mu'], fimün: ['fi', 'mün'], enew: ['e', 'new'], eymew: ['e', 'ymew'],
    eyumew: ['e', 'yumew'], eiñmew: ['e', 'iñmew'], eymumew: ['e', 'ymumew'],
    eymünmew: ['e', 'ymünmew'], eyew: ['e', 'yew'], eyu: ['e', 'yu'], en: ['e', 'n'],
    mun: ['mu', 'n'], muyu: ['mu', 'yu'], muiñ: ['mu', 'iñ'],
  };
  const partesSuf = mapasPiezas[sufijo] || [sufijo];
  return [raiz, ...partesSuf];
}

export function generarRondaEjercicios(nivel = 1, cantidad = 6) {
  const paresDisponibles = mezclar(PARES_POR_NIVEL[nivel] || PARES_POR_NIVEL[1]);
  const verbosMezclados = mezclar(VERBOS_TRANSITIVOS);
  const tiposModo = ['clasico', 'espejo', 'piezas'];

  const ejercicios = [];

  for (let i = 0; i < cantidad; i++) {
    const [agId, pacId] = paresDisponibles[i % paresDisponibles.length];
    const verbo = verbosMezclados[i % verbosMezclados.length];
    const agObj = PARTICIPANTES.find((p) => p.id === agId);
    const pacObj = PARTICIPANTES.find((p) => p.id === pacId);

    const correctaObj = construirInteraccion(verbo, agId, pacId);
    const formaExacta = correctaObj.verboConjugado;

    // Generar distractores inteligentes usando otras combinaciones reales del mismo verbo
    const candidatosDistractores = new Set();
    const inversaObj = construirInteraccion(verbo, pacId, agId);
    if (inversaObj.verboConjugado !== formaExacta) {
      candidatosDistractores.add(inversaObj.verboConjugado);
    }

    const otrosPares = mezclar([
      ['1s', '3p'], ['3p', '1s'], ['2s', '3p'], ['3p', '2s'],
      ['1s', '2s'], ['2s', '1s'], ['1p', '3p'], ['3p', '1p'], ['2p', '1s'],
    ]);

    for (const [oAg, oPac] of otrosPares) {
      if (candidatosDistractores.size >= 3) break;
      const alt = construirInteraccion(verbo, oAg, oPac).verboConjugado;
      if (alt !== formaExacta) candidatosDistractores.add(alt);
    }

    const opciones = mezclar([formaExacta, ...Array.from(candidatosDistractores).slice(0, 3)]);
    const modo = agId === pacId ? 'clasico' : tiposModo[i % tiposModo.length];

    let consigna = `${agObj.corto} → ${pacObj.corto} (${verbo.significado})`;
    let contextoEspejo = null;

    if (modo === 'espejo') {
      contextoEspejo = {
        fraseBase: inversaObj.verboConjugado,
        descBase: `${pacObj.corto} → ${agObj.corto}`,
      };
      consigna = `Si «${inversaObj.verboConjugado}» es (${pacObj.corto} → ${agObj.corto}), ¿cómo se invierte a (${agObj.corto} → ${pacObj.corto})?`;
    } else if (modo === 'piezas') {
      consigna = `Arma el verbo: ${agObj.corto} → ${pacObj.corto} (${verbo.infinitivo})`;
    } else {
      consigna = `¿Cómo se dice: «${agObj.corto} → ${pacObj.corto}» con ${verbo.infinitivo} (${verbo.significado})?`;
    }

    const piezasCorrectas = dividirEnPiezas(verbo.raiz, formaExacta);
    const distractoresPiezas = mezclar(['fi', 'e', 'new', 'ñ', 'yu', 'ymew', 'mu', 'n', 'mi']).filter(
      (x) => !piezasCorrectas.includes(x)
    );
    const bancoPiezas = mezclar([...piezasCorrectas, ...distractoresPiezas.slice(0, 3)]);

    ejercicios.push({
      id: `${nivel}-${i}-${Date.now()}-${Math.random()}`,
      modo,
      verbo,
      agId,
      pacId,
      consigna,
      contextoEspejo,
      formaExacta,
      opciones,
      piezasCorrectas,
      bancoPiezas,
      pista: `${correctaObj.tipo}: ${correctaObj.explicacion}`,
    });
  }

  return ejercicios;
}

export const FRASE_NOMINAL_DATA = {
  demostrativos: [
    { id: 'none', forma: '', significado: '(Sin demostrativo)' },
    { id: 'ta', forma: 'ta', significado: 'este/a (presentador)' },
    { id: 'tufa', forma: 'tüfa', significado: 'este/a' },
    { id: 'feychi', forma: 'feychi', significado: 'ese/a / aquel' },
    { id: 'ti', forma: 'ti', significado: 'el / la (definido)' },
  ],
  posesivos: [
    { id: 'none', forma: '', significado: '(Sin posesivo)' },
    { id: 'ni', forma: 'ñi', significado: 'mi / su' },
    { id: 'mi', forma: 'mi', significado: 'tu' },
    { id: 'yu', forma: 'yu', significado: 'nuestro/a (de 2)' },
    { id: 'in', forma: 'iñ', significado: 'nuestro/a (plural)' },
    { id: 'mu', forma: 'mu', significado: 'vuestro/a (de 2)' },
    { id: 'mun', forma: 'mün', significado: 'vuestro/a (plural)' },
  ],
  numerales: [
    { id: 'none', forma: '', significado: '(Sin numeral)', esPlural: false },
    { id: 'kine', forma: 'kiñe', significado: 'un / una (1)', esPlural: false },
    { id: 'epu', forma: 'epu', significado: 'dos (2)', esPlural: true },
    { id: 'kula', forma: 'küla', significado: 'tres (3)', esPlural: true },
    { id: 'meli', forma: 'meli', significado: 'cuatro (4)', esPlural: true },
    { id: 'kechu', forma: 'kechu', significado: 'cinco (5)', esPlural: true },
    { id: 'fentren', forma: 'fentren', significado: 'muchos/as', esPlural: true },
  ],
  adjetivos: [
    { id: 'none', forma: '', significado: '(Sin adjetivo)' },
    { id: 'kume', forma: 'küme', significado: 'bueno/a(s)' },
    { id: 'kuru', forma: 'kurü', significado: 'negro/a(s)' },
    { id: 'lig', forma: 'lig', significado: 'blanco/a(s)' },
    { id: 'kelu', forma: 'kelü', significado: 'rojo/a(s)' },
    { id: 'futa', forma: 'füta', significado: 'grande(s)' },
    { id: 'pichi', forma: 'pichi', significado: 'pequeño/a(s)' },
    { id: 'we', forma: 'we', significado: 'nuevo/a(s)' },
  ],
  sustantivos: [
    { id: 'kawell', forma: 'kawell', significado: 'caballo', esAnimado: true },
    { id: 'trewa', forma: 'trewa', significado: 'perro', esAnimado: true },
    { id: 'wentru', forma: 'wentru', significado: 'hombre', esAnimado: true },
    { id: 'domo', forma: 'domo', significado: 'mujer', esAnimado: true },
    { id: 'ruka', forma: 'ruka', significado: 'casa', esAnimado: false },
    { id: 'mamull', forma: 'mamüll', significado: 'árbol / leña', esAnimado: false },
    { id: 'chilka', forma: 'chilka', significado: 'libro / carta', esAnimado: false },
  ],
};