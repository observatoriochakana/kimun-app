import { RAICES, PARTICULAS } from '../data/morfologia';

export function analizarPalabraMapudungun(palabraCruda) {
  const limpia = String(palabraCruda || '')
    .trim()
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"]/g, '');

  if (limpia.length < 3) return null;

  // 1. Buscar la raíz más larga que coincida al inicio (de las raíces conocidas o inferidas)
  const raicesOrdenadas = [...RAICES].sort((a, b) => b.raiz.length - a.raiz.length);
  let raizEncontrada = raicesOrdenadas.find((r) => limpia.startsWith(r.raiz.toLowerCase()));

  let resto = '';
  let raizObj = null;

  if (raizEncontrada) {
    raizObj = raizEncontrada;
    resto = limpia.slice(raizEncontrada.raiz.length);
  } else {
    // Inferencia automática de raíz si el usuario escribe otro verbo del diccionario (ej. treka-, dungu-, allkütu-)
    const matchRaiz = limpia.match(/^([a-zñü]{2,9}?)(ü?(?:uw|nge|lel|ñma|me|pa|pu|ke|pe|le|küle|rke|la|kil|we|a|fu|fi|li|chi|n|ñ|ymi|imi|y|i|yu|iyu|ymu|imu|yiñ|iyiñ|ymün|imün|yngün|ingün))/);
    if (!matchRaiz) return null;
    raizObj = {
      id: 'inferida',
      raiz: matchRaiz[1],
      significado: 'raíz verbal detectada',
    };
    resto = limpia.slice(matchRaiz[1].length);
  }

  // 2. Desarmar sufijos de izquierda a derecha respetando enlaces morfofonémicos ('ü', 'y') y alomorfos ('imi' -> 'ymi', 'ñ' -> 'n')
  const piezas = [{ texto: raizObj.raiz, tipo: 'raiz', etiqueta: 'Raíz (Folil)', detalle: raizObj.significado }];
  const particulasDetectadas = [];

  // Ordenar partículas de mayor a menor longitud para evitar coincidencias parciales (ej. 'ymi' antes de 'y')
  const particulasOrdenadas = [...PARTICULAS].sort((a, b) => b.forma.length - a.forma.length);

  let seguridad = 0;
  while (resto.length > 0 && seguridad < 15) {
    seguridad++;

    // Detectar vocal o semivocal de enlace ('ü' tras consonante o 'y' antes de '-a')
    if (resto.startsWith('ü') && resto.length > 1) {
      piezas.push({ texto: 'ü', tipo: 'enlace', etiqueta: 'Enlace', detalle: 'Vocal epentética de unión' });
      resto = resto.slice(1);
      continue;
    }
    if (resto.startsWith('ya') && piezas[piezas.length - 1]?.texto.match(/[ae]$/)) {
      piezas.push({ texto: 'y', tipo: 'enlace', etiqueta: 'Enlace', detalle: 'Semivocal epentética antes de futuro -a' });
      resto = resto.slice(1);
      continue;
    }

    // Buscar coincidencia directa o alomorfo
    let encontrada = particulasOrdenadas.find((p) => resto.startsWith(p.forma));

    // Alomorfo de 2ª y 1ª/3ª tras consonante: imi->ymi, imu->ymu, imün->ymün, iyu->yu, iyiñ->yiñ, ingün->yngün, i->y
    if (!encontrada) {
      const mapaAlomorfos = {
        imün: 'ymün',
        iyiñ: 'yiñ',
        ingün: 'yngün',
        imi: 'ymi',
        imu: 'ymu',
        iyu: 'yu',
      };
      for (const [alo, base] of Object.entries(mapaAlomorfos)) {
        if (resto.startsWith(alo)) {
          encontrada = particulasOrdenadas.find((p) => p.forma === base);
          if (encontrada) {
            piezas.push({
              texto: alo,
              tipo: 'sufijo',
              etiqueta: encontrada.categoria,
              detalle: `${encontrada.funcion} (alomorfo de -${base})`,
            });
            particulasDetectadas.push(encontrada);
            resto = resto.slice(alo.length);
            break;
          }
        }
      }
      if (encontrada) continue;
    }

    // Alomorfo -fiñ (-fi + -n)
    if (!encontrada && resto === 'ñ' && particulasDetectadas.some((p) => p.forma === 'fi')) {
      encontrada = particulasOrdenadas.find((p) => p.forma === 'n');
      if (encontrada) {
        piezas.push({
          texto: 'ñ',
          tipo: 'sufijo',
          etiqueta: encontrada.categoria,
          detalle: `${encontrada.funcion} (fusión -fi + -n)`,
        });
        particulasDetectadas.push(encontrada);
        resto = '';
        continue;
      }
    }

    // Alomorfo -i (3ª persona tras consonante, ej. kim-i)
    if (!encontrada && resto === 'i') {
      encontrada = particulasOrdenadas.find((p) => p.forma === 'y');
      if (encontrada) {
        piezas.push({
          texto: 'i',
          tipo: 'sufijo',
          etiqueta: encontrada.categoria,
          detalle: `${encontrada.funcion} (alomorfo de -y)`,
        });
        particulasDetectadas.push(encontrada);
        resto = '';
        continue;
      }
    }

    if (encontrada) {
      piezas.push({
        texto: encontrada.forma,
        tipo: 'sufijo',
        etiqueta: encontrada.categoria,
        detalle: encontrada.funcion,
      });
      particulasDetectadas.push(encontrada);
      resto = resto.slice(encontrada.forma.length);
    } else {
      // Fragmento final no catalogado
      piezas.push({
        texto: resto,
        tipo: 'desconocido',
        etiqueta: 'Segmento',
        detalle: 'Terminación o variante dialectal',
      });
      break;
    }
  }

  return {
    palabraOriginal: limpia,
    raiz: raizObj,
    piezas,
    particulasDetectadas,
  };
}
