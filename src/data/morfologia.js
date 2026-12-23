export const RAICES = [
  { id: 'kim', raiz: 'kim', significado: 'saber / conocer', infinitivo: 'kimün', tipo: 'estado' },
  { id: 'amul', raiz: 'amul', significado: 'hacer ir / enviar', infinitivo: 'amulün', tipo: 'movimiento' },
  { id: 'kume', raiz: 'küme', significado: 'estar bien / ser bueno', infinitivo: 'kümelen', tipo: 'estado' },
  { id: 'pewma', raiz: 'pewma', significado: 'soñar', infinitivo: 'pewman', tipo: 'movimiento' },
  { id: 'nutram', raiz: 'nütram', significado: 'conversar / narrar', infinitivo: 'nütramün', tipo: 'movimiento' },
  { id: 'monge', raiz: 'monge', significado: 'vivir / sanarse', infinitivo: 'mongen', tipo: 'estado' },
];

export const PARTICULAS = [
  // Casillero 1: Voz / Interacción
  { id: 'uw', forma: 'uw', grupo: 'voz', categoria: 'Voz', funcion: 'Reflexivo / recíproco ("a sí mismo / mutuamente")', glosa: 'a sí mismo', orden: 1 },
  { id: 'nge', forma: 'nge', grupo: 'voz', categoria: 'Voz', funcion: 'Voz pasiva / impersonal ("ser... / me-te-se...")', glosa: 'ser/pasivo', orden: 1 },

  // Casillero 2: Reiterativo y Dirección
  { id: 'tu', forma: 'tu', grupo: 'aspecto_dir', categoria: 'Aspecto', funcion: 'Reiterativo / de regreso ("de nuevo / volver a")', glosa: 'de nuevo', orden: 2 },
  { id: 'pa', forma: 'pa', grupo: 'direccion', categoria: 'Dirección', funcion: 'Cislocativo: hacia aquí ("venir a...")', glosa: 'aquí', orden: 3 },
  { id: 'pu', forma: 'pu', grupo: 'direccion', categoria: 'Dirección', funcion: 'Translocativo: hacia allá ("ir a...")', glosa: 'allá', orden: 3 },
  { id: 'me', forma: 'me', grupo: 'direccion', categoria: 'Dirección', funcion: 'Andativo: ir allá y regresar', glosa: 'ir a', orden: 3 },

  // Casillero 3: Aspecto durativo / habitual / reciente
  { id: 'ke', forma: 'ke', grupo: 'aspecto', categoria: 'Aspecto', funcion: 'Habitual ("soler / siempre")', glosa: 'habitualmente', orden: 4 },
  { id: 'pe', forma: 'pe', grupo: 'aspecto', categoria: 'Aspecto', funcion: 'Pasado reciente ("recién")', glosa: 'recién', orden: 4 },
  { id: 'we', forma: 'we', grupo: 'aspecto', categoria: 'Aspecto', funcion: 'Cesativo / cambio ("ya / ya no")', glosa: 'ya', orden: 4 },

  // Casillero 4: Evidencialidad
  { id: 'rke', forma: 'rke', grupo: 'evidencial', categoria: 'Evidencial', funcion: 'Reportativo / sorpresa ("dicen que / ¡resulta que!")', glosa: '(dicen/resulta que)', orden: 5 },

  // Casillero 5: Negación (modo real)
  { id: 'la', forma: 'la', grupo: 'negacion', categoria: 'Negación', funcion: 'Negación ("no")', glosa: 'no', orden: 6 },

  // Casillero 6: Tiempo (Futuro vs. Implicatura rota/Pasado)
  { id: 'a', forma: 'a', grupo: 'tiempo', categoria: 'Tiempo', funcion: 'Futuro ("va a...")', glosa: 'futuro', orden: 7 },
  { id: 'fu', forma: 'fu', grupo: 'tiempo', categoria: 'Tiempo', funcion: 'Pasado / contraexpectación ("antes / había...")', glosa: 'antes/pasado', orden: 7 },

  // Casillero 7: Objeto directo 3ª persona
  { id: 'fi', forma: 'fi', grupo: 'objeto', categoria: 'Objeto', funcion: 'Objeto 3ª persona ("lo / la / los / las")', glosa: 'lo/la', orden: 8 },

  // Casillero 8: Persona y Número (Singular, Dual y Plural)
  { id: 'n', forma: 'n', grupo: 'persona', categoria: 'Persona', funcion: '1ª sing. ("Yo")', glosa: 'Yo', orden: 9 },
  { id: 'ymi', forma: 'ymi', grupo: 'persona', categoria: 'Persona', funcion: '2ª sing. ("Tú")', glosa: 'Tú', orden: 9 },
  { id: 'y', forma: 'y', grupo: 'persona', categoria: 'Persona', funcion: '3ª sing. ("Él / Ella")', glosa: 'Él/Ella', orden: 9 },
  { id: 'yu', forma: 'yu', grupo: 'persona', categoria: 'Persona', funcion: '1ª dual ("Nosotros/as dos")', glosa: 'Nosotros/as (2)', orden: 9 },
  { id: 'ymu', forma: 'ymu', grupo: 'persona', categoria: 'Persona', funcion: '2ª dual ("Ustedes dos")', glosa: 'Ustedes (2)', orden: 9 },
  { id: 'yiñ', forma: 'yiñ', grupo: 'persona', categoria: 'Persona', funcion: '1ª plural ("Nosotros/as")', glosa: 'Nosotros/as (pl.)', orden: 9 },
  { id: 'ymün', forma: 'ymün', grupo: 'persona', categoria: 'Persona', funcion: '2ª plural ("Ustedes")', glosa: 'Ustedes (pl.)', orden: 9 },
  { id: 'yngün', forma: 'yngün', grupo: 'persona', categoria: 'Persona', funcion: '3ª plural ("Ellos / Ellas")', glosa: 'Ellos/as (pl.)', orden: 9 },

    {
    id: 'lel',
    forma: '-lel',
    categoria: 'Voz',
    orden: 1,
    significado: 'Indirectizante / aplicativo (hacer algo para o en beneficio de otro)',
    ejemplo: 'kim-lel-fi-n (dar a conocer / enseñar a alguien)',
  },
  {
    id: 'nma',
    forma: '-ñma',
    categoria: 'Voz',
    orden: 1,
    significado: 'Indirectizante posesivo / malefactivo (hacer algo respecto a o en perjuicio de otro)',
    ejemplo: 'kim-ñma-fi-n (saberle algo a alguien)',
  },

    {
    id: 'le',
    forma: '-le',
    categoria: 'Aspecto',
    orden: 3,
    significado: 'Estative / continuo tras vocal (estar realizando la acción)',
    ejemplo: 'amu-le-n (estoy yendo)',
  },
  {
    id: 'li',
    forma: '-li',
    categoria: 'Modo',
    orden: 7,
    significado: 'Condicional / optativo 1ª sing. («si voy / cuando vaya»)',
    ejemplo: 'amu-li (si voy / cuando vaya)',
  },
  {
    id: 'chi',
    forma: '-chi',
    categoria: 'Modo',
    orden: 7,
    significado: 'Imperativo / volitivo 1ª sing. («¡voy no más! / que yo haga»)',
    ejemplo: 'amu-chi (¡me voy no más!)',
  },
  {
    id: 'kil',
    forma: '-kil',
    categoria: 'Negación',
    orden: 5,
    significado: 'Negación imperativa / prohibitiva («¡no hagas!»)',
    ejemplo: 'amu-kil-nge (¡no te vayas!) / amu-kil-i (no me voy)',
  },

];
