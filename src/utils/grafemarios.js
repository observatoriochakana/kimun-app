// Motor de conversión entre Azümchefe, Unificado y Raguileo
export function convertirGrafemario(texto, origen, destino) {
  if (!texto) return '';
  if (origen === destino) return texto;

  // 1. Normalizar todo a un formato interno común (basado en Unificado)
  let base = texto;

  if (origen === 'azumchefe') {
    base = base
      .replace(/tx/g, 'tr').replace(/Tx/g, 'Tr').replace(/TX/g, 'TR')
      .replace(/q/g, 'ng').replace(/Q/g, 'Ng')
      .replace(/g/g, 'ü').replace(/G/g, 'Ü')
      .replace(/lh/g, 'ḻ').replace(/Lh/g, 'Ḻ')
      .replace(/nh/g, 'ṉ').replace(/Nh/g, 'Ṉ')
      .replace(/th/g, 'ṯ').replace(/Th/g, 'Ṯ')
      .replace(/sh/g, 's').replace(/Sh/g, 'S');
  } else if (origen === 'raguileo') {
    base = base
      .replace(/x/g, 'tr').replace(/X/g, 'Tr')
      .replace(/g/g, 'ng').replace(/G/g, 'Ng')
      .replace(/v/g, 'ü').replace(/V/g, 'Ü')
      .replace(/b/g, 'ḻ').replace(/B/g, 'Ḻ')
      .replace(/h/g, 'ṉ').replace(/H/g, 'Ṉ')
      .replace(/j/g, 'ṯ').replace(/J/g, 'Ṯ')
      .replace(/z/g, 'd').replace(/Z/g, 'D')
      .replace(/c/g, 'ch').replace(/C/g, 'Ch')
      .replace(/q/g, 'll').replace(/Q/g, 'Ll');
  }

  // 2. Convertir desde la base Unificada hacia el destino elegido
  if (destino === 'unificado') {
    return base;
  }

  if (destino === 'azumchefe') {
    return base
      .replace(/tr/g, 'tx').replace(/Tr/g, 'Tx').replace(/TR/g, 'TX')
      .replace(/ng/g, 'q').replace(/Ng/g, 'Q').replace(/NG/g, 'Q')
      .replace(/ü/g, 'g').replace(/Ü/g, 'G')
      .replace(/ḻ/g, 'lh').replace(/Ḻ/g, 'Lh')
      .replace(/ṉ/g, 'nh').replace(/Ṉ/g, 'Nh')
      .replace(/ṯ/g, 'th').replace(/Ṯ/g, 'Th');
  }

  if (destino === 'raguileo') {
    return base
      .replace(/tr/g, 'x').replace(/Tr/g, 'X').replace(/TR/g, 'X')
      .replace(/ng/g, 'g').replace(/Ng/g, 'G').replace(/NG/g, 'G')
      .replace(/ü/g, 'v').replace(/Ü/g, 'V')
      .replace(/ḻ/g, 'b').replace(/Ḻ/g, 'B')
      .replace(/ṉ/g, 'h').replace(/Ṉ/g, 'H')
      .replace(/ṯ/g, 'j').replace(/Ṯ/g, 'J')
      .replace(/ch/g, 'c').replace(/Ch/g, 'C').replace(/CH/g, 'C')
      .replace(/ll/g, 'q').replace(/Ll/g, 'Q').replace(/LL/g, 'Q')
      .replace(/d/g, 'z').replace(/D/g, 'Z');
  }

  return base;
}

export const EJEMPLOS_RAPIDOS = [
  { label: 'Mari mari kom pu che', desc: 'Saludo general a todos' },
  { label: 'Chaltumay peñi', desc: 'Muchas gracias hermano' },
  { label: 'Küme antü nieaymi', desc: 'Que tengas buen día' },
  { label: 'Ngünechen', desc: 'Creador / Fuerza espiritual' },
];
