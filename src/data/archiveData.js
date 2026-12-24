/**
 * ARCHIVO CENTRAL DE CONTENIDO — JORGE ARANDA
 * ============================================
 * Edita este archivo para actualizar libros, reliquias, enlaces de compra,
 * booktrailers, coordenadas del mapa o biografía sin tocar los componentes.
 *
 * Para usar imágenes reales:
 * 1. Coloca tus archivos en `public/images/` (ej. `public/images/portada-tenderete.jpg`).
 * 2. Sustituye `cover: null` por `cover: '/images/portada-tenderete.jpg'`.
 *
 * Para usar tu propio audio ambiental:
 * 1. Coloca el archivo en `public/audio/ambient.mp3`.
 * 2. Cambia `SITE_CONFIG.audio.customAmbientUrl` a `'/audio/ambient.mp3'`.
 */

export const SITE_CONFIG = {
  authorName: 'JORGE ARANDA',
  subtitle: 'Relatos Oscuros y Archivo de Reliquias',
  tagline: 'Todo objeto guarda una deuda. Toda cláusula exige ser cumplida.',
  instagramUrl: 'https://www.instagram.com/jorgearanda_escritor/',
  contactEmail: 'contacto@jorgearandaescritor.com',
  audio: {
    // Cambia a '/audio/ambient.mp3' cuando añadas tu pista propia en public/audio/
    customAmbientUrl: null,
    ambientVolume: 0.28,
  },
  guestbook: {
    // Opcional: configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Vercel para firmas globales compartidas
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
    tableName: 'firmas',
  },
};

export const MAP_CONFIG = {
  width: 2200,
  height: 1400,
  centerX: 1100,
  centerY: 700,
  minZoom: 0.52,
  maxZoom: 1.75,
  initialZoom: 0.92,
};

export const ARCHIVE_NODES = [
  // =========================================================================
  // 1. UNIVERSO (EL TENDERETE)
  // =========================================================================
  {
    id: 'tenderete-hub',
    type: 'hub',
    code: 'EXP-000 // UNIVERSO',
    title: 'El Tenderete de las Reliquias',
    shortLabel: 'El Tenderete de las Reliquias',
    subtitle: 'El Universo Literario de Jorge Aranda',
    x: 1365,
    y: 1015,
    cover: '/images/anticuario-tenderete.jpg',
    coverPosition: '46% 48%',
    coverMotif: 'compass',
    warning: 'ACCESO RESTRINGIDO — CLÁUSULA DE PERMANENCIA ACTIVA',
    synopsis:
      'En algún recodo que solo aparece cuando la necesidad o la ambición nublan el juicio, aguarda una singular tienda de antigüedades. Su propietario no vende simples objetos: entrega reliquias acompañadas de estrictas advertencias y contratos cuya letra pequeña se cobra siempre en carne, memoria o cordura.',
    excerpt:
      '«El tendero no suele repetir sus normas dos veces. Si cruzas el umbral y aceptas el trato, el objeto ya te pertenece… aunque pronto descubrirás que la posesión funciona en ambos sentidos.»',
    metadata: [
      { label: 'Naturaleza', value: 'Antología conectada de terror y misterio' },
      { label: 'Volúmenes', value: '3 obras catalogadas' },
      { label: 'Reliquias activas', value: '6 expedientes abiertos' },
      { label: 'Estado del archivo', value: 'En expansión' },
    ],
  },

  // =========================================================================
  // 2. NODOS DE LIBROS
  // =========================================================================
  {
    id: 'libro-tenderete',
    type: 'book',
    code: 'LIB-001 // VOLUMEN I',
    title: 'Relatos Oscuros del Tenderete de las Reliquias',
    shortLabel: 'Relatos Oscuros del Tenderete',
    subtitle: 'Primera antología del universo del Tenderete',
    x: 740,
    y: 500,
    cover: '/images/portada-tenderete.jpg',
    coverPosition: '50% 48%',
    coverMotif: 'lantern',
    year: 'Volumen I',
    badge: 'OBRA PRINCIPAL',
    warning: 'ADVERTENCIA: NO ROMPER EL SELLO DEL CONTRATO',
    synopsis:
      'Una colección de relatos independientes pero tejidos por un hilo invisible: la inquietante tienda de antigüedades conocida como El Tenderete de las Reliquias. Quienes entran buscando consuelo, venganza o gloria descubren demasiado tarde que cada pieza exige obediencia absoluta a las reglas de su antiguo dueño.',
    stories: [
      {
        part: 'I',
        title: 'Sonidos de la Infancia',
        summary:
          'Samuel conserva un viejo osito de peluche de su niñez creyendo que el recuerdo lo protegerá, sin sospechar qué ecos despiertan cuando se apaga la luz.',
        nodeId: 'reliquia-osito-samuel',
      },
      {
        part: 'II',
        title: 'Guardián del Pasado',
        summary:
          'David recibe una herencia inesperada ligada a una antigua figurilla alada cuyo protector implacable no admite transgresiones ni olvido.',
        nodeId: 'reliquia-guardian-pasado',
      },
      {
        part: 'III',
        title: 'El Arte de Llorar',
        summary:
          'Izan, un pintor consumido por la ambición, queda atrapado ante un cuadro insólito cuya mirada desde el lienzo difumina la frontera entre obra y creador.',
        nodeId: 'reliquia-cuadro-izan',
      },
    ],
    gallery: [
      {
        src: '/images/ilustracion-sonidos-infancia.jpg',
        caption: 'I. Sonidos de la Infancia',
      },
      {
        src: '/images/ilustracion-guardian-pasado.jpg',
        caption: 'II. Guardián del Pasado',
      },
      {
        src: '/images/ilustracion-arte-llorar.jpg',
        caption: 'III. El Arte de Llorar',
      },
    ],
    excerpt:
      '«Hay herencias que nadie reclama, cuadros que observan desde la penumbra y recuerdos de la infancia que nunca debieron despertar.»',
    metadata: [
      { label: 'Género', value: 'Terror / Misterio / Fantasía Oscura' },
      { label: 'Formato', value: 'Tapa blanda y Edición Kindle' },
      { label: 'Valoración Amazon', value: '5,0 ★ (10 calificaciones)' },
      { label: 'Editorial / Sello', value: 'Edición Independiente' },
    ],
    rating: {
      value: '5,0',
      count: 10,
      reviewsCount: 8,
    },
    reviewsUrl:
      'https://www.amazon.es/portal/customer-reviews/B0GMKN9J2S/ref=cm_cr_dp_d_show_all_top?_encoding=UTF8&ie=UTF8&reviewerType=all_reviews',
    purchaseLinks: [
      {
        label: 'Comprar en Amazon',
        url: 'https://www.amazon.es/dp/B0GMKN9J2S',
        primary: true,
      },
      {
        label: 'Edición impresa / Lulu',
        url: 'https://www.lulu.com/search?q=Relatos+oscuros+del+tenderete+de+las+reliquias',
        primary: false,
      },
    ],
  },
  {
    id: 'libro-objetos-perdidos',
    type: 'book',
    code: 'LIB-002 // VOLUMEN II',
    title: 'Relatos Oscuros: Sección de Objetos Perdidos',
    shortLabel: 'Sección de Objetos Perdidos',
    subtitle: 'Nuevos expedientes de terror y extravío',
    x: 1460,
    y: 500,
    cover: '/images/portada-objetos-perdidos.jpg',
    coverPosition: '50% 48%',
    coverMotif: 'key',
    year: 'Volumen II',
    badge: 'NUEVA ENTREGA',
    warning: 'OBJETOS NO RECLAMADOS BAJO CUSTODIA',
    synopsis:
      'El tenderete de las reliquias vuelve a abrir sus puertas. De nuevo el trato de nuestros protagonistas con el anticuario no les dejará indiferentes. Esta vez, intentarán recuperar objetos que una vez tuvieron en su poder. El anhelo junto al recuerdo podrían ser un gran aliado para ellos.',
    stories: [
      {
        part: 'I',
        title: 'El secuestrador de Sueños',
        summary:
          'El padre de Samanta desapareció hace ya dos años, dejándole como recuerdo un cazador de sueños. Ese objeto y sus plumas le darán pistas de hacia dónde se encuentra su paradero.',
        nodeId: 'reliquia-cazador-suenos',
      },
      {
        part: 'II',
        title: 'Defectos Temporales',
        summary:
          'Un viejo reloj de pulsera tendrá que ver con la investigación sobre bucles temporales del doctor Mikael Coleman, profesor de física de una prestigiosa universidad al sur de Inglaterra. Su obsesión por atrapar el tiempo cruzará todas las fronteras de la cordura arrastrando a su familia y a su alumno más aventajado, Will.',
        nodeId: 'reliquia-reloj-coleman',
      },
      {
        part: 'III',
        title: 'El que ríe entre las sombras',
        summary:
          'Por último, Saúl, un exmilitar que estuvo en primera línea de fuego, hará frente a las constantes advertencias de su padre. Algo se cuece en el asilo donde vive y, gracias a una linterna que le regala a Leo, su hijo, por su cumpleaños, descubrirá quién es la sombra que se oculta tras la persona.',
        nodeId: 'reliquia-linterna-leo',
      },
    ],
    gallery: [
      {
        src: '/images/anticuario-tenderete.jpg',
        caption: 'El Anticuario — El Tenderete de las Reliquias',
      },
      {
        src: '/images/ilustracion-secuestrador-suenos.jpg',
        caption: 'I. El secuestrador de Sueños',
      },
      {
        src: '/images/ilustracion-defectos-temporales.jpg',
        caption: 'II. Defectos Temporales',
      },
      {
        src: '/images/ilustracion-rie-entre-sombras.jpg',
        caption: 'III. El que ríe entre las sombras',
      },
    ],
    excerpt:
      '«El tenderete de las reliquias vuelve a abrir sus puertas. Esta vez, intentarán recuperar objetos que una vez tuvieron en su poder.»',
    metadata: [
      { label: 'Género', value: 'Terror Psicológico / Relato Oscuro' },
      { label: 'Formato', value: 'Tapa blanda y Edición Kindle' },
      { label: 'Valoración Amazon', value: '5,0 ★ (Reseña destacada)' },
      { label: 'Disponibilidad', value: 'Disponible en Amazon' },
    ],
    rating: {
      value: '5,0',
      count: 1,
      reviewsCount: 1,
    },
    reviewsUrl: 'https://www.amazon.es/gp/customer-reviews/R1I12M1LMMVWX9',
    purchaseLinks: [
      {
        label: 'Comprar en Amazon',
        url: 'https://amzn.eu/d/05aMVOQA',
        primary: true,
      },
      {
        label: 'Consultar disponibilidad',
        url: 'https://www.instagram.com/jorgearanda_escritor/',
        primary: false,
      },
    ],
  },
  {
    id: 'libro-parque-pesadillas',
    type: 'book',
    code: 'LIB-003 // COLOREAR ADULTOS',
    title: 'Parque de las Pesadillas: Cuaderno para colorear',
    shortLabel: 'Parque de las Pesadillas',
    subtitle: 'Atracciones de terror · 52 ilustraciones originales para adultos',
    x: 1100,
    y: 355,
    cover: '/images/portada-parque-pesadillas.jpg',
    coverPosition: '50% 48%',
    coverMotif: 'frame',
    year: 'Edición Especial',
    badge: 'COLOREAR ADULTOS',
    warning: 'EN EL PARQUE DE LAS PESADILLAS, NADIE TE GARANTIZA QUE CONSIGAS SALIR',
    synopsis:
      '¿Te atreves a cruzar sus puertas? Olvida todo lo que sabes sobre los parques de atracciones. Aquí las risas esconden algo más oscuro, las luces iluminan pesadillas y cada rincón guarda un secreto que quizá nunca debió salir a la luz.\n\nUn inquietante viaje inspirado en el cine de terror clásico y de los años 80 con 52 ilustraciones originales repletas de detalles, criaturas perturbadoras, payasos siniestros y atracciones malditas —como el Carrusel de las Almas, la Noria de los Condenados o la Casa de los Reflejos Malditos— diseñadas para que los amantes del terror den vida a sus propias pesadillas a través del color.',
    storiesSectionTitle: 'Atracciones y láminas de muestra (de 52 dibujos)',
    stories: [
      {
        part: 'I',
        title: 'La Tómbola de las Muñecas Vudú',
        summary:
          '«¡Gira la ruleta y llévate tu muñeca vudú!» Un siniestro feriante aguarda entre velas, calaveras y muñecos cosidos donde cada alfiler sella una suerte.',
      },
      {
        part: 'II',
        title: 'La Nube de la Pesadilla',
        summary:
          'Una atracción giratoria donde el pánico queda suspendido en las alturas mientras, a pie de pista, los operarios limpian sin perder la sonrisa los restos del viaje anterior.',
      },
      {
        part: 'III',
        title: 'La Catarata del Kraken',
        summary:
          'Una caída vertiginosa en barca directa hacia las fauces y tentáculos de un coloso abisal que acecha bajo la espuma.',
      },
    ],
    gallerySectionTitle: 'Láminas de ejemplo para colorear',
    gallery: [
      {
        src: '/images/colorear-tombola-vudu.jpg',
        caption: 'Lámina — La Tómbola de las Muñecas Vudú',
      },
      {
        src: '/images/colorear-nube-pesadilla.jpg',
        caption: 'Lámina — La Nube de la Pesadilla',
      },
      {
        src: '/images/colorear-catarata-kraken.jpg',
        caption: 'Lámina — La Catarata del Kraken',
      },
      {
        src: '/images/portada-parque-pesadillas.jpg',
        caption: 'Portada oficial — Parque de las Pesadillas',
      },
    ],
    excerpt:
      '«Las luces están encendidas. La música ha comenzado. Las puertas están abiertas… En el Parque de las Pesadillas, nadie te garantiza que consigas salir.»',
    metadata: [
      { label: 'Género', value: 'Terror Ochentero / Colorear Adultos' },
      { label: 'Contenido', value: '52 ilustraciones originales (106 págs.)' },
      { label: 'Formato', value: 'Tapa blanda gran formato (21,6 × 27,9 cm)' },
      { label: 'ISBN-13', value: '979-8154038710' },
    ],
    purchaseLinks: [
      {
        label: 'Comprar en Amazon',
        url: 'https://www.amazon.es/dp/B0HX1N7MMS',
        primary: true,
      },
      {
        label: 'Consultar disponibilidad',
        url: 'https://www.instagram.com/jorgearanda_escritor/',
        primary: false,
      },
    ],
  },

  // =========================================================================
  // 3. SUB-NODOS DE RELIQUIAS / RELATOS
  // =========================================================================
  {
    id: 'reliquia-osito-samuel',
    type: 'relic',
    code: 'REL-014 // PARTE I',
    title: 'Sonidos de la Infancia',
    shortLabel: 'Sonidos de la Infancia',
    subtitle: 'Reliquia: El osito de peluche · Samuel',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    x: 425,
    y: 320,
    cover: '/images/ilustracion-sonidos-infancia.jpg',
    coverPosition: '50% 36%',
    coverMotif: 'thread',
    warning: 'NO DEJAR A SOLAS EN LA HABITACIÓN',
    synopsis:
      'Un viejo peluche desgastado por los años, con un botón cosido a destiempo donde debería brillar el ojo izquierdo. Samuel creyó que conservar un fragmento de su niñez lo protegería de la soledad, pero las costuras guardan ecos que no prescriben al crecer.',
    excerpt:
      '«Cuando apagó la lámpara de la mesilla, juró haber escuchado un leve crujido de felpa vieja arrastrándose sobre la madera. A la mañana siguiente, el oso ya no miraba hacia la ventana, sino hacia su almohada.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros del Tenderete de las Reliquias' },
      { label: 'Objeto', value: 'Osito de peluche' },
      { label: 'Sujeto vinculado', value: 'Samuel' },
    ],
  },
  {
    id: 'reliquia-guardian-pasado',
    type: 'relic',
    code: 'REL-021 // PARTE II',
    title: 'Guardián del Pasado',
    shortLabel: 'Guardián del Pasado',
    subtitle: 'Reliquia: Figurilla alada · David',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    x: 365,
    y: 540,
    cover: '/images/ilustracion-guardian-pasado.jpg',
    coverPosition: '50% 54%',
    coverMotif: 'compass',
    warning: 'NO ALTERAR EL ALTAR DE CUSTODIA',
    synopsis:
      'Una enigmática estatuilla ancestral recibida por David como parte de una herencia inesperada. Bajo su quietud de piedra descansa un guardián implacable que vela por una deuda antigua que nadie debería despertar.',
    excerpt:
      '«Algunas herencias no se reciben en propiedad: simplemente te convierten en el siguiente custodio de una sombra milenaria.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros del Tenderete de las Reliquias' },
      { label: 'Objeto', value: 'Estatuilla alada ancestral' },
      { label: 'Sujeto vinculado', value: 'David' },
    ],
  },
  {
    id: 'reliquia-cuadro-izan',
    type: 'relic',
    code: 'REL-027 // PARTE III',
    title: 'El Arte de Llorar',
    shortLabel: 'El Arte de Llorar',
    subtitle: 'Reliquia: Óleo sin firma · Izan',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    x: 455,
    y: 765,
    cover: '/images/ilustracion-arte-llorar.jpg',
    coverPosition: '50% 42%',
    coverMotif: 'frame',
    warning: 'EVITAR CONTEMPLACIÓN PROLONGADA',
    synopsis:
      'Un lienzo oscuro adquirido en un arrebato de ambición artística. Para Izan, un pintor obsesionado con alcanzar la obra definitiva, aquel cuadro parecía ofrecer el secreto del trazo perfecto… siempre que aceptara mirar un segundo más de lo debido en las sombras del fondo.',
    excerpt:
      '«Cada noche la pincelada cambiaba de lugar un milímetro imperceptible. No era la pintura lo que se secaba en el estudio, sino la frontera entre el retratado y quien sostenía el pincel.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros del Tenderete de las Reliquias' },
      { label: 'Objeto', value: 'Lienzo sobre caballete' },
      { label: 'Sujeto vinculado', value: 'Izan' },
    ],
  },
  {
    id: 'reliquia-cazador-suenos',
    type: 'relic',
    code: 'REL-041 // PARTE I',
    title: 'El secuestrador de Sueños',
    shortLabel: 'El secuestrador de Sueños',
    subtitle: 'Reliquia: Cazador de sueños · Samanta',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    x: 1770,
    y: 320,
    cover: '/images/ilustracion-secuestrador-suenos.jpg',
    coverPosition: '50% 42%',
    coverMotif: 'thread',
    warning: 'SEGUIR LAS PLUMAS BAJO PROPIA RESPONSABILIDAD',
    synopsis:
      'El padre de Samanta desapareció hace ya dos años, dejándole como recuerdo un cazador de sueños. Ese objeto y sus plumas le darán pistas de hacia dónde se encuentra su paradero.',
    excerpt:
      '«El anhelo junto al recuerdo podrían ser un gran aliado… pero cada pluma señala un lugar al que quizá nadie debería regresar.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros: Sección de Objetos Perdidos' },
      { label: 'Objeto', value: 'Cazador de sueños' },
      { label: 'Sujeto vinculado', value: 'Samanta' },
    ],
  },
  {
    id: 'reliquia-reloj-coleman',
    type: 'relic',
    code: 'REL-053 // PARTE II',
    title: 'Defectos Temporales',
    shortLabel: 'Defectos Temporales',
    subtitle: 'Reliquia: Viejo reloj de pulsera · Dr. Mikael Coleman',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    x: 1835,
    y: 540,
    cover: '/images/ilustracion-defectos-temporales.jpg',
    coverPosition: '50% 46%',
    coverMotif: 'clock',
    warning: 'ANOMALÍA DE BUCLE TEMPORAL ACTIVA',
    synopsis:
      'Un viejo reloj de pulsera tendrá que ver con la investigación sobre bucles temporales del doctor Mikael Coleman, profesor de física de una prestigiosa universidad al sur de Inglaterra. Su obsesión por atrapar el tiempo cruzará todas las fronteras de la cordura arrastrando a su familia y a su alumno más aventajado, Will.',
    excerpt:
      '«Cuando intentas detener el tiempo con tus propias manos, el reloj empieza a cobrarse los minutos en cordura.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros: Sección de Objetos Perdidos' },
      { label: 'Objeto', value: 'Viejo reloj de pulsera' },
      { label: 'Sujetos vinculados', value: 'Dr. Mikael Coleman y Will' },
    ],
  },
  {
    id: 'reliquia-linterna-leo',
    type: 'relic',
    code: 'REL-068 // PARTE III',
    title: 'El que ríe entre las sombras',
    shortLabel: 'El que ríe entre las sombras',
    subtitle: 'Reliquia: Linterna de Leo · Saúl',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    x: 1745,
    y: 765,
    cover: '/images/ilustracion-rie-entre-sombras.jpg',
    coverPosition: '50% 38%',
    coverMotif: 'lantern',
    warning: 'NO ENFOCAR DIRECTAMENTE A LAS SOMBRAS DEL ASILO',
    synopsis:
      'Por último, Saúl, un exmilitar que estuvo en primera línea de fuego, hará frente a las constantes advertencias de su padre. Algo se cuece en el asilo donde vive y, gracias a una linterna que le regala a Leo, su hijo, por su cumpleaños, descubrirá quién es la sombra que se oculta tras la persona.',
    excerpt:
      '«Algunas sombras no huyen cuando enciendes la luz; simplemente dejan de fingir que son humanas.»',
    metadata: [
      { label: 'Aparece en', value: 'Relatos Oscuros: Sección de Objetos Perdidos' },
      { label: 'Objeto', value: 'Linterna de cumpleaños' },
      { label: 'Sujetos vinculados', value: 'Saúl y Leo' },
    ],
  },

  // =========================================================================
  // 4. NODO MULTIMEDIA (BOOKTRAILERS)
  // =========================================================================
  {
    id: 'media-booktrailers',
    type: 'media',
    code: 'AUD-VIS // PROYECCIÓN',
    title: 'Booktrailers y Piezas Visuales',
    shortLabel: 'Booktrailers',
    subtitle: 'Sala de proyección del archivo',
    x: 840,
    y: 1015,
    cover: null,
    coverMotif: 'reel',
    synopsis:
      'Adéntrate en la atmósfera sonora y visual de los libros de Jorge Aranda. Piezas breves diseñadas para abrir la puerta a El Tenderete de las Reliquias, la Sección de Objetos Perdidos y el Parque de las Pesadillas antes de pasar la primera página.',
    excerpt:
      '«Se recomienda visualizar las proyecciones con auriculares y luz tenue.»',
    metadata: [
      { label: 'Formato', value: 'Proyección HD · Audio inmersivo' },
      { label: 'Piezas', value: '3 booktrailers disponibles' },
    ],
    trailers: [
      {
        id: 'trailer-parque-pesadillas',
        title: 'Booktrailer — Parque de las Pesadillas: Cuaderno para colorear',
        duration: 'BOOKTRAILER III',
        description:
          '¿Te atreves a entrar? Las luces de la feria se encienden y las 52 atracciones malditas cobran vida entre las páginas.',
        embedUrl: '',
        localVideoUrl: '/videos/trailer-parque-pesadillas.mp4',
        poster: '/images/portada-parque-pesadillas.jpg',
        isVertical: true,
        bookId: 'libro-parque-pesadillas',
      },
      {
        id: 'trailer-tenderete',
        title: 'Booktrailer — Relatos Oscuros del Tenderete de las Reliquias',
        duration: 'BOOKTRAILER I',
        description:
          'Un vistazo a las sombras tras el mostrador del Tenderete y a los contratos que nadie debería firmar a la ligera.',
        embedUrl: '',
        localVideoUrl: '/videos/trailer-tenderete.mp4',
        poster: '/images/portada-tenderete.jpg',
        bookId: 'libro-tenderete',
      },
      {
        id: 'trailer-objetos-perdidos',
        title: 'Booktrailer — Sección de Objetos Perdidos',
        duration: 'BOOKTRAILER II',
        description:
          'Aquello que crees haber extraviado sigue aguardando en la oscuridad a que pronuncies su nombre.',
        embedUrl: '',
        localVideoUrl: '/videos/trailer-objetos-perdidos.mp4',
        poster: '/images/portada-objetos-perdidos.jpg',
        bookId: 'libro-objetos-perdidos',
      },
    ],
  },

  // =========================================================================
  // 5. NODO CENTRAL — AUTOR (JORGE ARANDA)
  // =========================================================================
  {
    id: 'autor-jorge-aranda',
    type: 'author',
    isCenter: true,
    code: 'AUT-001 // ARCHIVISTA',
    title: 'Jorge Aranda',
    shortLabel: 'Jorge Aranda',
    subtitle: 'Escritor de terror, misterio y fantasía oscura',
    x: 1100,
    y: 700,
    cover: '/images/jorge-aranda.jpg',
    coverPosition: '50% 24%',
    coverMotif: 'author',
    synopsis:
      'Escritor nacido en Córdoba (1985), apasionado del terror clásico, el suspense psicológico y los objetos cargados de historia secreta. A través de sus antologías de Relatos Oscuros construye un universo interconectado donde lo cotidiano se agrieta para revelar miedos ancestrales, pactos imposibles y misterios que persiguen al lector mucho después de cerrar el libro.',
    excerpt:
      '«Escribo sobre aquellas grietas de la realidad que preferimos ignorar cuando apagamos la luz.»',
    metadata: [
      { label: 'Origen', value: 'Córdoba, España' },
      { label: 'Especialidad', value: 'Terror, Misterio y Relato Corto' },
      { label: 'Instagram oficial', value: '@jorgearanda_escritor' },
      { label: 'Contacto prensa/eventos', value: 'Abierto a presentaciones y colaboraciones' },
    ],
    socials: [
      {
        label: 'Instagram (@jorgearanda_escritor)',
        url: 'https://www.instagram.com/jorgearanda_escritor/',
        handle: '@jorgearanda_escritor',
      },
    ],
  },

  // =========================================================================
  // 6. RESEÑAS AMAZON Y LIBRO DE FIRMAS EN LA RED
  // =========================================================================
  {
    id: 'resenas-amazon',
    type: 'reviews',
    code: 'RES-001 // AMAZON 5,0 ★',
    title: 'Voces de los Lectores',
    shortLabel: 'Reseñas Amazon',
    subtitle: 'Valoraciones verificadas · Libro I y Libro II (5,0 ★)',
    x: 815,
    y: 205,
    cover: null,
    coverMotif: 'star',
    rating: {
      value: '5,0',
      count: 11,
      reviewsCount: 9,
    },
    reviewsUrl:
      'https://www.amazon.es/portal/customer-reviews/B0GMKN9J2S/ref=cm_cr_dp_d_show_all_top?_encoding=UTF8&ie=UTF8&reviewerType=all_reviews',
    synopsis:
      'Opiniones reales de lectores en Amazon España sobre Relatos Oscuros del Tenderete de las Reliquias y Relatos Oscuros: Sección de Objetos Perdidos, con una valoración media de 5,0 sobre 5 estrellas.',
    excerpt:
      '«Fácil de leer y difícil de soltar, sus tres historias te atrapan y no puedes parar de leer.»',
    metadata: [
      { label: 'Puntuación media', value: '5,0 / 5 estrellas' },
      { label: 'Valoraciones', value: '10 calificaciones · 8 reseñas' },
    ],
  },
  {
    id: 'libro-firmas',
    type: 'guestbook',
    code: 'REG-001 // VISITANTES',
    title: 'Libro de Firmas del Tenderete',
    shortLabel: 'Libro de Firmas',
    subtitle: 'Registro público de lectores y visitantes',
    x: 1385,
    y: 205,
    cover: null,
    coverMotif: 'author',
    synopsis:
      'Deja constancia de tu paso por el archivo de Jorge Aranda, qué relato te inquietó más o un mensaje para el autor. Todas las firmas quedan registradas en tiempo real.',
    excerpt:
      '«Quien cruza el umbral y deja su nombre en este registro asume la lectura completa de las cláusulas.»',
    metadata: [
      { label: 'Registro', value: 'Abierto a todos los lectores' },
      { label: 'Sincronización', value: 'En vivo (Supabase)' },
    ],
  },
  {
    id: 'estanteria-reliquias',
    type: 'shelf',
    code: 'EST-3D // VITRINA DEL ANTICUARIO',
    title: 'La Vieja Vitrina',
    shortLabel: 'La Vieja Vitrina',
    subtitle: 'Inspección tridimensional de los 6 objetos misteriosos',
    x: 1100,
    y: 1155,
    cover: '/images/reliquia-dula.jpg',
    coverPosition: '50% 42%',
    coverMotif: 'compass',
    warning: 'NO TOCAR LAS PIEZAS SIN ACEPTAR EL CONTRATO',
    synopsis:
      'Tras el mostrador de El Tenderete descansa una vieja estantería de madera oscura donde el anticuario custodia las seis piezas originales de ambos volúmenes: Tosko, Dula, Roger, el Cazador de Sueños, el Reloj del Dr. Coleman y la Linterna de los ochenta.',
    excerpt:
      '«Pulsa sobre cada objeto en La Vieja Vitrina para acercar la luz del farol y descubrir la historia que arrastra.»',
    metadata: [
      { label: 'Objetos custodiados', value: '6 reliquias originales' },
      { label: 'Experiencia', value: 'Escena interactiva 3D (WebGL)' },
    ],
  },
];

export const ARCHIVE_CONNECTIONS = [
  // Autor (Centro) <-> Libros, Universo, Proyección, Reseñas, Firmas y Vitrina
  { from: 'autor-jorge-aranda', to: 'libro-tenderete', primary: true },
  { from: 'autor-jorge-aranda', to: 'libro-objetos-perdidos', primary: true },
  { from: 'autor-jorge-aranda', to: 'libro-parque-pesadillas', primary: true },
  { from: 'autor-jorge-aranda', to: 'media-booktrailers', primary: true },
  { from: 'autor-jorge-aranda', to: 'tenderete-hub', primary: true },
  { from: 'autor-jorge-aranda', to: 'resenas-amazon', primary: true },
  { from: 'autor-jorge-aranda', to: 'libro-firmas', primary: true },
  { from: 'autor-jorge-aranda', to: 'estanteria-reliquias', primary: true },

  // Libro I <-> Reliquias
  { from: 'libro-tenderete', to: 'reliquia-osito-samuel', primary: false },
  { from: 'libro-tenderete', to: 'reliquia-guardian-pasado', primary: false },
  { from: 'libro-tenderete', to: 'reliquia-cuadro-izan', primary: false },

  // Libro II <-> Reliquias
  { from: 'libro-objetos-perdidos', to: 'reliquia-cazador-suenos', primary: false },
  { from: 'libro-objetos-perdidos', to: 'reliquia-reloj-coleman', primary: false },
  { from: 'libro-objetos-perdidos', to: 'reliquia-linterna-leo', primary: false },

  // Hilos sutiles transversales (estilo dark.netflix.io)
  { from: 'libro-tenderete', to: 'libro-parque-pesadillas', subtle: true },
  { from: 'libro-objetos-perdidos', to: 'libro-parque-pesadillas', subtle: true },
  { from: 'libro-parque-pesadillas', to: 'media-booktrailers', subtle: true },
  { from: 'libro-tenderete', to: 'media-booktrailers', subtle: true },
  { from: 'libro-tenderete', to: 'resenas-amazon', subtle: true },
  { from: 'libro-objetos-perdidos', to: 'tenderete-hub', subtle: true },
  { from: 'media-booktrailers', to: 'tenderete-hub', subtle: true },
  { from: 'tenderete-hub', to: 'libro-firmas', subtle: true },
  { from: 'tenderete-hub', to: 'estanteria-reliquias', subtle: true },
  { from: 'media-booktrailers', to: 'estanteria-reliquias', subtle: true },
];

export const SHELF_RELICS = [
  {
    id: 'tosko',
    code: 'PIEZA 01 // BALDA SUPERIOR',
    plaque: '01 · TOSKO',
    name: 'Tosko',
    subtitle: 'El osito de peluche de Samuel',
    image: '/images/reliquia-tosko.jpg',
    aspect: 934 / 1024,
    shelfRow: 0,
    shelfCol: 0,
    accentColor: '#6d93b8',
    description:
      'Tosko es el osito de peluche de Samuel. Sus padres se lo regalaron en Navidad cuando era niño. Con el paso del tiempo quedó olvidado en el trastero de su antigua casa. Tiene una particularidad, un cascabel en su oreja, que haría volverse loco a cualquiera.',
    storyTitle: 'Sonidos de la Infancia',
    storyNodeId: 'reliquia-osito-samuel',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    buyUrl: 'https://www.amazon.es/dp/B0GMKN9J2S',
  },
  {
    id: 'dula',
    code: 'PIEZA 02 // BALDA SUPERIOR',
    plaque: '02 · DULA',
    name: 'Dula',
    subtitle: 'Antigua figura de jade con forma de demonio alado',
    image: '/images/reliquia-dula.jpg',
    aspect: 925 / 1024,
    shelfRow: 0,
    shelfCol: 1,
    accentColor: '#5fa368',
    description:
      'Dula es una antigua figura de jade con forma de demonio alado. Proveniente de Centroamérica. Representa a una antigua deidad que las tribus mesoamericanas convocaban cuando se sentían en peligro, mediante bailes y fuego. Quizás despierte su sentimiento protector si se encuentra cercano a las llamas.',
    storyTitle: 'Guardián del Pasado',
    storyNodeId: 'reliquia-guardian-pasado',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    buyUrl: 'https://www.amazon.es/dp/B0GMKN9J2S',
  },
  {
    id: 'roger',
    code: 'PIEZA 03 // BALDA SUPERIOR',
    plaque: '03 · ROGER',
    name: 'Roger',
    subtitle: 'Lienzo de origen desconocido',
    image: '/images/reliquia-roger.jpg',
    aspect: 686 / 1024,
    shelfRow: 0,
    shelfCol: 2,
    accentColor: '#a63a3a',
    description:
      'Roger es un lienzo de origen desconocido. Tiene estados de ánimo según el lugar donde se encuentre. Eso sí, que no se enfade demasiado.',
    storyTitle: 'El Arte de Llorar',
    storyNodeId: 'reliquia-cuadro-izan',
    bookId: 'libro-tenderete',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    buyUrl: 'https://www.amazon.es/dp/B0GMKN9J2S',
  },
  {
    id: 'cazador-suenos',
    code: 'PIEZA 04 // BALDA INFERIOR',
    plaque: '04 · CAZADOR DE SUEÑOS',
    name: 'El Cazador de Sueños',
    subtitle: 'Regalo del padre desaparecido de Samanta',
    image: '/images/reliquia-cazador.jpg',
    aspect: 691 / 1024,
    shelfRow: 1,
    shelfCol: 0,
    accentColor: '#9ab0c7',
    description:
      'Este insólito objeto es el cazador de sueños de Samanta. Fue un regalo de su desaparecido padre. Es el guardián de pesadillas y vigía de sueños de quien lo posea.',
    storyTitle: 'El secuestrador de Sueños',
    storyNodeId: 'reliquia-cazador-suenos',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    buyUrl: 'https://amzn.eu/d/05aMVOQA',
  },
  {
    id: 'reloj-coleman',
    code: 'PIEZA 05 // BALDA INFERIOR',
    plaque: '05 · RELOJ GERMANO',
    name: 'El Reloj del Dr. Coleman',
    subtitle: 'Reloj de pulsera germano · Bucles temporales',
    image: '/images/reliquia-reloj.jpg',
    aspect: 923 / 1024,
    shelfRow: 1,
    shelfCol: 1,
    accentColor: '#c5a059',
    description:
      'El reloj de pulsera de una famosa marca germana, del Doctor Michael Coleman. Fue un regalo de su mujer. El original creyó perderlo, fue entonces cuando en uno de sus viajes compró uno igual en el tenderete de las reliquias. Fue fundamental en su investigación de los bucles temporales.',
    storyTitle: 'Defectos Temporales',
    storyNodeId: 'reliquia-reloj-coleman',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    buyUrl: 'https://amzn.eu/d/05aMVOQA',
  },
  {
    id: 'linterna-ochenta',
    code: 'PIEZA 06 // BALDA INFERIOR',
    plaque: '06 · LINTERNA AÑOS 80',
    name: 'La Linterna de Detective',
    subtitle: 'Pieza de cinturón de detective · Años 80',
    image: '/images/reliquia-linterna.jpg',
    aspect: 918 / 1024,
    shelfRow: 1,
    shelfCol: 2,
    accentColor: '#d4873f',
    description:
      'En los ochenta era una pieza fundamental de un cinturón de detective, el juguete preferido de los niños por aquella época. Actualmente, a Saúl le mostrará el camino. Su luz le guiará cuando el camino se vuelva más oscuro.',
    storyTitle: 'El que ríe entre las sombras',
    storyNodeId: 'reliquia-linterna-leo',
    bookId: 'libro-objetos-perdidos',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    buyUrl: 'https://amzn.eu/d/05aMVOQA',
  },
];

export const AMAZON_REVIEWS = [
  {
    id: 'rev-sabrinaprincess',
    author: 'Sabrinaprincess',
    rating: 5,
    title: 'Sin poder parar de leer. Muy recomendable.',
    date: 'Versión Kindle · Libro II',
    bookTitle: 'Relatos Oscuros: Sección de Objetos Perdidos',
    text: 'Al igual que el primer libro, este segundo me ha encantado. No he podido parar de leer. Los 3 relatos enganchan desde la primera hoja y si tengo que elegir mi favorito sería el último relato. Recomiendo muchísimo este libro y espero que haya un tercero en un futuro. Me encanta esa tienda de antigüedades.',
  },
  {
    id: 'rev-beatriz',
    author: 'beatriz',
    rating: 5,
    title: 'Un libro para disfrutar del misterio',
    date: 'Compra verificada · Tapa blanda',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: '¡Me ha encantado! Si te gusta el terror y el misterio, este libro es el equilibrio perfecto entre ambos estilos. Me ha enganchado. ¡Súper recomendable!',
  },
  {
    id: 'rev-araceli',
    author: 'Araceli Palomo Aguilera',
    rating: 5,
    title: 'Espectacular',
    date: 'Reseña en Amazon España',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: 'Son tres historias que te ponen en situaciones extremas, y sus personajes creen que la solución a sus problemas está en los objetos de una tienda de antigüedades.',
  },
  {
    id: 'rev-tamara',
    author: 'Tamara',
    rating: 5,
    title: 'Muy adictivo',
    date: 'Reseña en Amazon España',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: 'Es un libro muy recomendable. Lo leí en apenas tres días, sus tres historias te atrapan y no puedes parar de leer.',
  },
  {
    id: 'rev-carlos',
    author: 'CARLOS ARC',
    rating: 5,
    title: 'Entretenida lectura',
    date: 'Reseña en Amazon España',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: 'Magnífico libro, muy entretenido; esperamos ansiosos la segunda parte de este maravilloso libro.',
  },
  {
    id: 'rev-jose-antonio',
    author: 'José Antonio Pérez',
    rating: 5,
    title: 'Una historia escalofriante',
    date: 'Reseña en Amazon España',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: 'Fácil de leer y difícil de soltar, ¡muy recomendable!',
  },
  {
    id: 'rev-carmen',
    author: 'Carmen María Rodríguez Bey',
    rating: 5,
    title: 'Muy entretenido',
    date: 'Reseña en Amazon España',
    bookTitle: 'Relatos Oscuros del Tenderete de las Reliquias',
    text: 'Te atrapa de principio a fin. Muy recomendable.',
  },
];

export function getNodeById(id) {
  return ARCHIVE_NODES.find((node) => node.id === id) || null;
}

export function getConnectedNodeIds(nodeId) {
  const connected = new Set();
  ARCHIVE_CONNECTIONS.forEach((edge) => {
    if (edge.from === nodeId) connected.add(edge.to);
    if (edge.to === nodeId) connected.add(edge.from);
  });
  return Array.from(connected);
}
