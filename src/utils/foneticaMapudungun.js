/**
 * Adapta texto en Alfabeto Mapuche Unificado para que el sintetizador
 * de voz del navegador no cargue todas las palabras en la última sílaba
 * y aproxime mejor la vocal 'ü' (como la 'u' francesa).
 */

function acentuarNaturalmente(palabra) {
  // Si ya tiene tilde explícita, la respetamos
  if (/[áéíóúÁÉÍÓÚ]/.test(palabra)) return palabra;

  const limpia = palabra.toLowerCase();
  // Palabras muy cortas (monosílabas) no necesitan cambio
  if (limpia.length <= 3) return palabra;

  // En español, las palabras sin tilde terminadas en consonante (excepto n, s)
  // se pronuncian agudas (ej: mapudungun -> mapudungún, kümelekan -> kümelekán).
  // El mapudungun suele tener acentuación grave o nivelada (no golpeada al final).
  const vocales = 'aeiouüAEIOUÜ';
  let indicesVocales = [];

  for (let i = 0; i < palabra.length; i++) {
    if (vocales.includes(palabra[i])) {
      indicesVocales.push(i);
    }
  }

  // Si tiene 2 o más sílabas, marcamos suavemente la penúltima vocal
  // para evitar el golpe agudo artificial del sintetizador español
  if (indicesVocales.length >= 2) {
    const posPenultima = indicesVocales[indicesVocales.length - 2];
    const mapaTilde = {
      a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', ü: 'ú',
      A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Ü: 'Ú',
    };
    const charOriginal = palabra[posPenultima];
    const charAcentuado = mapaTilde[charOriginal] || charOriginal;

    return (
      palabra.slice(0, posPenultima) +
      charAcentuado +
      palabra.slice(posPenultima + 1)
    );
  }

  return palabra;
}

export function adaptarFoneticaMapudungun(texto) {
  if (!texto) return '';

  return texto
    .split(/(\s+|[.,;!?¿¡"“”()])/)
    .map((fragmento) => {
      if (!/[a-zA-ZñÑüÜ]/.test(fragmento)) return fragmento;

      let f = fragmento
        .replace(/ḻ/g, 'l').replace(/Ḻ/g, 'L')
        .replace(/ṉ/g, 'n').replace(/Ṉ/g, 'N')
        .replace(/ṯ/g, 't').replace(/Ṯ/g, 'T');

      // 1. Ajustar acentuación para evitar el efecto agudo del español
      f = acentuarNaturalmente(f);

      // 2. Aproximación de 'ü' (vocal alta central/anterior redondeada, tipo 'u' francesa)
      // Si se usa voz en español, 'ü' sola suena como 'u' posterior;
      // una transición suave 'iu'/'ui' o dejarla lista para motor francés mejora el timbre.
      f = f.replace(/ü/g, 'ü').replace(/Ü/g, 'Ü');

      // 3. Dígrafos mapuche para lectura fluida en TTS
      f = f
        .replace(/ll/gi, 'll')
        .replace(/ng/gi, 'ng')
        .replace(/tr/gi, 'tr');

      return f;
    })
    .join('');
}

export function pronunciarMapudungun(texto, opciones = {}) {
  if (!('speechSynthesis' in window) || !texto) return;

  window.speechSynthesis.cancel();

  const voces = window.speechSynthesis.getVoices();
  const contieneUFrancesa = /[üÜ]/.test(texto);

  // Si la palabra tiene 'ü', intentamos usar una voz francesa si está disponible
  // en el dispositivo (su 'u' es idéntica a la 'ü' mapuche en palabras como 'tuer'),
  // o de lo contrario usamos español de Chile/Latinoamérica con ajuste fonético.
  const vozFrancesa = voces.find((v) => v.lang.startsWith('fr'));
  const vozEspanol =
    voces.find((v) => v.lang === 'es-CL') ||
    voces.find((v) => v.lang.startsWith('es'));

  const textoAdaptado = adaptarFoneticaMapudungun(texto);
  const utterance = new SpeechSynthesisUtterance(textoAdaptado);

  if (contieneUFrancesa && vozFrancesa && opciones.usarVozFrancesaParaU) {
    // En francés, la 'u' sin diéresis suena como la 'ü' mapuche ('tuer')
    utterance.voice = vozFrancesa;
    utterance.lang = vozFrancesa.lang;
    utterance.text = textoAdaptado
      .replace(/[üÜ]/g, 'u')
      .replace(/ñ/g, 'gn')
      .replace(/Ñ/g, 'Gn');
  } else {
    if (vozEspanol) utterance.voice = vozEspanol;
    utterance.lang = 'es-CL';
    // Reemplazo fonético suave para que la voz en español no la lea como 'u' gruesa
    utterance.text = textoAdaptado.replace(/ü/g, 'iu').replace(/Ü/g, 'Iu');
  }

  utterance.rate = opciones.rate || 0.85;
  utterance.pitch = opciones.pitch || 1.0;

  window.speechSynthesis.speak(utterance);
}
