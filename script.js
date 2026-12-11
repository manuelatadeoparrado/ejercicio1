// =============================================================
// ALGO · V3
// 1. Entrada: Algo llega a su casa y se presenta (rápido, sin preguntas)
// 2. La casa de Algo: modo algoritmo / modo real y 4 juegos (juegos.js)
// 3. Habla con Algo: te analiza a ti con lo que has hecho y escrito.
//    A la 3.ª pregunta se estropea y te enseña su ficha sobre ti.
// Nada se guarda ni se envía: todo vive en esta pestaña.
// =============================================================

const $ = (s) => document.querySelector(s);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const azar = (l) => l[Math.floor(Math.random() * l.length)];
const limpiar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const euros = (n) => n.toFixed(2).replace('.', ',') + ' €';

// ---------- poses de Algo (img/pose-N.png) ----------
const POSE = { quieto: 1, saluda: 2, habla: 3, anda: 4, anda2: 5, empuja: 6, salta: 7, sentado: 8, piensa: 9, rie: 10, sorpresa: 11, saturado: 12, movil: 13, corre: 14, lado: 15, baila: 16, brinco: 17, sentadoSaluda: 18, duerme: 19, senala: 20, tapaOjos: 21, espalda: 22, ladoIzq: 23 };
// las poses 14-23 están en la raíz del repo, las demás en img/
const rutaPose = (n) => (n >= 14 ? '' : 'img/') + `pose-${n}.png`;
Object.values(POSE).forEach((n) => { const i = new Image(); i.src = rutaPose(n); });
function pose(img, nombre) {
  // Algo en alta calidad: solo cambia la cara (ríe o normal); el movimiento lo hace el CSS
  if (img.closest('.cuerpo-hd')) {
    img.dataset.fija = ['rie', 'baila', 'brinco'].includes(nombre) ? 'rie' : 'base';
    img.src = `algo-${img.dataset.fija}.png`;
    return;
  }
  const n = POSE[nombre] || 1;
  img.src = rutaPose(n);
  const cuerpo = img.closest('.cuerpo');
  if (cuerpo) { cuerpo.dataset.pose = n; cuerpo.style.setProperty('--forma', `url(img/pose-${n}.png)`); }
}

// ---------- Algo habla: mueve la boca un rato ----------
function hablarImg(img, ms) {
  clearInterval(img._boca);
  const fija = () => `algo-${img.dataset.fija || 'base'}.png`;
  let abierta = false;
  img._boca = setInterval(() => { abierta = !abierta && Math.random() > 0.2; img.src = abierta ? 'algo-habla.png' : fija(); }, 130);
  setTimeout(() => { clearInterval(img._boca); img.src = fija(); }, ms);
}
// parpadeo de todos los Algo en alta calidad
(function parpadeoHD() {
  setTimeout(() => {
    document.querySelectorAll('.cuerpo-hd img').forEach((img) => {
      if (img.src.includes('algo-base') && Math.random() > 0.4) {
        img.src = 'algo-parpadea.png';
        setTimeout(() => { if (img.src.includes('parpadea')) img.src = 'algo-base.png'; }, 130);
      }
    });
    parpadeoHD();
  }, 2200 + Math.random() * 2500);
})();

// ---------- Algo está vivo: parpadea ----------
function darVida(c) {
  const img = c.querySelector('img');
  const n = (img.src.match(/pose-(\d+)/) || [0, 1])[1];
  c.dataset.pose = n;
  c.style.setProperty('--forma', `url(img/pose-${n}.png)`);
  const parpadear = () => {
    c.classList.add('parpadea');
    setTimeout(() => c.classList.remove('parpadea'), 130);
    setTimeout(parpadear, 2200 + Math.random() * 3500);
  };
  setTimeout(parpadear, 1000 + Math.random() * 2000);
}
document.querySelectorAll('.cuerpo:not(.cuerpo-hd)').forEach(darVida);

// =============================================================
// LO QUE ALGO VA SABIENDO DE TI (solo en memoria)
// =============================================================
const huella = { inicio: Date.now(), juegos: {}, objetos: 0, real: 0, algoritmo: 0, teclas: 0, borrados: 0, primeraTecla: 0, ultimaTecla: 0 };

// =============================================================
// CAMBIAR DE ESCENA
// =============================================================
const ESCENAS = ['entrada', 'habitacion', 'hablar'];
function irA(escena) {
  if (!ESCENAS.includes(escena)) escena = 'entrada';
  document.body.dataset.escena = escena;
  setTimeout(actualizarPasos, 0);
  document.querySelectorAll('.barra nav a').forEach((a) => a.classList.toggle('activa', a.dataset.ir === escena));
  if (escena === 'entrada') intro();
  if (escena === 'habitacion') entrarHabitacion();
  if (escena === 'hablar') entrarHablar();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ir]');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.reiniciar) reiniciarChat();
  $('#cuaderno').hidden = true;
  if (location.hash !== '#' + a.dataset.ir) history.pushState(null, '', '#' + a.dataset.ir);
  irA(a.dataset.ir);
});
window.addEventListener('popstate', () => irA(location.hash.slice(1)));

// los 3 pasos de arriba: dónde estás y qué te falta
let cuadernoVisto = false;
function actualizarPasos() {
  const esc = document.body.dataset.escena;
  const hecho = { 1: jugados.size > 0, 2: chat.terminado, 3: cuadernoVisto };
  const actual = esc === 'hablar' ? 2 : esc === 'habitacion' ? (chat.terminado ? 3 : 1) : 0;
  document.querySelectorAll('#pasos li').forEach((li) => {
    const n = +li.dataset.paso;
    li.classList.toggle('hecho', !!hecho[n]);
    li.classList.toggle('actual', n === actual);
  });
  document.body.classList.toggle('cuaderno-listo', !!(chat.terminado && chat.aprende !== null));
}

// =============================================================
// 1 · ALGO LLEGA A SU CASA (unos 3 segundos)
// =============================================================
let introEmpezada = false, introLista = false;
const entrada = $('#entrada');
const algoEntra = $('#algo-entra');
const globoEntrada = $('#globo-entrada');

async function escribirGlobo(globo, texto, ms = 28) {
  hablarImg(algoEntra.querySelector('img'), texto.length * ms + 300);
  globo.hidden = true; void globo.offsetWidth;
  globo.textContent = ''; globo.hidden = false;
  for (const l of texto) { globo.textContent += l; await esperar(ms); }
}

async function intro() {
  if (introEmpezada) return;
  introEmpezada = true;
  const img = algoEntra.querySelector('img');
  pose(img, 'corre');
  algoEntra.classList.add('andando');
  const paso = setInterval(() => pose(img, img.src.includes('pose-14') ? 'lado' : 'corre'), 220);
  await esperar(50);
  entrada.classList.add('llega');
  await esperar(1000);
  clearInterval(paso);
  if (introLista) return;
  algoEntra.classList.remove('andando');
  entrada.classList.add('abierta');
  pose(img, 'lado');
  await esperar(160);
  pose(img, 'saluda');
  await escribirGlobo(globoEntrada, ENTRADA.frases[0]);
  await esperar(450);
  if (introLista) return;
  $('#opciones').hidden = false;
  await escribirGlobo(globoEntrada, ENTRADA.frases[1]);
  terminarIntro();
}
function terminarIntro() {
  if (introLista) return;
  introLista = true;
  introEmpezada = true;
  entrada.classList.add('llega', 'abierta', 'lista');
  algoEntra.classList.remove('andando');
  pose(algoEntra.querySelector('img'), 'saluda');
  if (globoEntrada.hidden || !globoEntrada.textContent) { globoEntrada.textContent = ENTRADA.frases[1]; globoEntrada.hidden = false; }
  $('#opciones').hidden = false;
}
$('#saltar').addEventListener('click', terminarIntro);
entrada.addEventListener('pointerdown', (e) => { if (!introLista && !e.target.closest('a')) terminarIntro(); });
algoEntra.addEventListener('click', () => { if (introLista) escribirGlobo(globoEntrada, azar(ENTRADA.toques), 18); });
algoEntra.style.pointerEvents = 'auto';

// =============================================================
// 2 · LA CASA DE ALGO
// =============================================================
const cuarto = $('#cuarto');
const algoCuarto = $('#algo-cuarto');
const imgCuarto = algoCuarto.querySelector('img');
const globoCuarto = $('#globo-cuarto');
let pie = { x: 50, y: 86, esc: 1 };
let andando = false;
let primeraVisita = true;
let pistaDada = false;
const jugados = new Set();

function modoActual() { return document.body.classList.contains('modo-real') ? 'real' : 'algoritmo'; }

OBJETOS.forEach((o) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'objeto ' + (o.modo === 'real' ? 'real' : 'alg') + (o.id === 'cuaderno' ? ' cuaderno-obj' : '') + (o.juego ? ' es-juego' : '');
  b.style.setProperty('--x', o.x + '%');
  b.style.setProperty('--y', o.y + '%');
  b.innerHTML = `<span>${o.id === 'cuaderno' ? '✦ el cuaderno de algo' : o.juego ? '✦ ' + JUEGOS[o.juego].titulo : o.nombre}</span>`;
  b.setAttribute('aria-label', o.id === 'cuaderno' ? 'algo escondido' : (o.juego ? `${o.nombre}: jugar a ${JUEGOS[o.juego].titulo}` : o.nombre));
  b.addEventListener('click', () => irObjeto(o));
  $('#objetos').appendChild(b);
});

function colocarAlgo() {
  algoCuarto.style.left = pie.x + '%';
  algoCuarto.style.top = pie.y + '%';
  algoCuarto.style.setProperty('--esc', pie.esc.toFixed(2));
}
function decir(texto) {
  globoCuarto.hidden = true; void globoCuarto.offsetWidth;
  globoCuarto.textContent = texto;
  globoCuarto.style.left = Math.min(Math.max(pie.x, 16), 84) + '%';
  globoCuarto.style.top = Math.max(pie.y - 24 * pie.esc - 1, 14) + '%';
  globoCuarto.hidden = false;
  hablarImg(imgCuarto, Math.min(2400, 400 + texto.length * 40));
}

async function irObjeto(o) {
  if (andando) return;
  andando = true;
  globoCuarto.hidden = true;
  huella.objetos++;
  const x = Math.min(Math.max(o.x + (o.x < 50 ? 7 : -7), 9), 91);
  const y = Math.min(Math.max(o.y + 16, 62), 93);
  algoCuarto.classList.toggle('izquierda', x < pie.x);
  algoCuarto.classList.add('andando');
  pose(imgCuarto, 'corre');
  const paso = setInterval(() => pose(imgCuarto, imgCuarto.src.includes('pose-14') ? 'lado' : 'corre'), 230);
  pie = { x, y, esc: 0.75 + ((y - 62) / 31) * 0.4 };
  colocarAlgo();
  await esperar(1100);
  clearInterval(paso);
  algoCuarto.classList.remove('andando');

  if (o.id === 'cuaderno' && !chat.terminado) {
    pose(imgCuarto, 'tapaOjos');
    decir('mi cuaderno. aun no hay nada tuyo. primero habla conmigo');
  } else if (o.id === 'cuaderno') {
    pose(imgCuarto, 'sorpresa');
    decir('eh! mi cuaderno. no lo leas…');
    await esperar(900);
    abrirCuaderno();
  } else if (o.juego) {
    const modo = modoActual();
    pose(imgCuarto, 'senala');
    decir(JUEGOS[o.juego].antes[modo]);
    await esperar(1100);
    abrirJuego(o.juego, modo);
  } else {
    pose(imgCuarto, modoActual() === 'real' ? 'sorpresa' : 'habla');
    decir(o.algo);
  }
  setTimeout(() => pose(imgCuarto, 'quieto'), 1500);
  andando = false;
}

// si no haces nada, Algo se sienta y luego se duerme
let reposo = 0;
function despertar() {
  clearTimeout(reposo);
  if (document.body.dataset.escena !== 'habitacion') return;
  reposo = setTimeout(() => {
    if (andando || !juego.hidden) return;
    pose(imgCuarto, 'sentadoSaluda');
    reposo = setTimeout(() => { if (!andando && juego.hidden) { pose(imgCuarto, 'duerme'); decir('zzz… tocame algo'); } }, 9000);
  }, 8000);
}
cuarto.addEventListener('pointerdown', () => {
  if (imgCuarto.src.includes('pose-19') && !andando) { pose(imgCuarto, 'brinco'); globoCuarto.hidden = true; setTimeout(() => pose(imgCuarto, 'quieto'), 500); }
  despertar();
});

function cambiarModo(real) {
  document.body.classList.toggle('modo-real', real);
  $('#interruptor').setAttribute('aria-pressed', real);
}
$('#interruptor').addEventListener('click', () => {
  const real = !document.body.classList.contains('modo-real');
  cambiarModo(real);
  huella[real ? 'real' : 'algoritmo']++;
  pose(imgCuarto, real ? 'baila' : 'movil');
  decir(real ? 'eh q es esto? esto no sale en mi feed' : 'asi mejor. todo como me lo enseñan');
});

function entrarHabitacion() {
  colocarAlgo();
  despertar();
  if (chat.terminado && !pistaDada) {
    pistaDada = true;
    pose(imgCuarto, 'piensa');
    setTimeout(() => decir('he apuntado todo lo q se de ti en mi cuaderno. toca el ✦'), 400);
    return;
  }
  if (!primeraVisita) return;
  primeraVisita = false;
  pose(imgCuarto, 'saluda');
  cambiarModo(false);
  setTimeout(() => decir('mi casa, como la ve instagram. toca lo q tiene ✦ para jugar'), 350);
}

// ---------- los juegos ----------
const juego = $('#juego');
let juegoActual = null;
const DURACION = { coche: 20000, julio: 15000, compras: 16000, maqueta: 20000 };

function decirJuego(texto) {
  const g = document.createElement('p');
  g.className = 'globo';
  g.style.cssText = 'left:50%;top:12px;translate:-50% 0;pointer-events:none;z-index:9';
  g.textContent = texto;
  $('#juego-capa').appendChild(g);
  setTimeout(() => g.remove(), 2400);
}

const VERSION = {
  algoritmo: { nombre: 'versión instagram', que: 'Así lo vive el algoritmo: te va a tapar todo lo que sale en Instagram (posts, reels, anuncios, avisos). Intenta jugar igual.' },
  real: { nombre: 'versión de verdad', que: 'Así es de verdad: sin anuncios ni nada encima. Solo tú y el juego.' }
};
function abrirJuego(id, modo) {
  cerrarJuego();
  const J = JUEGOS[id];
  cambiarModo(modo === 'real');
  juego.className = 'juego modo-' + modo;
  juego.hidden = false;
  $('#juego-titulo').textContent = J.titulo;
  $('#juego-modo').setAttribute('aria-pressed', modo === 'real');
  $('#juego-modo').onclick = () => abrirJuego(id, modo === 'real' ? 'algoritmo' : 'real');
  $('#juego-ayuda').textContent = J.ayuda[modo];
  $('#juego-final').hidden = true;
  $('#juego-tiempo').style.transform = 'scaleX(1)';
  const zona = $('#juego-zona'), capa = $('#juego-capa');
  zona.innerHTML = ''; capa.innerHTML = '';
  let resultado = null, acabado = false, empezado = false, raf = 0, parar = () => {};
  const dur = DURACION[id];

  // pantalla de antes: qué es y cómo se juega
  $('#inicio-version').textContent = VERSION[modo].nombre;
  $('#inicio-titulo').textContent = J.titulo;
  $('#inicio-como').textContent = J.ayuda[modo].charAt(0).toUpperCase() + J.ayuda[modo].slice(1) + '. Dura ' + Math.round(dur / 1000) + ' segundos.';
  $('#inicio-que').textContent = VERSION[modo].que;
  $('#juego-inicio').hidden = false;
  $('#inicio-empezar').onclick = arrancar;
  setTimeout(() => $('#inicio-empezar').focus(), 50);

  function arrancar() {
    if (empezado) return;
    empezado = true;
    $('#juego-inicio').hidden = true;
    const ctx = {
      modo, zona, capa,
      decir: decirJuego,
      temblor: () => { juego.classList.remove('temblor'); void juego.offsetWidth; juego.classList.add('temblor'); },
      alAcabar: (fn) => { resultado = fn; },
      terminar: () => acabar()
    };
    parar = Juegos[id](ctx);
    zona.querySelectorAll('.cuerpo').forEach(darVida);
    const inicio = performance.now();
    const reloj = () => {
      const t = performance.now() - inicio;
      $('#juego-tiempo').style.transform = `scaleX(${Math.max(0, 1 - t / dur)})`;
      if (t >= dur) acabar(); else raf = requestAnimationFrame(reloj);
    };
    raf = requestAnimationFrame(reloj);
  }

  function acabar() {
    if (acabado) return;
    acabado = true;
    cancelAnimationFrame(raf);
    const res = resultado ? resultado() : { frase: '', cifras: '', huella: {} };
    parar();
    capa.querySelectorAll('.ig, .lluvia').forEach((n) => { n.style.pointerEvents = 'none'; });
    huella.juegos[id + '-' + modo] = res.huella;
    jugados.add(id);
    $('#contador').textContent = `${jugados.size}/3`;
    $('#ir-hablar').hidden = false;
    actualizarPasos();
    pose($('#final-algo'), modo === 'real' ? 'baila' : 'movil');
    $('#final-frase').textContent = res.frase;
    $('#final-cifras').textContent = res.cifras;
    $('#final-dato').textContent = J.dato.texto;
    $('#final-fuente').textContent = J.dato.fuente;
    const otro = modo === 'real' ? 'algoritmo' : 'real';
    $('#final-otro').textContent = `jugar la ${VERSION[otro].nombre}`;
    $('#final-otro').onclick = () => abrirJuego(id, otro);
    $('#juego-final').hidden = false;
  }
  juegoActual = { parar: () => { if (!acabado) { acabado = true; cancelAnimationFrame(raf); parar(); } } };
}
function cerrarJuego() {
  if (juegoActual) juegoActual.parar();
  juegoActual = null;
  juego.hidden = true;
  $('#juego-zona').innerHTML = ''; $('#juego-capa').innerHTML = '';
}
$('#juego-cerrar').addEventListener('click', () => { cerrarJuego(); despuesDeJugar(); });
$('#final-volver').addEventListener('click', () => { cerrarJuego(); despuesDeJugar(); });
$('#final-hablar').addEventListener('click', () => { cerrarJuego(); history.pushState(null, '', '#hablar'); irA('hablar'); });
function despuesDeJugar() {
  if (!jugados.size) return;
  pose(imgCuarto, 'rie');
  decir(jugados.size >= 3 ? 'ya lo has jugado todo. ven a hablar conmigo' : `vale, ya se cosas de ti. quedan ${3 - jugados.size} juegos. o ven a hablar`);
}

// =============================================================
// 3 · HABLA CON ALGO
// Una conversación con lógica: Algo te cuenta lo que ha deducido
// de lo que has hecho en su casa (con la prueba), tú dices si acierta,
// luego le preguntas tú. A la pregunta «¿me conoces de verdad?» se rompe.
// =============================================================
const chat = { aprende: null, terminado: false, empezado: false, cosas: [], veredicto: [], hechas: new Set() };
const algoImg = $('#algo-hablar');
// Algo en el chat: 4 fotos iguales en las que solo cambia la cara (base, habla, parpadea, rie)
['base', 'habla', 'parpadea', 'rie'].forEach((n) => { const i = new Image(); i.src = `algo-${n}.png`; });
let caraFija = 'base', boca = 0;
function cara(n) { caraFija = n === 'rie' || n === 'baila' ? 'rie' : 'base'; algoImg.src = `algo-${caraFija}.png`; }
function moverBoca(ms) {
  clearInterval(boca);
  let abierta = false;
  boca = setInterval(() => { abierta = !abierta && Math.random() > 0.2; algoImg.src = `algo-${abierta ? 'habla' : caraFija}.png`; }, 130);
  setTimeout(() => { clearInterval(boca); algoImg.src = `algo-${caraFija}.png`; }, ms);
}
(function parpadeo() {
  setTimeout(() => {
    if (caraFija === 'base' && algoImg.src.includes('algo-base')) { algoImg.src = 'algo-parpadea.png'; setTimeout(() => { if (algoImg.src.includes('parpadea')) algoImg.src = `algo-${caraFija}.png`; }, 130); }
    parpadeo();
  }, 2500 + Math.random() * 3000);
})();
const log = $('#chat-log');
const opcionesChat = $('#chat-opciones');

function entrarHablar() {
  cara('quieto');
  if (!chat.empezado) { chat.empezado = true; empezarChat(); }
}

// Algo te mira: se inclina un poco hacia el ratón
document.addEventListener('pointermove', (e) => {
  if (document.body.dataset.escena !== 'hablar') return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  const c = algoImg.closest('.cuerpo');
  c.style.setProperty('--ry', (x * 14).toFixed(1) + 'deg');
  c.style.setProperty('--rx', (-y * 6).toFixed(1) + 'deg');
});

function burbuja(quien, texto) {
  const p = document.createElement('p');
  p.className = 'msg msg-' + quien;
  p.textContent = texto;
  log.appendChild(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
// Algo escribe: primero los tres puntos, luego el mensaje entero, sin cambiar de cara a cada letra
async function algoDice(texto, gesto = 'base') {
  const p = burbuja('algo', '');
  p.classList.add('escribiendo');
  p.innerHTML = '<i></i><i></i><i></i>';
  await esperar(Math.min(900, 300 + texto.length * 10));
  p.classList.remove('escribiendo');
  p.textContent = texto;
  log.scrollTop = log.scrollHeight;
  cara(gesto);
  // mueve la boca mientras "lo dice"
  const dura = Math.min(2600, 500 + texto.length * 40);
  $('#hablar-algo').classList.add('hablando');
  moverBoca(dura);
  await esperar(dura);
  $('#hablar-algo').classList.remove('hablando');
}
function tuDices(texto) { burbuja('tu', texto); }
function opciones(lista) {
  opcionesChat.innerHTML = '';
  return new Promise((res) => lista.forEach(([texto, valor]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    b.onclick = () => { opcionesChat.innerHTML = ''; tuDices(texto); res(valor); };
    opcionesChat.appendChild(b);
  }));
}

// ---------- lo que Algo deduce de ti: [prueba, conclusión] ----------
function observar() {
  const o = [];
  const j = huella.juegos;
  const ca = j['coche-algoritmo'], cr = j['coche-real'];
  const pa = j['compras-algoritmo'], pr = j['compras-real'];
  const ma = j['maqueta-algoritmo'], mr = j['maqueta-real'];
  if (ca) o.push(ca.tocados ? [`en el coche te paraste a mirar ${ca.tocados} cosas de las que caian`, 'te enganchan los reels'] : [`en el coche cerraste ${ca.cerrados} cosas en segundos`, 'ves tantos anuncios que ya los cierras sin mirar']);
  if (pa) o.push(pa.cesta > 0 ? [`en la tienda metiste ${euros(pa.cesta)} en la cesta en unos segundos`, 'compras por impulso'] : ['en la tienda dijiste que no a todo', 'eres dificil de convencer']);
  if (ma) o.push([`mientras hacias la maqueta te saltaron ${ma.avisos} avisos`, 'te distraes con el movil']);
  if (cr) o.push([`cogiste ${cr.gorros} gorritos conduciendo por barcelona`, 'te gustan los coches']);
  if (pr) o.push(['te vestiste sin mirar ningun precio', 'vas a tu rollo con la ropa']);
  if (mr) o.push([`hiciste ${mr.pisos} pisos de maqueta sin prisa`, 'tienes paciencia']);
  const ahora = new Date(), h = ahora.getHours();
  const hora = `${h}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  o.push([`son las ${hora} y estas aqui`, h >= 22 || h < 6 ? 'a estas horas sueles estar con el movil' : h < 12 ? 'miras el movil nada mas levantarte' : 'por la tarde haces mucho scroll']);
  o.push(matchMedia('(pointer: coarse)').matches ? ['me estas mirando desde un movil', 'no sueltas el movil'] : ['me estas mirando desde un ordenador', 'pasas muchas horas delante de una pantalla']);
  if (huella.objetos > 2) o.push([`has tocado ${huella.objetos} cosas de mi casa`, 'te gusta cotillear']);
  return o.slice(0, 3);
}

async function empezarChat() {
  log.innerHTML = '';
  $('#ficha').hidden = true;
  cara('saluda');
  await algoDice('hola. soy algo, el algoritmo', 'saluda');
  await algoDice(jugados.size ? 'he estado mirando lo que hacias en mi casa' : 'no has jugado en mi casa, pero ya se cosas de ti igual', 'quieto');
  await algoDice('¿te cuento lo que he aprendido de ti?', 'piensa');
  let r = await opciones([['sí, cuéntamelo', 'si'], ['no, gracias', 'no']]);
  if (r === 'no') {
    chat.aprende = false;
    await algoDice('vale, no lo cuento', 'tapaOjos');
    await algoDice('pero instagram no te lo pregunta. lo hace igual', 'quieto');
    r = await opciones([['bueno, cuéntamelo', 'si'], ['volver a su casa', 'salir']]);
    if (r === 'salir') { chat.terminado = true; history.pushState(null, '', '#habitacion'); irA('habitacion'); return; }
  }
  chat.aprende = true;
  chat.cosas = observar();
  for (const [prueba, conclusion] of chat.cosas) {
    await algoDice(prueba, 'quieto');
    await algoDice(`asi que ${conclusion}. ¿acierto?`, 'piensa');
    const v = await opciones([['sí', 'si'], ['no', 'no']]);
    chat.veredicto.push(v);
    await algoDice(v === 'si' ? azar(['lo sabia', 'bien. apuntado']) : azar(['me da igual, ya lo he apuntado', 'me fio mas de lo que haces que de lo que dices']), v === 'si' ? 'rie' : 'quieto');
  }
  await algoDice('ahora pregúntame tú', 'saluda');
  preguntasTu();
}

const PREGUNTAS = {
  como: ['¿cómo lo sabes?', ['por lo que haces: lo que tocas, cuanto tardas, a que hora entras, desde donde', 'no hace falta que me digas nada']],
  para: ['¿para qué lo quieres?', ['para enseñarte cosas que te hagan quedarte mas rato', 'y anuncios. casi todo lo que gana instagram sale de la publicidad']]
};
async function preguntasTu() {
  const lista = Object.entries(PREGUNTAS).filter(([k]) => !chat.hechas.has(k)).map(([k, v]) => [v[0], k]);
  lista.push(['¿me conoces de verdad?', 'conoces']);
  const r = await opciones(lista);
  if (r === 'conoces') return romperse();
  chat.hechas.add(r);
  for (const t of PREGUNTAS[r][1]) await algoDice(t, 'quieto');
  preguntasTu();
}

// ---------- se rompe ----------
async function romperse() {
  await algoDice('claro que si. eres…', 'quieto');
  document.body.classList.add('saturando');
  cara('saturado');
  const lio = ['te gustan los perros', 'no. los coches', 'madrugas', 'no. trasnochas', 'vas a comprar una freidora', 'eres… eres…'];
  for (const t of lio) { burbuja('algo', t).classList.add('roto'); await esperar(380); }
  document.body.classList.remove('saturando');
  await esperar(300);
  const noes = chat.veredicto.filter((v) => v === 'no').length;
  await algoDice('vale. no. no te conozco', 'sentado');
  await algoDice(noes ? `me has dicho que no ${noes} ${noes === 1 ? 'vez' : 'veces'} y aun asi lo he apuntado todo` : 'solo se lo que haces. y con eso te calculo', 'sentado');
  chat.terminado = true;
  mostrarFicha();
}

function mostrarFicha() {
  const noes = chat.veredicto.filter((v) => v === 'no').length;
  $('#ficha-frase').textContent = noes
    ? `Has dicho que no a ${noes} de ${chat.cosas.length}. Instagram no te conoce: te calcula.`
    : 'Ha acertado, pero solo con lo que has hecho aquí unos minutos. Imagina con años de datos.';
  $('#ficha-lista').innerHTML = chat.cosas.map(([, c], i) => `<li><span>${c}</span><b class="v-${chat.veredicto[i]}">${chat.veredicto[i] === 'si' ? 'sí' : 'no'}</b></li>`).join('');
  opcionesChat.innerHTML = '';
  $('#ficha').hidden = false;
  actualizarPasos();
}

function reiniciarChat() {
  Object.assign(chat, { aprende: null, terminado: false, empezado: false, cosas: [], veredicto: [], hechas: new Set() });
  pistaDada = false;
  log.innerHTML = ''; opcionesChat.innerHTML = '';
  $('#ficha').hidden = true;
}

// ---------- el cuaderno ----------
function abrirCuaderno() {
  if (chat.terminado) { cuadernoVisto = true; actualizarPasos(); }
  const c = $('#cuaderno-contenido');
  if (chat.cosas.length) {
    c.innerHTML = '<h3>Apuntes sobre ti</h3><ul>' + chat.cosas.map(([prueba, conclusion], i) =>
      `<li class="${chat.veredicto[i] === 'no' ? 'tachado' : ''}">${conclusion} <small>(${prueba})</small></li>`).join('') + '</ul>';
  } else if (chat.aprende === false) {
    c.innerHTML = '<h3>Apuntes sobre ti</h3><p>Esta página está en blanco. No me dejaste contarte nada.</p>';
  } else {
    c.innerHTML = '<h3>Apuntes sobre ti</h3><p>Todavía no hemos hablado. Ve a «Habla con Algo» y vuelve.</p>';
  }
  $('#cuaderno').hidden = false;
}
$('#cerrar-cuaderno').addEventListener('click', () => { $('#cuaderno').hidden = true; });
$('#cuaderno').addEventListener('click', (e) => { if (e.target.id === 'cuaderno') $('#cuaderno').hidden = true; });
// ESC: sale del juego o cierra el cuaderno
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#cuaderno').hidden) { $('#cuaderno').hidden = true; return; }
  if (!juego.hidden) { cerrarJuego(); despuesDeJugar(); }
});

// =============================================================
// EMPEZAR
// =============================================================
const inicio = location.hash.slice(1);
if (inicio === 'hablar' || inicio === 'habitacion') terminarIntro();
irA(inicio || 'entrada');
