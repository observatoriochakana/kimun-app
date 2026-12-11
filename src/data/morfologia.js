export const RAICES = [
  { id: 'kim', raiz: 'kim', significado: 'saber / conocer', tipo: 'verbo' },
  { id: 'amul', raiz: 'amul', significado: 'hacer ir / avanzar / continuar', tipo: 'verbo' },
  { id: 'küme', raiz: 'küme', significado: 'bueno / bien / estar bien', tipo: 'adjetivo/verbo' },
  { id: 'pewma', raiz: 'pewma', significado: 'soñar / sueño', tipo: 'verbo/sustantivo' },
  { id: 'nütram', raiz: 'nütram', significado: 'conversar / relato', tipo: 'verbo/sustantivo' },
  { id: 'mogele', raiz: 'mogele', significado: 'vivir / estar vivo', tipo: 'verbo' },
];

export const PARTICULAS = [
  { id: 'tu', forma: 'tu', funcion: 'Reiterativo / acción de regreso o toma', orden: 1 },
  { id: 'pa', forma: 'pa', funcion: 'Dirección hacia aquí (cislocativo)', orden: 2 },
  { id: 'pu', forma: 'pu', funcion: 'Dirección hacia allá (translocativo)', orden: 2 },
  { id: 'la', forma: 'la', funcion: 'Negación en modo real ("no")', orden: 3 },
  { id: 'a', forma: 'a', funcion: 'Tiempo futuro ("va a...")', orden: 4 },
  { id: 'fu', forma: 'fu', funcion: 'Ruptura / pasado o acción frustrada', orden: 4 },
  { id: 'n', forma: 'n', funcion: '1ª persona singular ("yo")', orden: 5 },
  { id: 'ymi', forma: 'ymi', funcion: '2ª persona singular ("tú")', orden: 5 },
  { id: 'y', forma: 'y', funcion: '3ª persona singular ("él/ella")', orden: 5 },
  { id: 'yiñ', forma: 'yiñ', funcion: '1ª persona plural ("nosotros/as")', orden: 5 },
];

export const REGLAS_GRAFIA = [
  { de: /ch/gi, a: 'tx', nota: 'En grafemario Azümchefe / Raguileo, "ch" suele escribirse "tx".' },
  { de: /tr/gi, a: 'tx', nota: 'El sonido retroflejo se unifica en "tx".' },
  { de: /ng/gi, a: 'g', nota: 'En Raguileo, el sonido nasal velar "ng" se escribe "g".' },
  { de: /ü/gi, a: 'v', nota: 'En grafemario Raguileo, la sexta vocal "ü" se representa con "v".' },
];
