const UNIDADES_MAPU = [
  '',
  'kiñe',
  'epu',
  'küla',
  'meli',
  'kechu',
  'kayu',
  'regle',
  'pura',
  'aylla',
];

const UNIDADES_ES = [
  '',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
];

const ESPECIALES_ES = {
  10: 'diez',
  11: 'once',
  12: 'doce',
  13: 'trece',
  14: 'catorce',
  15: 'quince',
  16: 'dieciséis',
  17: 'diecisiete',
  18: 'dieciocho',
  19: 'diecinueve',
  20: 'veinte',
};

const DECENAS_ES = [
  '',
  'diez',
  'veinte',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
];

const CENTENAS_ES = [
  '',
  'cien',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
];

export function numeroAMapudungun(n) {
  if (n < 1 || n > 9999) return '';
  const partes = [];

  const miles = Math.floor(n / 1000);
  const centenas = Math.floor((n % 1000) / 100);
  const decenas = Math.floor((n % 100) / 10);
  const unidades = n % 10;

  if (miles > 0) {
    partes.push(miles === 1 ? 'warangka' : `${UNIDADES_MAPU[miles]} warangka`);
  }
  if (centenas > 0) {
    partes.push(centenas === 1 ? 'pataka' : `${UNIDADES_MAPU[centenas]} pataka`);
  }
  if (decenas > 0) {
    partes.push(decenas === 1 ? 'mari' : `${UNIDADES_MAPU[decenas]} mari`);
  }
  if (unidades > 0) {
    partes.push(UNIDADES_MAPU[unidades]);
  }

  const texto = partes.join(' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function numeroAEspanol(n) {
  if (n < 1 || n > 9999) return '';
  if (n === 100) return 'Cien';

  const partes = [];
  const miles = Math.floor(n / 1000);
  const centenas = Math.floor((n % 1000) / 100);
  const resto = n % 100;

  if (miles > 0) {
    partes.push(miles === 1 ? 'mil' : `${UNIDADES_ES[miles]} mil`);
  }
  if (centenas > 0) {
    partes.push(centenas === 1 && resto > 0 ? 'ciento' : CENTENAS_ES[centenas]);
  }
  if (resto > 0) {
    if (ESPECIALES_ES[resto]) {
      partes.push(ESPECIALES_ES[resto]);
    } else if (resto < 10) {
      partes.push(UNIDADES_ES[resto]);
    } else if (resto > 20 && resto < 30) {
      const VEINTIS = {
        21: 'veintiuno', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro',
        25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete', 28: 'veintiocho', 29: 'veintinueve',
      };
      partes.push(VEINTIS[resto]);
    }
    } else {
      const d = Math.floor(resto / 10);
      const u = resto % 10;
      partes.push(u === 0 ? DECENAS_ES[d] : `${DECENAS_ES[d]} y ${UNIDADES_ES[u]}`);
    }
  }

  const texto = partes.join(' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
