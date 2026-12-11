export const ESCENARIOS_PENTUKUN = [
  {
    id: 'peni',
    titulo: 'Saludo entre Peñi (Hombres)',
    subtitulo: 'Protocolo fraterno y consulta familiar',
    interlocutor: 'Peñi (Hermano)',
    pasos: [
      {
        id: 'p1',
        preguntaMapu: 'Mari mari peñi. ¿Chumleymi am?',
        preguntaEs: 'Buenos días/tardes hermano. ¿Cómo estás?',
        opciones: [
          {
            textoMapu: 'Mari mari peñi, kümelekan. Eymi kay, ¿chumleymi?',
            textoEs: 'Hola hermano, estoy bien. ¿Y tú, cómo estás?',
            esAdecuada: true,
            feedback: '¡Excelente! En el Pentukun siempre se responde el estado y se devuelve la pregunta con «eymi kay».',
          },
          {
            textoMapu: 'Chaltu may.',
            textoEs: 'Gracias.',
            esAdecuada: false,
            feedback: '«Chaltu» significa gracias, pero en el Pentukun corresponde saludar de vuelta y preguntar cómo está el otro.',
          },
          {
            textoMapu: 'Pewkallal peñi.',
            textoEs: 'Hasta luego hermano.',
            esAdecuada: false,
            feedback: '«Pewkallal» es despedida, no saludo inicial.',
          },
        ],
      },
      {
        id: 'p2',
        preguntaMapu: 'Kümelekan ka. ¿Chew küpaymi eymi?',
        preguntaEs: 'Estoy bien también. ¿De dónde vienes tú?',
        opciones: [
          {
            textoMapu: 'Iñche Ngulu Mapu mew küpan, tañi lof mew.',
            textoEs: 'Yo vengo de Ngulu Mapu (lado oeste), de mi comunidad.',
            esAdecuada: true,
            feedback: '¡Muy bien! Indicar el territorio o lof de origen («... mew küpan») es central en la presentación mapuche.',
          },
          {
            textoMapu: 'Kimlan mapudungun.',
            textoEs: 'No sé mapudungun.',
            esAdecuada: false,
            feedback: 'La pregunta «¿Chew küpaymi?» consulta por tu lugar de procedencia.',
          },
        ],
      },
      {
        id: 'p3',
        preguntaMapu: '¡Küme dungu! ¿Chumley tami pu che, tami ñuke, tami chaw?',
        preguntaEs: '¡Qué buena noticia! ¿Cómo está tu gente, tu madre, tu padre?',
        opciones: [
          {
            textoMapu: 'Kom kümeleingün may, chaltu tami ramtun mew.',
            textoEs: 'Todos están bien sí, gracias por tu pregunta.',
            esAdecuada: true,
            feedback: '¡Perfecto! «Kom kümeleingün» (todos están bien) honra la consulta por la familia y comunidad.',
          },
          {
            textoMapu: 'Iñche kümelekan.',
            textoEs: 'Yo estoy bien.',
            esAdecuada: false,
            feedback: 'Aquí te preguntaron por «tami pu che» (tu familia/gente), por lo que corresponde responder en plural (-ingün).',
          },
        ],
      },
    ],
  },
  {
    id: 'papay',
    titulo: 'Saludo a una Papay / Chachay (Mayor)',
    subtitulo: 'Trato de respeto hacia personas mayores o autoridades',
    interlocutor: 'Papay (Mujer mayor respetada)',
    pasos: [
      {
        id: 'm1',
        preguntaMapu: 'Mari mari püñen. ¿Chumleymi?',
        preguntaEs: 'Buenos días hijo/a. ¿Cómo estás?',
        opciones: [
          {
            textoMapu: 'Mari mari papay, kümelekan. Eymi kay papay, ¿kümeleymi?',
            textoEs: 'Buenos días respetada mayor, estoy bien. ¿Y usted, está bien?',
            esAdecuada: true,
            feedback: '¡Excelente! Usar el vocativo «papay» (o «chachay» para hombre mayor) demuestra yamüwün (respeto).',
          },
          {
            textoMapu: 'Mari mari peñi.',
            textoEs: 'Hola hermano.',
            esAdecuada: false,
            feedback: '«Peñi» solo se usa entre hombres; hacia una mujer mayor se dice «papay» o «lamngen».',
          },
        ],
      },
      {
        id: 'm2',
        preguntaMapu: 'Fey, kümelekan. ¿Chem dungu mew miawimi faw?',
        preguntaEs: 'Sí, estoy bien. ¿Por qué asunto andas por aquí?',
        opciones: [
          {
            textoMapu: 'Kintun kimün ka nütramkan, papay.',
            textoEs: 'Busco conocimiento y conversación, respetada mayor.',
            esAdecuada: true,
            feedback: '¡Muy bien! Expresar con humildad el propósito de aprender («kintun kimün») es muy valorado.',
          },
          {
            textoMapu: 'Amuan tañi ruka mew.',
            textoEs: 'Iré a mi casa.',
            esAdecuada: false,
            feedback: 'Eso indica que te vas, no el motivo de tu visita.',
          },
        ],
      },
    ],
  },
];
