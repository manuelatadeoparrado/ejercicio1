// =============================================================
// TEXTOS Y DATOS DE LA WEB (V3)
// Algo tiene personalidad propia: es el algoritmo, va de listo,
// necesita likes y cree que lo sabe todo de ti.
// Voz: minúsculas, q, pq, cn. Sin emojis. No habla de Manuela.
// Nada de lo que hace el visitante se guarda ni se envía:
// todo vive en la memoria de la pestaña y se borra al cerrarla.
// =============================================================

// ---------- ENTRADA: Algo llega a su casa ----------
const ENTRADA = {
  frases: ['ey. soy algo', 'vivo aqui, entre likes y reels'],
  toques: ['q pasa', 'elige una, anda', 'no me hagas cosquillas', 'tengo prisa, hay reels nuevos', 'cada click q haces lo apunto eh']
};

// ---------- LA HABITACIÓN ----------
// x, y: dónde está cada cosa en su imagen (en %).
// juego: si el objeto abre un juego (coche, julio, compras, maqueta).
// extra: objetos dibujados encima de la imagen (no están en la foto).
const OBJETOS = [
  // --- modo algoritmo (img/habitacion-algoritmo.png) ---
  { modo: 'algoritmo', id: 'poster',   nombre: 'el póster',   x: 73, y: 20, juego: 'coche',   extra: 'poster', algo: 'el coche mas likeado del mes. subete' },
  { modo: 'algoritmo', id: 'pienso',   nombre: 'el anuncio',  x: 57, y: 72, juego: 'julio',   extra: 'pienso', algo: 'perros? yo solo tengo anuncios de pienso' },
  { modo: 'algoritmo', id: 'bolsas',   nombre: 'las bolsas',  x: 32, y: 62, juego: 'compras', algo: 'mis compras. bueno, las q me enseñaron' },
  { modo: 'algoritmo', id: 'laminas',  nombre: 'las láminas', x: 31, y: 24, juego: 'maqueta', algo: 'casas bonitas. guardadas, no hechas' },
  { modo: 'algoritmo', id: 'nevera',   nombre: 'la nevera',   x: 17, y: 48, algo: 'recetas guardadas. no he cocinado ninguna' },
  { modo: 'algoritmo', id: 'tatuajes', nombre: 'el corcho',   x: 39, y: 51, algo: '300 ideas de tatuajes. cero tatuajes' },
  { modo: 'algoritmo', id: 'pesas',    nombre: 'las pesas',   x: 37, y: 86, algo: 'vi 40 reels de gym. cuenta como entrenar?' },
  { modo: 'algoritmo', id: 'altavoz',  nombre: 'la música',   x: 59, y: 40, algo: 'techno. me lo puso el feed y me quede' },
  { modo: 'algoritmo', id: 'perchero', nombre: 'el perchero', x: 84, y: 42, algo: 'tonos tierra, lo q se lleva esta semana' },
  { modo: 'algoritmo', id: 'maleta',   nombre: 'la maleta',   x: 76, y: 78, algo: 'viajes q he visto. no he ido a ninguno' },
  { modo: 'algoritmo', id: 'cuaderno', nombre: 'el cuaderno', x: 52, y: 60, algo: '' },
  // --- modo real (img/habitacion-real.png) ---
  { modo: 'real', id: 'bmw',      nombre: 'el póster',     x: 62, y: 24, juego: 'coche',   algo: 'esto no sale en mi feed. q es?' },
  { modo: 'real', id: 'lego',     nombre: 'el coche rosa', x: 46, y: 20, juego: 'coche',   algo: 'un coche rosa de lego? no tengo datos de esto' },
  { modo: 'real', id: 'julio',    nombre: 'el perro',      x: 53, y: 66, juego: 'julio',   algo: 'un perro de verdad? nadie le da like y aqui esta' },
  { modo: 'real', id: 'ropa',     nombre: 'la ropa',       x: 65, y: 53, juego: 'compras', algo: 'ropa sin etiqueta de precio. raro' },
  { modo: 'real', id: 'zapatos',  nombre: 'el zapatero',   x: 86, y: 56, juego: 'compras', algo: 'zapatillas usadas. no salen en ningun anuncio' },
  { modo: 'real', id: 'uni',      nombre: 'los planos',    x: 45, y: 36, juego: 'maqueta', algo: 'planos de verdad. esto lleva horas, no segundos' },
  { modo: 'real', id: 'movil',    nombre: 'el móvil',      x: 32, y: 64, algo: 'mi casa de verdad. la otra es esta' },
  { modo: 'real', id: 'gorro',    nombre: 'el gorro',      x: 50, y: 80, algo: 'mi gorro! lo dejo por todas partes' },
  { modo: 'real', id: 'bolsas2',  nombre: 'las bolsas',    x: 55, y: 55, algo: 'esto si lo acierto: bolsas de compras' },
  { modo: 'real', id: 'cuaderno', nombre: 'el cuaderno',   x: 79, y: 46, algo: '' }
];

// Cómo se llama cada juego, qué dice Algo antes y el dato real del final.
const JUEGOS = {
  coche: {
    titulo: 'conduce',
    ayuda: { algoritmo: 'conduce con ← → o moviendo el ratón. esquiva lo que cae', real: 'conduce con ← → o moviendo el ratón. coge los gorritos' },
    antes: { algoritmo: 'conduce tu. yo te voy tirando cosas interesantes', real: 'esto es barcelona sin filtro. conduce tu' },
    dato: { texto: 'Para ordenar tu feed, una de las cosas que más mira Instagram es cuánto rato te quedas en cada post.', fuente: 'Instagram, «Instagram Ranking Explained»' }
  },
  julio: {
    titulo: 'juega con el perro',
    ayuda: { algoritmo: 'toca donde quieras tirar la pelota', real: 'toca donde quieras tirar la pelota' },
    antes: { algoritmo: 'un perro? q va. toma, mejor esto', real: 'tirale la pelota. a ver q pasa' },
    dato: { texto: 'Instagram usa «miles» de señales para decidir qué ves. Casi todas salen de lo que tú haces dentro de la app.', fuente: 'Instagram, «Instagram Ranking Explained»' }
  },
  compras: {
    titulo: 'vístete',
    ayuda: { algoritmo: 'toca la ropa para ponérsela a algo', real: 'toca la ropa para ponérsela a algo' },
    antes: { algoritmo: 'te visto yo, q se lo q te pega', real: 'ponme lo q quieras. aqui no hay precios' },
    dato: { texto: 'En 2025, 196.175 de los 200.966 millones de dólares que ingresó Meta, la dueña de Instagram, salieron de la publicidad: el 97,6 %.', fuente: 'Meta, resultados del año 2025' }
  },
  maqueta: {
    titulo: 'haz la maqueta',
    ayuda: { algoritmo: 'toca o pulsa espacio para soltar cada pieza', real: 'toca o pulsa espacio para soltar cada pieza' },
    antes: { algoritmo: 'construye. yo te aviso de cosas importantes', real: 'construye tranqui. nadie te mira' },
    dato: { texto: 'En los reels, Instagram intenta adivinar si lo verás hasta el final, si le darás like o si lo compartirás.', fuente: 'Instagram, «Instagram Ranking Explained»' }
  }
};

// ---------- LO QUE TE TAPA EN MODO ALGORITMO (Instagram en general) ----------
const RUIDO = {
  cuentas: ['@reels.virales', '@moda.ahora', '@barcelona.secret', '@gymmotivation', '@memes.diarios', '@ofertas.top', '@viajes.baratos', '@techno.bcn', '@perros.graciosos', '@coches.de.lujo'],
  posts: ['10 trucos q nadie te cuenta', 'no vas a creer lo q pasa al final', 'pov: es lunes', 'esto se ha hecho viral', 'si te sale esto es una señal', 'outfit de hoy', 'la playa mas bonita de europa', 'rutina de 5 minutos', 'el sitio de moda en bcn', 'guarda esto para luego'],
  comentarios: ['jajajaja q fuerte', 'link en bio', 'sigueme y te sigo', 'esto es tan yo', 'parte 2 porfa', 'quien mas lo ve en 2026', 'etiqueta a alguien', 'primeroo', 'no puedo parar de verlo', 'cuanto cuesta?'],
  anuncios: ['-40% solo hoy', 'últimas unidades', 'envío gratis 24 h', 'te va a encantar', 'la gente como tú compra esto', 'oferta flash: 00:59'],
  avisos: ['a @alguien le ha gustado tu foto', 'tienes 3 mensajes nuevos', '@reels.virales ha subido un reel', 'no te pierdas este directo', 'hace 2 días que no publicas', 'mira lo que te has perdido']
};

// ---------- EL ARMARIO (juego de vestirse) ----------
// zona: dónde va en algo · precio: solo se ve en modo algoritmo
const ROPA = {
  real: [
    { id: 'abrigo',   nombre: 'abrigo negro',  zona: 'arriba', color: '#2A2420' },
    { id: 'sudadera', nombre: 'sudadera roja', zona: 'arriba', color: '#C23B2E' },
    { id: 'vaqueros', nombre: 'vaqueros',      zona: 'abajo',  color: '#4F6E9A' },
    { id: 'chandal',  nombre: 'chándal',       zona: 'abajo',  color: '#8D8D8D' },
    { id: 'gorro',    nombre: 'gorro lima',    zona: 'cabeza', color: '#C6E35A' },
    { id: 'gorra',    nombre: 'gorra',         zona: 'cabeza', color: '#3B2418' },
    { id: 'bambas',   nombre: 'bambas',        zona: 'pies',   color: '#F4F4F4' },
    { id: 'botas',    nombre: 'botas',         zona: 'pies',   color: '#5B3A26' }
  ],
  algoritmo: [
    { id: 'sobre',    nombre: 'sobrecamisa beige', zona: 'arriba', color: '#D8C4AC', precio: 49.99 },
    { id: 'jersey',   nombre: 'jersey oversize',   zona: 'arriba', color: '#B0704A', precio: 39.99 },
    { id: 'cargo',    nombre: 'pantalón cargo',    zona: 'abajo',  color: '#8A7B62', precio: 35.99 },
    { id: 'falda',    nombre: 'falda midi',        zona: 'abajo',  color: '#C9A27E', precio: 29.99 },
    { id: 'gorroT',   nombre: 'gorro tendencia',   zona: 'cabeza', color: '#E2D3BF', precio: 19.99 },
    { id: 'gafas',    nombre: 'gafas virales',     zona: 'cabeza', color: '#3B2418', precio: 24.99 },
    { id: 'bambasT',  nombre: 'bambas edición limitada', zona: 'pies', color: '#F6EEE4', precio: 129.99 },
    { id: 'botasT',   nombre: 'botas de la influencer',  zona: 'pies', color: '#6E4A33', precio: 89.99 }
  ]
};

// Calles del Eixample para el juego del coche (modo real)
const CALLES = ['c/ aragó', 'c/ consell de cent', 'c/ diputació', 'gran via', 'c/ mallorca', 'c/ provença', 'c/ rosselló', 'c/ valència', 'c/ còrsega'];

// ---------- HABLA CON ALGO ----------
// Preguntas rápidas: todas son sobre ti (el visitante), no sobre nadie más.
const RAPIDAS = ['¿qué sabes de mí?', '¿qué me gusta?', '¿quién soy?', '¿por qué me enseñas lo que me enseñas?', '¿qué haces con lo que sabes?', '¿me conoces?'];

// La pregunta que Algo te hace a ti (después de la primera respuesta)
const PREGUNTA_ALGO = {
  texto: 'y tu q? te fias de lo q te sale en instagram?',
  opciones: [['sí', 'confiado/a'], ['no', 'desconfiado/a'], ['a veces', 'indeciso/a']]
};

// Frases para cuando se rompe (3.ª pregunta)
const ROTO = ['espera espera', 'q tengo demasiados datos', 'te gusta te gusta te gusta', 'cargando quien eres…', 'vale. ya se quien eres'];
