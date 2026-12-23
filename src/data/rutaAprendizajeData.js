export const ETAPAS_RUTA = [
  {
    id: 'etapa-1',
    numero: 1,
    titulo: 'Chaliwün: Saludos y Cortesía',
    descripcion: 'Aprende a saludar, preguntar cómo están y despedirte con respeto.',
    preguntas: [
      {
        pregunta: '¿Cómo se saluda de manera general («Buenos días / Hola»)?',
        opciones: ['Mari mari', 'Pewkallal', 'Chaltu may', 'Feley tati'],
        correcta: 'Mari mari',
      },
      {
        pregunta: 'Si alguien te dice «¿Chumleymi am?», ¿qué significa?',
        opciones: ['¿Cómo estás?', '¿De dónde vienes?', '¿Qué quieres?', '¿Tienes hambre?'],
        correcta: '¿Cómo estás?',
      },
      {
        pregunta: '¿Cómo respondes «Estoy bien» en Mapudungun?',
        opciones: ['Kümelkülen', 'Wedalkülen', 'Ngüñün', 'Wütren'],
        correcta: 'Kümelkülen',
      },
      {
        pregunta: '¿Cómo devuelves la pregunta diciendo «¿Y tú?»?',
        opciones: ['¿Eymi kay?', 'Iñche kafey', 'Felepe may', 'Chem dungu'],
        correcta: '¿Eymi kay?',
      },
      {
        pregunta: '¿Cómo te despides diciendo «Hasta pronto / Nos vemos»?',
        opciones: ['Pewkallal', 'Mari mari', 'Pun may', 'Fücha kuyfi'],
        correcta: 'Pewkallal',
      },
    ],
  },
  {
    id: 'etapa-2',
    numero: 2,
    titulo: 'Rakin: Números y Colores',
    descripcion: 'Domina los primeros numerales y los colores de la naturaleza.',
    preguntas: [
      {
        pregunta: '¿Qué número es «Kechu»?',
        opciones: ['5', '3', '7', '10'],
        correcta: '5',
      },
      {
        pregunta: '¿Cómo se dice «10» en Mapudungun?',
        opciones: ['Mari', 'Kiñe', 'Epu', 'Pataka'],
        correcta: 'Mari',
      },
      {
        pregunta: '¿Qué color es «Kallfü» (el color del cielo/wenu)?',
        opciones: ['Azul', 'Rojo', 'Verde', 'Blanco'],
        correcta: 'Azul',
      },
      {
        pregunta: '¿Cómo se dice «Rojo» en Alfabeto Unificado?',
        opciones: ['Kelü', 'Karü', 'Kurü', 'Chod'],
        correcta: 'Kelü',
      },
      {
        pregunta: '¿Cómo se dice «23» siguiendo la regla posicional?',
        opciones: ['Epu mari küla', 'Küla mari epu', 'Mari epu küla', 'Epu pataka küla'],
        correcta: 'Epu mari küla',
      },
    ],
  },
  {
    id: 'etapa-3',
    numero: 3,
    titulo: 'Pu Che y Mapu: Familia y Naturaleza',
    descripcion: 'Vocabulario esencial de los vínculos familiares y elementos vitales.',
    preguntas: [
      {
        pregunta: '¿Cómo llama un hombre a su hermano (o amigo cercano)?',
        opciones: ['Peñi', 'Lamngen', 'Chaw', 'Ñuke'],
        correcta: 'Peñi',
      },
      {
        pregunta: '¿Qué significa «Ko»?',
        opciones: ['Agua', 'Fuego', 'Tierra', 'Sol'],
        correcta: 'Agua',
      },
      {
        pregunta: '¿Cómo se dice «Madre» en Mapudungun?',
        opciones: ['Ñuke', 'Chaw', 'Papay', 'Kuse'],
        correcta: 'Ñuke',
      },
      {
        pregunta: '¿Qué significa «Antü»?',
        opciones: ['Sol / Día', 'Luna / Mes', 'Estrella', 'Viento'],
        correcta: 'Sol / Día',
      },
      {
        pregunta: '¿Qué significa «Ñuke Mapu»?',
        opciones: ['Madre Tierra', 'Agua limpia', 'Cielo azul', 'Fuego sagrado'],
        correcta: 'Madre Tierra',
      },
    ],
  },
  {
    id: 'etapa-4',
    numero: 4,
    titulo: 'Adjetivos y Orden Nominal',
    descripcion: 'Aprende a calificar sustantivos respetando el orden gramatical mapuche.',
    preguntas: [
      {
        pregunta: 'En Mapudungun, ¿dónde va el adjetivo respecto al sustantivo?',
        opciones: ['Antes del sustantivo', 'Después del sustantivo', 'Al final de la oración', 'Siempre con -mew'],
        correcta: 'Antes del sustantivo',
      },
      {
        pregunta: '¿Cómo se dice «Perro grande» («fütra» + «trewa»)?',
        opciones: ['Fütra trewa', 'Trewa fütra', 'Pichi trewa', 'Trewa pichi'],
        correcta: 'Fütra trewa',
      },
      {
        pregunta: '¿Qué significa «Küme»?',
        opciones: ['Bueno / Bien', 'Malo', 'Frío', 'Lejos'],
        correcta: 'Bueno / Bien',
      },
      {
        pregunta: '¿Cómo se pluraliza un sustantivo animado como «domo» (mujer)?',
        opciones: ['Pu domo', 'Domo pu', 'Kümeke domo', 'Domo-ke'],
        correcta: 'Pu domo',
      },
      {
        pregunta: '¿Qué significa «Kochü»?',
        opciones: ['Dulce', 'Salado / Ácido', 'Amargo', 'Picante'],
        correcta: 'Dulce',
      },
    ],
  },
  {
    id: 'etapa-5',
    numero: 5,
    titulo: 'Verbos y Tiempos Básicos',
    descripcion: 'Conjuga acciones cotidianas en presente, pasado (-fu-) y futuro (-a-).',
    preguntas: [
      {
        pregunta: '¿Qué significa «Kimün»?',
        opciones: ['Saber / Conocer', 'Comer', 'Dormir', 'Correr'],
        correcta: 'Saber / Conocer',
      },
      {
        pregunta: '¿Qué indica la partícula «-fu-» en un verbo como «amufun»?',
        opciones: ['Pasado (fui)', 'Futuro (iré)', 'Negación (no voy)', 'Pregunta'],
        correcta: 'Pasado (fui)',
      },
      {
        pregunta: '¿Cómo se dice «Yo iré» usando la partícula de futuro «-a-»?',
        opciones: ['Amuan', 'Amufun', 'Amulan', 'Amuken'],
        correcta: 'Amuan',
      },
      {
        pregunta: '¿Qué partícula niega un verbo en modo real (ej. «kimlan»)?',
        opciones: ['-la-', '-ke-', '-rke-', '-pa-'],
        correcta: '-la-',
      },
      {
        pregunta: '¿Qué significa «Matetun»?',
        opciones: ['Tomar mate', 'Comer pan', 'Hacer fuego', 'Caminar lejos'],
        correcta: 'Tomar mate',
      },
    ],
  },
  {
    id: 'etapa-6',
    numero: 6,
    titulo: 'Maestría: Modo Condicional y Partículas',
    descripcion: 'Domina expresiones avanzadas de la Guía Paillafilu (-li-, -fuli-, -rke-).',
    preguntas: [
      {
        pregunta: '¿Cómo se dice «Si voy» usando el modo optativo «-li»?',
        opciones: ['Amuli', 'Amuan', 'Amufun', 'Amuchi'],
        correcta: 'Amuli',
      },
      {
        pregunta: '¿Qué expresa la partícula «-rke-» en «Akurkeymi»?',
        opciones: ['Sorpresa o información no presenciada', 'Futuro lejano', 'Orden directa', 'Pluralidad'],
        correcta: 'Sorpresa o información no presenciada',
      },
      {
        pregunta: '¿Qué indica el direccional «-pa-» en «Pepan»?',
        opciones: ['Movimiento hacia acá (vine a ver)', 'Movimiento hacia allá', 'Repetición', 'Reciprocidad'],
        correcta: 'Movimiento hacia acá (vine a ver)',
      },
      {
        pregunta: '¿Cómo se dice «¡No te vayas!» con negación prohibitiva «-kil-»?',
        opciones: ['Amukilnge', 'Amulaymi', 'Amunolmi', 'Amukili'],
        correcta: 'Amukilnge',
      },
      {
        pregunta: '¿Qué indica la partícula recíproca «-wi-» en «Ayüwiyu»?',
        opciones: ['Nos queremos mutuamente (nosotros dos)', 'Yo te quiero', 'Él me quiere', 'No nos queremos'],
        correcta: 'Nos queremos mutuamente (nosotros dos)',
      },
    ],
  },
];
