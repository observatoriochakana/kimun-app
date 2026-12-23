/**
 * Motor morfofonémico y glosador del mapudungun
 * Basado en Zúñiga (2006), Hernández-Ramos (2006) y Raguileo.
 */

const ES_CONSONANTE = /[bcdfghjklmnñpqrstvwxyz]$/i;
const EMPIEZA_CONSONANTE = /^[bcdfghjklmnñpqrstvwxyz]/i;

export function construirPalabraMapudungun(raizObj, particulasOrdenadas) {
  let resultado = raizObj.raiz;
  const segmentos = [{ texto: raizObj.raiz, tipo: 'raiz' }];

  for (let i = 0; i < particulasOrdenadas.length; i++) {
    const part = particulasOrdenadas[i];
    let forma = part.forma;

    // Regla 1: -fi + -n (1ª sing.) -> -fiñ
    if (forma === 'n' && i > 0 && particulasOrdenadas[i - 1].forma === 'fi') {
      forma = 'ñ';
    }

    // Regla 2: Si termina en consonante y sigue 2ª persona con 'y' (-ymi, -ymu, -ymün),
    // la 'y' pasa a vocal 'i' (-imi, -imu, -imün). Ej: kim + ymi -> kimimi
    if (ES_CONSONANTE.test(resultado) && /^ym(i|u|ün)$/.test(forma)) {
      forma = 'i' + forma.slice(1);
    }

    // Regla 3: Inserción de 'y' epentética entre vocal 'a' o 'e' y futuro '-a'
    // Ej: kim + la + a + n -> kimlayan
    if (forma === 'a' && /[ae]$/i.test(resultado)) {
      resultado += 'y';
      segmentos.push({ texto: 'y', tipo: 'enlace' });
    }

    // Regla 4: Vocal epentética 'ü' cuando la base termina en consonante
    // y el sufijo empieza en consonante (evita grupos inadmisibles como kimn, kimrkey, kimke)
    if (ES_CONSONANTE.test(resultado) && EMPIEZA_CONSONANTE.test(forma)) {
      // Excepción: antes de 'y' semivocal en 1ª dual/plural (-yu, -yiñ) tras consonante -> -iyu / -iyiñ
      if (/^y(u|iñ|ngün)$/.test(forma)) {
        forma = 'i' + forma.slice(1);
      } else {
        resultado += 'ü';
        segmentos.push({ texto: 'ü', tipo: 'enlace' });
      }
    }

    resultado += forma;
    segmentos.push({ texto: forma, tipo: 'sufijo', id: part.id });
  }

  return { palabra: resultado, segmentos };
}

const VERBOS_NATURALES = {
  kim: { inf: 'saber', ger: 'sabiendo', part: 'sabido' },
  amul: { inf: 'enviar', ger: 'enviando', part: 'enviado' },
  kume: { inf: 'estar bien', ger: 'estando bien', part: 'mejorado' },
  pewma: { inf: 'soñar', ger: 'soñando', part: 'soñado' },
  nutram: { inf: 'conversar', ger: 'conversando', part: 'conversado' },
  monge: { inf: 'vivir', ger: 'viviendo', part: 'sanado' },
};

export function generarGlosaEspanol(raizObj, particulasOrdenadas) {
  if (!particulasOrdenadas.length) {
    return `${raizObj.raiz}- : ${raizObj.significado}`;
  }

  const formas = new Set(particulasOrdenadas.map((p) => p.forma));
  const persona = particulasOrdenadas.find((p) => p.grupo === 'persona');
  const modo = particulasOrdenadas.find((p) => p.grupo === 'modo');

  const v = VERBOS_NATURALES[raizObj.id] || {
    inf: raizObj.significado.split('/')[0].trim(),
    ger: raizObj.significado.split('/')[0].trim(),
    part: raizObj.significado.split('/')[0].trim(),
  };

  // 1. Encabezado de evidencialidad o modo
  const inicio = [];
  if (formas.has('rke')) inicio.push('Dicen que');
  if (formas.has('li')) inicio.push('Si');

  // 2. Sujeto
  const sujetoMap = {
    n: 'yo',
    ymi: 'tú',
    y: 'él/ella',
    yu: 'nosotros dos',
    ymu: 'ustedes dos',
    yiñ: 'nosotros',
    ymün: 'ustedes',
    yngün: 'ellos',
  };
  const sujeto = persona ? sujetoMap[persona.forma] || persona.glosa.toLowerCase() : modo ? 'yo' : '';
  if (sujeto) inicio.push(sujeto);

  // 3. Negación
  if (formas.has('kil')) {
    inicio.push('¡no');
  } else if (formas.has('la')) {
    inicio.push(formas.has('we') ? 'ya no' : 'no');
  } else if (formas.has('we')) {
    inicio.push('ya');
  }

  // 4. Auxiliares de tiempo, aspecto y dirección
  const nucleo = [];
  if (formas.has('chi')) nucleo.push('voy a');

  if (formas.has('a') && formas.has('fu')) {
    nucleo.push('habría de');
  } else if (formas.has('a')) {
    nucleo.push('va a');
  } else if (formas.has('fu')) {
    nucleo.push('antes');
  }

  if (formas.has('ke')) nucleo.push('soler');
  if (formas.has('pe')) nucleo.push('acabar de');

  if (formas.has('me')) nucleo.push('ir a');
  else if (formas.has('pa')) nucleo.push('venir a');
  else if (formas.has('pu')) nucleo.push('ir allá a');

  // 5. Verbo principal según voz y aspecto continuo
  let accion = v.inf;
  if (formas.has('nge')) {
    accion = `ser ${v.part}`;
  } else if (formas.has('le')) {
    accion = `estar ${v.ger}`;
  }
  nucleo.push(accion);

  // 6. Complementos (objeto, voz aplicativa/reflexiva, reiteración)
  const complementos = [];
  if (formas.has('uw')) complementos.push('mutuamente');
  if (formas.has('lel')) complementos.push('para alguien');
  if (formas.has('ñma')) complementos.push('respecto a alguien');
  if (formas.has('fi') && !formas.has('lel') && !formas.has('ñma')) {
    complementos.push('a alguien');
  }
  if (formas.has('tu')) complementos.push('de nuevo');

  const oracion = [...inicio, ...nucleo, ...complementos].join(' ').replace(/\s+/g, ' ').trim();
  const capitalizada = oracion.charAt(0).toUpperCase() + oracion.slice(1);
  return formas.has('kil') ? `${capitalizada}!` : `${capitalizada}.`;
}

export function convertirGrafemario(texto, destino) {
  if (!texto) return '';
  if (destino === 'unificado') return texto;

  if (destino === 'azumchefe') {
    return texto
      .replace(/tr/g, 'tx').replace(/Tr/g, 'Tx')
      .replace(/ng/g, 'g').replace(/Ng/g, 'G')
      .replace(/d/g, 'z').replace(/D/g, 'Z');
  }

  if (destino === 'raguileo') {
    return texto
      .replace(/ch/g, 'c').replace(/Ch/g, 'C')
      .replace(/tr/g, 'x').replace(/Tr/g, 'X')
      .replace(/ng/g, 'g').replace(/Ng/g, 'G')
      .replace(/ll/g, 'j').replace(/Ll/g, 'J')
      .replace(/ü/g, 'v').replace(/Ü/g, 'V')
      .replace(/d/g, 'z').replace(/D/g, 'Z');
  }

  return texto;
}
