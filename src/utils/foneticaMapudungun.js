/**
 * Motor fonético y prosódico del mapudungun
 * Basado en las reglas de acentuación de Fernando Zúñiga (2006, pp. 63-65)
 * y articulación de la sexta vocal 'ü' (tipo 'u' francesa).
 */

const VOCALES = 'aeiouüAEIOUÜ';
const MAPA_TILDE = {
  a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', ü: 'ú',
  A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Ü: 'Ú',
};

function ponerTildeEnIndice(palabra, idxVocal) {
  if (idxVocal < 0 || idxVocal >= palabra.length) return palabra;
  const char = palabra[idxVocal];
  const acentuado = MAPA_TILDE[char] || char;
  return palabra.slice(0, idxVocal) + acentuado + palabra.slice(idxVocal + 1);
}

/**
 * Segmenta aproximadamente las vocales núcleo de cada sílaba
 * e identifica si la sílaba termina cerrada (consonante o semivocal w/y).
 */
function analizarSilabas(palabra) {
  const silabas = [];
  let i = 0;

  while (i < palabra.length) {
    if (VOCALES.includes(palabra[i])) {
      const idxVocal = i;
      // Verificar qué sigue después de esta vocal
      const sig1 = palabra[i + 1] || '';
      const sig2 = palabra[i + 2] || '';

      // Si no hay más letras, la sílaba es abierta al final (ej: ru-ka)
      if (!sig1) {
        silabas.push({ idxVocal, cerrada: false });
        break;
      }

      // Si la siguiente letra es vocal, esta sílaba es abierta
      if (VOCALES.includes(sig1)) {
        silabas.push({ idxVocal, cerrada: false });
        i++;
        continue;
      }

      // Manejo de dígrafos consonánticos mapuche (ch, tr, ng, ll, lh, nh, sh)
      const par = (sig1 + sig2).toLowerCase();
      const esDigrafo = ['ch', 'tr', 'ng', 'll', 'lh', 'nh', 'sh'].includes(par);

      if (esDigrafo) {
        const trasDigrafo = palabra[i + 3] || '';
        // Si después del dígrafo viene vocal, el dígrafo inicia la siguiente sílaba -> sílaba actual ABIERTA
        if (trasDigrafo && VOCALES.includes(trasDigrafo)) {
          silabas.push({ idxVocal, cerrada: false });
          i += 3;
        } else {
          // El dígrafo cierra la sílaba (ej: iñ-chiñ, mañ-ke) -> CERRADA
          silabas.push({ idxVocal, cerrada: true });
          i += 3;
        }
      } else {
        // Consonante simple o semivocal (w, y)
        if (!sig2) {
          // Termina palabra en consonante/semivocal (ej: ku-ram, kü-daw) -> CERRADA
          silabas.push({ idxVocal, cerrada: true });
          break;
        } else if (VOCALES.includes(sig2)) {
          // Consonante entre dos vocales pasa a la sílaba siguiente (ej: fe-le-n) -> ABIERTA
          silabas.push({ idxVocal, cerrada: false });
          i += 2;
        } else {
          // Dos consonantes seguidas: la primera cierra esta sílaba (ej: mañ-ke, kof-ke) -> CERRADA
          silabas.push({ idxVocal, cerrada: true });
          i += 2;
        }
      }
    } else {
      i++;
    }
  }

  return silabas;
}

function acentuarSegunProsodia(palabra) {
  // Si ya trae tilde explícita, respetarla
  if (/[áéíóúÁÉÍÓÚ]/.test(palabra)) return palabra;

  // Limpiar interdentales subpuntuadas para que el TTS no las corte
  let limpia = palabra
    .replace(/ḻ/g, 'l').replace(/Ḻ/g, 'L')
    .replace(/ṉ/g, 'n').replace(/Ṉ/g, 'N')
    .replace(/ṯ/g, 't').replace(/Ṯ/g, 'T');

  const silabas = analizarSilabas(limpia);
  const n = silabas.length;

  // Monosílabos no llevan tilde
  if (n <= 1) return limpia;

  // Regla especial Zúñiga (p. 64): el morfema verbal -fi atrae el acento principal
  // Ej: lelifimu -> lelífimu, kimfiñ -> kimfíñ
  const matchFi = limpia.match(/fi(?=(ñ|yu|yiñ|mi|mu|mün|y|e|a|fu|$))/i);
  if (matchFi && matchFi.index > 0) {
    const idxVocalFi = matchFi.index + 1; // la 'i' de 'fi'
    return ponerTildeEnIndice(limpia, idxVocalFi);
  }

  const ultima = silabas[n - 1];
  const penultima = silabas[n - 2];

  // Caso A: Palabras de 2 sílabas (disílabos)
  if (n === 2) {
    // Si una es cerrada y la otra abierta, la cerrada atrae el acento
    if (penultima.cerrada && !ultima.cerrada) {
      return ponerTildeEnIndice(limpia, penultima.idxVocal); // ej: máñke, kófke, léwfü
    }
    if (!penultima.cerrada && ultima.cerrada) {
      return ponerTildeEnIndice(limpia, ultima.idxVocal); // ej: kurám, küdáw
    }
    // Si ambas son abiertas (ruka) o ambas cerradas (traltral),
    // en disílabos cerrados tiende a la última, en abiertos la dejamos grave natural
    if (penultima.cerrada && ultima.cerrada) {
      return ponerTildeEnIndice(limpia, ultima.idxVocal); // ej: iñchíñ, traltrál
    }
    return ponerTildeEnIndice(limpia, penultima.idxVocal);
  }

  // Caso B: Polisílabos (3 o más sílabas)
  // Si la última sílaba es cerrada, atrae el acento (ej: machitún, kullumtún)
  if (ultima.cerrada) {
    return ponerTildeEnIndice(limpia, ultima.idxVocal);
  }

  // Si la última es abierta, el acento recae en la penúltima (ej: femngéchi, kümelékan -> kümelékan)
  return ponerTildeEnIndice(limpia, penultima.idxVocal);
}

export function adaptarFoneticaMapudungun(texto) {
  if (!texto) return '';

  return texto
    .split(/(\s+|[.,;!?¿¡"“”()])/)
    .map((fragmento) => {
      if (!/[a-zA-ZñÑüÜḻḺṉṈṯṮ]/.test(fragmento)) return fragmento;
      return acentuarSegunProsodia(fragmento);
    })
    .join('');
}

const STORAGE_SILENCIO = 'kimun_modo_silencioso';

export function obtenerModoSilencioso() {
  try {
    return localStorage.getItem(STORAGE_SILENCIO) === '1';
  } catch {
    return false;
  }
}

export function establecerModoSilencioso(activo) {
  try {
    localStorage.setItem(STORAGE_SILENCIO, activo ? '1' : '0');
  } catch {}
  if (activo && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function pronunciarMapudungun(texto, opciones = {}) {
  
  // Solo permite pronunciación sintetizada en el módulo de Dictado (Wirin)
  if (!opciones.esDictado) return;

  if (obtenerModoSilencioso()) return;

  if (!('speechSynthesis' in window) || !texto) return;

  window.speechSynthesis.cancel();

  const voces = window.speechSynthesis.getVoices();
  const contieneUFrancesa = /[üÜ]/.test(texto);

  const vozFrancesa = voces.find((v) => v.lang.startsWith('fr'));
  const vozEspanol =
    voces.find((v) => v.lang === 'es-CL') ||
    voces.find((v) => v.lang.startsWith('es'));

  const textoAdaptado = adaptarFoneticaMapudungun(texto);
  const utterance = new SpeechSynthesisUtterance(textoAdaptado);

  if (contieneUFrancesa && vozFrancesa && opciones.usarVozFrancesaParaU) {
    utterance.voice = vozFrancesa;
    utterance.lang = vozFrancesa.lang;
    // En francés la 'u' suena como 'ü' mapuche ('tuer'), y 'ñ' como 'gn'
    utterance.text = textoAdaptado
      .replace(/[üÜ]/g, 'u')
      .replace(/ñ/g, 'gn')
      .replace(/Ñ/g, 'Gn');
  } else {
    if (vozEspanol) utterance.voice = vozEspanol;
    utterance.lang = 'es-CL';
    // Transición suave para la 'ü' en motor español
    utterance.text = textoAdaptado.replace(/ü/g, 'iu').replace(/Ü/g, 'Iu');
  }

  utterance.rate = opciones.rate || 0.85;
  utterance.pitch = opciones.pitch || 1.0;

  window.speechSynthesis.speak(utterance);
}
