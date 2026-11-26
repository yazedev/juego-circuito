window.JUEGO_DATA = {
  meta: {
    titulo: "CIRCUITO: Misión Reinicio",
    nivelEducativo: "3.º año de Secundaria · Informática",
    objetivos: [
      "Reconocer los componentes básicos de hardware y su función en la computadora",
      "Aplicar criterios simples de diagnóstico de fallas y secuencia de arranque"
    ],
    puntajeMaximo: 800,
    minimoAprobacionNivel: 3
  },

  comoJugar: [
    {
      paso: 1,
      titulo: "Explorá cada zona",
      epigrafe: "4 desafíos por zona",
      ilustracion: "zonas",
      descripcion:
        "Recorré la placa madre junto a Volt y resolvé los 4 desafíos de cada zona. Tenés hasta 2 intentos por desafío y no hay cronómetro."
    },
    {
      paso: 2,
      titulo: "Usá la pista de Volt",
      epigrafe: "Pedí una pista",
      ilustracion: "pista",
      descripcion:
        "Si dudás, pedile una pista a Volt. Hay 2 niveles: primero una idea con imagen y después una ayuda directa en pantalla. Cada nivel descuenta 5 puntos (máximo 10 por desafío)."
    },
    {
      paso: 3,
      titulo: "Alcanzá el mínimo y reiniciá NEXUS",
      epigrafe: "3 de 4 para avanzar",
      ilustracion: "meta",
      descripcion:
        "Completá al menos 3 de los 4 desafíos en cada zona para avanzar al siguiente sector y lograr el reinicio de NEXUS."
    }
  ],

  niveles: [
    {
      id: 1,
      nombre: "Zona Núcleo",
      subtitulo: "Reconocer y comprender componentes",
      introVoltCorto: "¡Hola! Soy Volt. Reparemos juntos el Núcleo de NEXUS.",
      introVolt:
        "¡Hola! Soy Volt. NEXUS se apagó de golpe y entraste justo a tiempo en su placa madre. En esta Zona Núcleo vamos a repasar qué hace cada componente principal y cómo se clasifica el hardware para estabilizar el sistema."
    },
    {
      id: 2,
      nombre: "Zona Diagnóstico",
      subtitulo: "Aplicar, relacionar y justificar fallas",
      introVoltCorto: "¡Bien! Ahora diagnostiquemos fallas reales en NEXUS.",
      introVolt:
        "¡Gran trabajo en el Núcleo! Ahora entrás en la Zona Diagnóstico: analizá fallas reales, ordená la secuencia de arranque y justificá tus decisiones técnicas para reiniciar a NEXUS."
    }
  ],

  insignias: [
    {
      id: "tecnico",
      nombre: "Técnico/a en Prácticas",
      frase: "¡Ya reconocés cada componente!",
      descripcion: "Completaste la Zona Núcleo con al menos 3 desafíos resueltos."
    },
    {
      id: "diagnosticador",
      nombre: "Diagnosticador/a",
      frase: "¡Encontrás fallas como un pro!",
      descripcion: "Completaste la Zona Diagnóstico y diagnosticaste las fallas de NEXUS."
    },
    {
      id: "overclock",
      nombre: "Overclock",
      frase: "¡Rendimiento al máximo!",
      descripcion: "Alcanzaste 700 puntos o más en la misión."
    }
  ],

  aprendizajesClave: [
    "Cada componente de hardware cumple una función específica y complementaria: la fuente entrega energía, la placa madre conecta las piezas, la CPU procesa, la RAM guarda datos temporales y el SSD conserva la información permanente.",
    "Los dispositivos se clasifican según hacia dónde viaja la información: los de entrada ingresan datos, los de salida muestran o reproducen resultados y los de almacenamiento guardan archivos.",
    "Diagnosticar una falla implica relacionar síntomas con componentes y comprender la secuencia de arranque, desde la energía inicial y el chequeo BIOS/UEFI (POST) hasta cargar el sistema operativo en la RAM."
  ],

  aprendizajesCortos: [
    { frase: "Cada pieza cumple una función", icono: "placa" },
    { frase: "Entrada, salida y almacenamiento", icono: "teclado" },
    { frase: "Síntoma + componente = diagnóstico", icono: "bios" }
  ],

  desafios: [
    {
      id: "n1-d1",
      nivel: 1,
      orden: 1,
      tipo: "vf",
      etiquetaTipo: "Verdadero o Falso",
      enunciado:
        "Indicá si la siguiente afirmación es verdadera o falsa: «La memoria RAM conserva guardados los archivos y programas cuando la computadora se apaga por completo.»",
      respuestaCorrecta: false,
      pista:
        "Pensá qué diferencia hay entre el espacio de trabajo temporal mientras usás la compu y el lugar donde quedan tus documentos cuando la apagás.",
      pistaIcono: "ram",
      pista2: {
        texto: "Mirá la parte marcada del enunciado: ¿qué le pasa a la RAM sin energía?",
        accion: { tipo: "resaltar", frase: "cuando la computadora se apaga por completo" }
      },
      feedbackAcierto:
        "¡Exacto! La RAM es una memoria volátil que solo retiene datos activos mientras recibe energía eléctrica. Al apagar la computadora por completo, su contenido se borra y lo permanente permanece en el SSD o disco rígido.",
      feedbackError:
        "La afirmación es falsa porque la RAM es una memoria temporal y volátil. Cuando apagás la computadora por completo se vacía, mientras que tus archivos y programas quedan guardados en el almacenamiento permanente (SSD o disco rígido)."
    },
    {
      id: "n1-d2",
      nivel: 1,
      orden: 2,
      tipo: "opcion",
      etiquetaTipo: "Opción única",
      escenario: null,
      imagenEnunciado: "assets/img/dispositivos/placa.webp",
      altEnunciado: "Foto de una placa madre moderna con zócalo para el procesador y ranuras de memoria",
      iconoEnunciado: "placa",
      enunciado:
        "Volt detectó una falla en la placa base de NEXUS. ¿Cuál es la función principal de la placa madre dentro de la computadora?",
      opciones: [
        {
          id: "a",
          texto: "Transformar la corriente eléctrica de la red en voltajes bajos.",
          corto: "Baja el voltaje",
          icono: "fuente"
        },
        {
          id: "b",
          texto: "Interconectar el procesador, la memoria y los demás componentes.",
          corto: "Conecta todo",
          icono: "placa"
        },
        {
          id: "c",
          texto: "Almacenar de forma permanente el sistema operativo y los datos.",
          corto: "Guarda datos",
          icono: "ssd"
        },
        {
          id: "d",
          texto: "Generar y enviar las señales de video hacia el monitor externo.",
          corto: "Envía video",
          icono: "monitor"
        }
      ],
      respuestaCorrecta: "b",
      pista:
        "Imaginá las rutas y autopistas de una ciudad: sin ellas, ningún barrio podría comunicarse ni intercambiar recursos con otro.",
      pistaIcono: "placa",
      pista2: {
        texto: "Descarté 2 opciones que no son la función de la placa madre.",
        accion: { tipo: "descartar", ids: ["a", "d"] }
      },
      feedbackAcierto:
        "¡Muy bien! La placa madre es el circuito principal que vincula físicamente al procesador, la memoria, el almacenamiento y los periféricos. Sin sus pistas y conectores, los componentes no podrían intercambiar datos ni energía.",
      feedbackError:
        "La opción correcta es interconectar el procesador, la memoria y los demás componentes. La placa madre funciona como la plataforma central que comunica todas las piezas de hardware entre sí."
    },
    {
      id: "n1-d3",
      nivel: 1,
      orden: 3,
      tipo: "conectar",
      etiquetaTipo: "Conectar pares",
      enunciado:
        "Conectá cada componente esencial de NEXUS con la función que cumple dentro del sistema.",
      etiquetaIzquierda: "Componente",
      etiquetaDerecha: "Función",
      pares: [
        {
          id: "p1",
          izquierda: "Procesador (CPU)",
          derecha: "Ejecuta instrucciones y realiza los cálculos de los programas.",
          iconoIzquierda: "cpu",
          imagenIzquierda: "assets/img/dispositivos/cpu.webp",
          altIzquierda: "Foto de un procesador visto desde arriba",
          derechaCorto: "Hace los cálculos"
        },
        {
          id: "p2",
          izquierda: "Memoria RAM",
          derecha: "Guarda de forma temporal los datos que se usan en el momento.",
          iconoIzquierda: "ram",
          imagenIzquierda: "assets/img/dispositivos/ram.webp",
          altIzquierda: "Foto de módulos de memoria RAM",
          derechaCorto: "Memoria temporal"
        },
        {
          id: "p3",
          izquierda: "Unidad SSD",
          derecha: "Almacena archivos y programas aunque la computadora esté apagada.",
          iconoIzquierda: "ssd",
          imagenIzquierda: "assets/img/dispositivos/ssd.webp",
          altIzquierda: "Foto de un disco SSD NVMe M.2",
          derechaCorto: "Guarda sin energía"
        },
        {
          id: "p4",
          izquierda: "Fuente de alimentación",
          derecha: "Convierte la electricidad del enchufe para alimentar el hardware.",
          iconoIzquierda: "fuente",
          imagenIzquierda: "assets/img/dispositivos/fuente.webp",
          altIzquierda: "Foto de una fuente de alimentación ATX",
          derechaCorto: "Da energía"
        }
      ],
      pista:
        "Diferenciá qué pieza procesa cálculos (CPU), cuál sostiene el trabajo temporal, cuál guarda a largo plazo y cuál entrega electricidad.",
      pistaIcono: "cpu",
      pista2: {
        texto: "Te dejé conectado el primer par: el procesador.",
        accion: { tipo: "conectar", id: "p1" }
      },
      feedbackAcierto:
        "¡Excelente conexión! Cada componente cumple un rol clave: la fuente da energía, la CPU procesa, la RAM sostiene los datos activos y el SSD conserva la información permanente.",
      feedbackError:
        "Revisá el rol de cada pieza: la CPU ejecuta instrucciones, la RAM guarda datos temporales, el SSD almacena de forma permanente y la fuente suministra energía. Distinguirlos te permite ubicar dónde ocurre una falla."
    },
    {
      id: "n1-d4",
      nivel: 1,
      orden: 4,
      tipo: "clasificar",
      etiquetaTipo: "Clasificar dispositivos",
      enunciado:
        "Clasificá estos 6 dispositivos según su función principal: si permiten ingresar datos, mostrar resultados o guardar información.",
      categorias: [
        { id: "entrada", nombre: "Entrada" },
        { id: "salida", nombre: "Salida" },
        { id: "almacenamiento", nombre: "Almacenamiento" }
      ],
      elementos: [
        {
          id: "e1",
          texto: "Teclado",
          categoriaCorrecta: "entrada",
          imagen: "assets/img/dispositivos/teclado.webp",
          alt: "Foto de un teclado de computadora",
          icono: "teclado"
        },
        {
          id: "e2",
          texto: "Micrófono",
          categoriaCorrecta: "entrada",
          imagen: "assets/img/dispositivos/microfono.webp",
          alt: "Foto de un micrófono de escritorio",
          icono: "microfono"
        },
        {
          id: "e3",
          texto: "Monitor",
          categoriaCorrecta: "salida",
          imagen: "assets/img/dispositivos/monitor.webp",
          alt: "Foto de un monitor de computadora",
          icono: "monitor"
        },
        {
          id: "e4",
          texto: "Parlantes",
          categoriaCorrecta: "salida",
          imagen: "assets/img/dispositivos/parlantes.webp",
          alt: "Foto de un par de parlantes de computadora",
          icono: "parlantes"
        },
        {
          id: "e5",
          texto: "Pendrive USB",
          categoriaCorrecta: "almacenamiento",
          imagen: "assets/img/dispositivos/pendrive.webp",
          alt: "Foto de un pendrive USB",
          icono: "pendrive"
        },
        {
          id: "e6",
          texto: "Disco SSD",
          categoriaCorrecta: "almacenamiento",
          imagen: "assets/img/dispositivos/ssd.webp",
          alt: "Foto de un disco de estado sólido (SSD)",
          icono: "ssd"
        }
      ],
      pista:
        "Preguntate hacia dónde viaja la información: si entra desde afuera hacia la compu, si sale hacia vos o si queda guardada.",
      pistaIcono: "teclado",
      pista2: {
        texto: "Ubiqué el teclado en su zona. ¡Seguí con el resto!",
        accion: { tipo: "ubicar", id: "e1" }
      },
      feedbackAcierto:
        "¡Perfecto! Los dispositivos de entrada envían datos hacia la computadora, los de salida reproducen o muestran resultados y los de almacenamiento conservan archivos de forma estable.",
      feedbackError:
        "Tené en cuenta la dirección de los datos: teclado y micrófono ingresan información (entrada), monitor y parlantes la muestran o reproducen (salida), y pendrive USB y disco SSD la guardan (almacenamiento)."
    },
    {
      id: "n2-d5",
      nivel: 2,
      orden: 5,
      tipo: "opcion",
      etiquetaTipo: "Diagnóstico de escenario",
      escenario:
        "Al presionar el botón de encendido de NEXUS, los ventiladores giran con normalidad y las luces del gabinete se prenden, pero el monitor permanece completamente negro y la placa madre emite tres pitidos cortos repetidos.",
      enunciado:
        "Según los síntomas observados en NEXUS, ¿cuál es el diagnóstico inicial más probable?",
      opciones: [
        {
          id: "a",
          texto: "El cable de corriente del monitor quedó desconectado.",
          corto: "Monitor desenchufado",
          icono: "monitor"
        },
        {
          id: "b",
          texto: "Un módulo de memoria RAM está mal conectado o dañado.",
          corto: "RAM mal conectada",
          icono: "ram"
        },
        {
          id: "c",
          texto: "La unidad SSD alcanzó el límite de su capacidad libre.",
          corto: "SSD lleno",
          icono: "ssd"
        },
        {
          id: "d",
          texto: "El cable de red Ethernet quedó suelto en su conector.",
          corto: "Red desconectada",
          icono: "red"
        }
      ],
      respuestaCorrecta: "b",
      pista:
        "Prestá atención a los pitidos de la placa madre: son códigos de aviso que emite durante el chequeo inicial antes de mostrar imagen.",
      pistaIcono: "bios",
      pista2: {
        texto: "Descarté 2 causas que no producen pitidos al encender.",
        accion: { tipo: "descartar", ids: ["c", "d"] }
      },
      feedbackAcierto:
        "¡Diagnóstico acertado! Los pitidos cortos al encender indican un error detectado por el chequeo inicial (POST), típico cuando la memoria RAM no hace buen contacto o falla. Por eso giran los ventiladores pero no aparece imagen.",
      feedbackError:
        "La causa más probable es un módulo de memoria RAM mal conectado o dañado. Ni un monitor desenchufado ni un SSD lleno o un cable de red suelto generan pitidos de alerta de la placa madre en el encendido."
    },
    {
      id: "n2-d6",
      nivel: 2,
      orden: 6,
      tipo: "ordenar",
      etiquetaTipo: "Ordenar secuencia",
      enunciado:
        "Ordená del 1 al 4 los pasos que sigue NEXUS desde que apretás el botón de encendido hasta que podés usarla.",
      pasos: [
        {
          id: "s1",
          texto: "La fuente entrega energía eléctrica a la placa madre.",
          ordenCorrecto: 1
        },
        {
          id: "s2",
          texto: "El firmware BIOS/UEFI ejecuta el chequeo inicial (POST).",
          ordenCorrecto: 2
        },
        {
          id: "s3",
          texto: "Se lee el cargador de arranque desde el almacenamiento (SSD).",
          ordenCorrecto: 3
        },
        {
          id: "s4",
          texto: "El sistema operativo se carga en la memoria RAM para operar.",
          ordenCorrecto: 4
        }
      ],
      pista:
        "Pensá de la base hacia arriba: primero hace falta electricidad, luego el chequeo del firmware, después buscar el arranque en el SSD y recién ahí cargar el sistema.",
      pistaIcono: "fuente",
      pista2: {
        texto: "Te fijé el primer paso de la secuencia.",
        accion: { tipo: "fijarPrimero", id: "s1" }
      },
      feedbackAcierto:
        "¡Secuencia impecable! Primero llega la energía de la fuente, luego el BIOS/UEFI verifica el hardware con el POST, lee el cargador de arranque desde el SSD y finalmente carga el sistema operativo en la RAM.",
      feedbackError:
        "El orden correcto empieza con la energía de la fuente, sigue con el chequeo POST del BIOS/UEFI, continúa leyendo el cargador de arranque desde el SSD y termina cargando el sistema operativo en la RAM."
    },
    {
      id: "n2-d7",
      nivel: 2,
      orden: 7,
      tipo: "vf_justificar",
      etiquetaTipo: "Verdadero/Falso + Justificación",
      enunciado:
        "Evaluá si la afirmación es verdadera o falsa y elegí la justificación técnica correcta: «Ampliar la memoria RAM aumenta directamente el espacio permanente para guardar fotos y videos.»",
      respuestaVF: false,
      justificaciones: [
        {
          id: "j1",
          texto:
            "La memoria RAM guarda datos temporales; los archivos permanentes van al SSD."
        },
        {
          id: "j2",
          texto:
            "La memoria RAM solo transforma la electricidad que llega a la placa madre."
        },
        {
          id: "j3",
          texto:
            "El espacio permanente para guardar archivos depende del procesador central."
        }
      ],
      justificacionCorrecta: "j1",
      pista:
        "Recordá qué pasa con los datos de la RAM al apagar la computadora y qué componente se encarga de conservar tus carpetas.",
      pistaIcono: "ssd",
      pista2: {
        texto: "Descarté una justificación que no es correcta.",
        accion: { tipo: "descartar", ids: ["j2"] }
      },
      feedbackAcierto:
        "¡Muy bien razonado! La afirmación es falsa porque ampliar la RAM da más espacio de trabajo temporal para programas abiertos, mientras que tus fotos y videos se almacenan de forma permanente en el SSD o disco rígido.",
      feedbackError:
        "La afirmación es falsa y su justificación correcta es que la RAM guarda datos temporales mientras el equipo funciona. Para tener más lugar permanente donde guardar fotos y videos, hace falta ampliar el SSD o disco rígido."
    },
    {
      id: "n2-d8",
      nivel: 2,
      orden: 8,
      tipo: "conectar",
      etiquetaTipo: "Conectar síntoma y causa",
      enunciado:
        "Relacioná cada síntoma que reporta Volt en NEXUS con su causa probable para completar el diagnóstico final.",
      etiquetaIzquierda: "Síntoma",
      etiquetaDerecha: "Causa probable",
      pares: [
        {
          id: "p1",
          izquierda: "La PC no enciende ni giran los ventiladores.",
          derecha: "Fuente desconectada o sin suministro de energía."
        },
        {
          id: "p2",
          izquierda: "Giran los ventiladores, emite pitidos y no hay video.",
          derecha: "Módulo de memoria RAM suelto o mal asentado."
        },
        {
          id: "p3",
          izquierda: "Aparece el aviso «No se encontró unidad de arranque».",
          derecha: "Disco SSD desconectado o sin sistema operativo."
        },
        {
          id: "p4",
          izquierda: "La PC se apaga sola al exigir tareas pesadas.",
          derecha: "Sobrecalentamiento de la CPU por disipador obstruido."
        }
      ],
      pista:
        "Observá en qué momento falla la computadora: sin electricidad al inicio, durante el chequeo de memoria, al buscar el sistema o bajo uso intenso.",
      pistaIcono: "ventilador",
      pista2: {
        texto: "Te dejé conectado el primer síntoma con su causa.",
        accion: { tipo: "conectar", id: "p1" }
      },
      feedbackAcierto:
        "¡Diagnóstico completo! Asociar cada síntoma con el componente involucrado permite detectar la causa real de una falla sin cambiar piezas al azar.",
      feedbackError:
        "Cada síntoma apunta a un sector distinto: sin giro de ventiladores indica falta de energía en la fuente; pitidos sin imagen señalan la RAM; error de arranque remite al SSD; y apagado bajo carga revela sobrecalentamiento de la CPU."
    }
  ]
};
