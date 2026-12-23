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

export function generarGlosaEspanol(raizObj, particulasOrdenadas) {
  if (!particulasOrdenadas.length) {
    return `${raizObj.raiz}: ${raizObj.significado}`;
  }

  const formas = new Set(particulasOrdenadas.map((p) => p.forma));
  const persona = particulasOrdenadas.find((p) => p.grupo === 'persona');
  const modo = particulasOrdenadas.find((p) => p.grupo === 'modo');

  const partes = [];
  if (persona) partes.push(persona.glosa);
  else if (modo) partes.push('Yo');

  if (formas.has('kil')) partes.push('[prohibitivo: ¡no!]');
  else if (formas.has('la')) partes.push(formas.has('we') ? 'ya no' : 'no');
  else if (formas.has('we')) partes.push('ya');

  if (formas.has('li')) partes.push('[optativo: si / cuando]');
  if (formas.has('chi')) partes.push('[volitivo: ¡haré no más!]');
  if (formas.has('rke')) partes.push('[dicen / resulta que]');
  if (formas.has('ke')) partes.push('suele(n)');
  if (formas.has('pe')) partes.push('recién');
  if (formas.has('le')) partes.push('estar ...-ndo');

  if (formas.has('a') && formas.has('fu')) partes.push('[condicional: -ría]');
  else if (formas.has('a')) partes.push('[futuro: va a]');
  else if (formas.has('fu')) partes.push('[pasado/antes]');

  if (formas.has('me')) partes.push('ir a');
  if (formas.has('pa')) partes.push('venir a');
  if (formas.has('pu')) partes.push('ir allá a');

  partes.push(`«${raizObj.significado}»`);

  if (formas.has('fi')) partes.push('(a él/ella/ellos)');
  if (formas.has('uw')) partes.push('(a sí mismo / mutuamente)');
  if (formas.has('nge')) partes.push('(voz pasiva: ser/me/te/se)');
  if (formas.has('lel')) partes.push('(para / en beneficio de otro)');
  if (formas.has('ñma')) partes.push('(a / respecto a otro)');
  if (formas.has('tu')) partes.push('de nuevo');

  return partes.join(' ');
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
