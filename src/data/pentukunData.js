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

    {
    id: 'lamngen',
    titulo: 'Saludo con Lamngen (Hermano/a)',
    subtitulo: 'Trato afectuoso entre mujer y hombre, o entre mujeres',
    interlocutor: 'Lamngen (Hermano/a)',
    pasos: [
      {
        id: 'l1',
        preguntaMapu: 'Mari mari lamngen. ¿Kümeleymi am?',
        preguntaEs: 'Hola hermano/a. ¿Estás bien?',
        opciones: [
          {
            textoMapu: 'Mari mari lamngen, kümelekan may. Eymi kay, ¿chumleymi?',
            textoEs: 'Hola hermano/a, estoy bien sí. ¿Y tú, cómo estás?',
            esAdecuada: true,
            feedback: '¡Muy bien! «Lamngen» se usa entre mujeres, o entre un hombre y una mujer (nunca «peñi» hacia una mujer).',
          },
          {
            textoMapu: 'Mari mari peñi, kümelekan.',
            textoEs: 'Hola hermano (entre hombres), estoy bien.',
            esAdecuada: false,
            feedback: 'Recuerda que «peñi» es exclusivo entre hombres; si te habla una lamngen, respondes «lamngen».',
          },
        ],
      },
      {
        id: 'l2',
        preguntaMapu: 'Kümelekan ka, chaltu. ¿Chem küdaw mew miawimi fachantü?',
        preguntaEs: 'Estoy bien también, gracias. ¿En qué trabajo andas hoy?',
        opciones: [
          {
            textoMapu: 'Chillkatun mapudungun mew miawün, lamngen.',
            textoEs: 'Ando estudiando mapudungun, hermano/a.',
            esAdecuada: true,
            feedback: '¡Excelente! «Chillkatun» (estudiar/leer) + «miawün» (ando) expresa exactamente tu actividad.',
          },
          {
            textoMapu: 'Kudun mew miawün.',
            textoEs: 'Ando durmiendo.',
            esAdecuada: false,
            feedback: '«Kudun» significa acostarse/dormir; no responde a la pregunta sobre tu labor del día.',
          },
        ],
      },
    ],
  },
  {
    id: 'ruka',
    titulo: 'Visita a una Ruka (Hospitalidad)',
    subtitulo: 'Protocolo al llegar a un hogar y compartir alimentos',
    interlocutor: 'Ngen Ruka (Dueño/a de casa)',
    pasos: [
      {
        id: 'r1',
        preguntaMapu: '¡Konpange may! Akunge faw, anüpange.',
        preguntaEs: '¡Pasa adelante! Ven aquí, siéntate.',
        opciones: [
          {
            textoMapu: 'Chaltu may, küme dungu tami llomüfiel.',
            textoEs: 'Muchas gracias, qué bueno es tu recibimiento.',
            esAdecuada: true,
            feedback: '¡Excelente! En la cultura mapuche nunca se entra sin invitación («konpange») y siempre se agradece la acogida.',
          },
          {
            textoMapu: 'Amutuan tañi ruka mew.',
            textoEs: 'Me iré a mi casa.',
            esAdecuada: false,
            feedback: 'Te están invitando a entrar y tomar asiento («anüpange»), no a despedirte.',
          },
        ],
      },
      {
        id: 'r2',
        preguntaMapu: '¿Ayüymi kiñe mate ka pichin kofke?',
        preguntaEs: '¿Quieres un mate y un poco de pan?',
        opciones: [
          {
            textoMapu: 'May, ayüfun. Chaltu may.',
            textoEs: 'Sí, me gustaría. Muchas gracias.',
            esAdecuada: true,
            feedback: '¡Perfecto! Aceptar con gratitud el alimento ofrecido fortalece el vínculo de amistad (wenüykülen).',
          },
          {
            textoMapu: 'Iñche nielan ruka.',
            textoEs: 'Yo no tengo casa.',
            esAdecuada: false,
            feedback: 'La pregunta ofrece hospitalidad («mate ka kofke»); corresponde aceptar o declinar con respeto.',
          },
        ],
      },
    ],
  },

    {
    id: 'pewkallal',
    titulo: 'Despedida Tradicional (Pewkallal)',
    subtitulo: 'Cierre de conversación y buenos deseos para el camino',
    interlocutor: 'Despedida (Pewkallal)',
    pasos: [
      {
        id: 'd1',
        preguntaMapu: 'Punmay ta antü. Amutuan tañi lof mew.',
        preguntaEs: 'Ya se oscurece el día. Me iré de vuelta a mi comunidad.',
        opciones: [
          {
            textoMapu: 'Fey, küme amutuaymi. Lemoria tami pu che.',
            textoEs: 'Sí, que tengas buen regreso. Saludos a tu familia.',
            esAdecuada: true,
            feedback: '¡Excelente! «Küme amutuaymi» (que vuelvas bien) y enviar saludos («lemoria») a la familia es esencial en la despedida.',
          },
          {
            textoMapu: 'Mari mari, ¿chumleymi?',
            textoEs: 'Hola, ¿cómo estás?',
            esAdecuada: false,
            feedback: 'Eso es saludo inicial, mientras que tu interlocutor ya está anunciando su regreso («amutuan»).',
          },
        ],
      },
      {
        id: 'd2',
        preguntaMapu: 'Chaltu may. ¡Pewkallal, ka antü pewayu!',
        preguntaEs: 'Muchas gracias. ¡Hasta luego, otro día nos veremos!',
        opciones: [
          {
            textoMapu: '¡Pewkallal! Küme rupayaymi rüpü mew.',
            textoEs: '¡Hasta luego! Que pases bien por el camino.',
            esAdecuada: true,
            feedback: '¡Impecable! «Pewkallal» sella el compromiso de volver a encontrarse.',
          },
          {
            textoMapu: '¿Chew müley tami ruka?',
            textoEs: '¿Dónde está tu casa?',
            esAdecuada: false,
            feedback: 'Aquí corresponde responder a la despedida («Pewkallal»).',
          },
        ],
      },
    ],
  },
];
