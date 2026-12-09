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
Object.values(POSE).forEach((n) => { const i = new Image(); i.src = `img/pose-${n}.png`; });
function pose(img, nombre) {
  const n = POSE[nombre] || 1;
  img.src = `img/pose-${n}.png`;
  const cuerpo = img.closest('.cuerpo');
  if (cuerpo) { cuerpo.dataset.pose = n; cuerpo.style.setProperty('--forma', `url(img/pose-${n}.png)`); }
}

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
document.querySelectorAll('.cuerpo').forEach(darVida);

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
    cambiarModo(true);
    setTimeout(() => decir('he apuntado todo lo q se de ti en mi cuaderno. esta encima del escritorio, tocalo'), 400);
    return;
  }
  if (!primeraVisita) return;
  primeraVisita = false;
  pose(imgCuarto, 'saluda');
  cambiarModo(true);
  setTimeout(() => decir('mi cuarto. toca lo q tiene ✦ para jugar'), 350);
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
    $('#contador').textContent = `${jugados.size}/4`;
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
  decir(jugados.size >= 4 ? 'ya lo has jugado todo. vale, ya se quien eres. ven a hablar' : `vale, ya se cosas de ti. quedan ${4 - jugados.size} juegos. o ven a hablar`);
}

// =============================================================
// 3 · HABLA CON ALGO
// =============================================================
const chat = { aprende: null, preguntas: 0, ocupado: false, terminado: false, perfil: {}, veredicto: {}, cosas: [] };
const algoImg = $('#algo-hablar');
const saltarin = $('#saltarin');
const entradaTexto = $('#entrada-texto');
let colados = 0;

function entrarHablar() { pose(algoImg, 'quieto'); }

// Algo te mira: se inclina hacia el ratón
document.addEventListener('pointermove', (e) => {
  if (document.body.dataset.escena !== 'hablar') return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  const c = algoImg.closest('.cuerpo');
  c.style.setProperty('--ry', (x * 26).toFixed(1) + 'deg');
  c.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg');
  c.style.setProperty('--lx', (50 + x * 70).toFixed(0) + '%');
  c.style.setProperty('--ly', (40 + y * 60).toFixed(0) + '%');
});

async function algoDice(texto, nombrePose = 'habla', lento = false) {
  const r = $('#respuesta-grande');
  pose(algoImg, nombrePose === 'habla' ? 'quieto' : nombrePose);
  r.innerHTML = '<span class="cursor"></span>';
  await esperar(lento ? 900 : 300);
  $('#hablar-algo').classList.add('hablando');
  r.textContent = '';
  let i = 0;
  for (const letra of texto) {
    r.textContent += letra;
    if (nombrePose === 'habla' && i++ % 4 === 0) pose(algoImg, (i / 4) % 2 < 1 ? 'sorpresa' : 'quieto');
    await esperar(lento ? 45 : 18);
  }
  $('#hablar-algo').classList.remove('hablando');
  if (nombrePose === 'habla') pose(algoImg, 'quieto');
}

// ---------- lo que Algo deduce de ti ----------
function observar() {
  const o = [];
  const ahora = new Date();
  const h = ahora.getHours();
  const hora = `${h}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  if (h >= 22 || h < 6) o.push(['te va la noche', 86, `son las ${hora}. a estas horas la gente mira reels`]);
  else if (h < 12) o.push(['madrugas', 72, `son las ${hora}. pronto pa estar aqui`]);
  else o.push(['haces scroll por la tarde', 64, `son las ${hora}. hora de scroll`]);
  if (matchMedia('(pointer: coarse)').matches) o.push(['no sueltas el móvil', 81, 'me hablas desde el movil. como todos']);
  else o.push(['usas más el ordenador', 68, 'vienes desde un ordenador. trabajando, no?']);
  const j = huella.juegos;
  const ca = j['coche-algoritmo'], cr = j['coche-real'], ja = j['julio-algoritmo'], jr = j['julio-real'];
  const pa = j['compras-algoritmo'], pr = j['compras-real'], ma = j['maqueta-algoritmo'], mr = j['maqueta-real'];
  if (ca && ca.tocados) o.push(['te paras en los reels', 90, `en el coche te paraste a mirar ${ca.tocados} cosas`]);
  else if (ca && ca.cerrados > 3) o.push(['cierras anuncios rapidísimo', 78, `cerraste ${ca.cerrados} cosas muy rapido. eso es q las ves mucho`]);
  if (cr) o.push(['te gustan los coches', 88, `cogiste ${cr.gorros} gorritos conduciendo. te gustan los coches`]);
  if (jr && jr.lanzamientos) o.push(['te gustan los perros', 93, `tiraste la pelota ${jr.lanzamientos} veces. te gustan los perros`]);
  if (ja) o.push(['vas a comprar pienso', 74, ja.tocados ? 'tocaste anuncios de perros. ahora te saldran mas' : `te enseñe ${ja.anuncios} anuncios de perros. alguno te gusto`]);
  if (pa) o.push(pa.cesta > 0 ? ['compras por impulso', 84, `${euros(pa.cesta)} en la cesta en 16 segundos`] : ['no te dejas convencer', 61, 'no compraste nada. lo intentare mas']);
  if (pr) o.push(['vas a tu rollo', 70, 'te vestiste sin mirar precios']);
  if (mr) o.push(['tienes paciencia', 77, `${mr.pisos} pisos de maqueta sin prisa`]);
  if (ma) o.push(['te distraen los avisos', 82, `${ma.avisos} avisos mientras construias`]);
  if (huella.real > huella.algoritmo + 1) o.push(['prefieres lo real', 66, 'te gusta mas el modo real. sospechoso']);
  if (!Object.keys(j).length) o.push(['te da corte tocar', 55, 'no has tocado nada en mi casa. te da corte?']);
  return o;
}

function apuntar(etiqueta, pct, nuevo = true) {
  if (!chat.aprende) return;
  chat.perfil[etiqueta] = Math.min(99, Math.max(chat.perfil[etiqueta] || 0, pct));
  $('#sabe').hidden = false;
  const ul = $('#sabe-lista');
  ul.innerHTML = '';
  Object.entries(chat.perfil).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([k, v]) => {
    const li = document.createElement('li');
    li.innerHTML = `${k}<b>${v}%</b>`;
    if (nuevo && k === etiqueta) li.className = 'nuevo';
    ul.appendChild(li);
  });
}

document.querySelectorAll('[data-permiso]').forEach((b) => b.addEventListener('click', async () => {
  chat.aprende = b.dataset.permiso === 'si';
  $('#permiso').hidden = true;
  chat.cosas = observar();
  if (chat.aprende) {
    await algoDice('vale. pues ya se unas cosas', 'rie');
    for (const [k, v] of chat.cosas) { apuntar(k, v); await esperar(260); }
    await algoDice(chat.cosas[chat.cosas.length > 2 ? 2 : 0][2]);
  } else {
    await algoDice('vale, no miro. aunque ya he visto cosas, eh', 'tapaOjos');
  }
  pintarRapidas();
  $('#preguntar').hidden = false;
}));

function pintarRapidas() {
  const r = $('#rapidas');
  r.innerHTML = '';
  RAPIDAS.slice().sort(() => Math.random() - 0.5).slice(0, 3).forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t;
    b.addEventListener('click', () => preguntar(t, true));
    r.appendChild(b);
  });
}

// ---------- mientras escribes, Algo salta por las letras ----------
function pintarEscribiendo(texto) {
  const p = $('#pregunta-grande');
  p.innerHTML = '';
  [...texto].forEach((l) => { const s = document.createElement('span'); s.className = 'letra'; s.textContent = l; p.appendChild(s); });
  const letras = p.querySelectorAll('.letra');
  if (!letras.length) { saltarin.style.left = '-200px'; return; }
  const ultima = letras[letras.length - 1];
  const r = ultima.getBoundingClientRect(), h = $('#hablar').getBoundingClientRect();
  saltarin.classList.toggle('estorba', chat.preguntas >= 1);
  saltarin.style.left = r.left - h.left + r.width / 2 + 'px';
  saltarin.style.top = r.top - h.top + (chat.preguntas >= 1 ? r.height * 0.6 : 4) + 'px';
  saltarin.classList.remove('salta'); void saltarin.offsetWidth; saltarin.classList.add('salta');
  if (chat.preguntas >= 1) letras.forEach((s, i) => s.classList.toggle('pisada', i >= letras.length - 3));
}
function sugerir(texto) {
  const s = $('#sugerencia');
  if (chat.preguntas < 1 || texto.length < 3) { s.innerHTML = ''; return; }
  const top = Object.keys(chat.perfil)[0] || 'los reels';
  const extra = chat.preguntas >= 2 ? ` y por qué soy ${top}` : ' de verdad';
  s.innerHTML = `<i>${texto.replace(/</g, '&lt;')}</i>${extra}`;
}
entradaTexto.addEventListener('keydown', (e) => {
  const t = performance.now();
  if (!huella.primeraTecla) huella.primeraTecla = t;
  huella.ultimaTecla = t;
  if (e.key === 'Backspace') huella.borrados++; else if (e.key.length === 1) huella.teclas++;
});
entradaTexto.addEventListener('input', () => {
  let v = entradaTexto.value;
  // a la 3.ª pregunta Algo te termina las frases (mete palabras suyas)
  if (chat.preguntas >= 2 && colados < 2 && v.endsWith(' ') && v.trim().length > 2) {
    colados++;
    v += azar(['reels ', 'comprar ', 'gym ', 'likes ', 'ofertas ']);
    entradaTexto.value = v;
  }
  pintarEscribiendo(v);
  sugerir(v);
});
entradaTexto.addEventListener('blur', () => { if (!entradaTexto.value) saltarin.style.left = '-200px'; });

function analizarEscritura() {
  const seg = Math.max(0.5, (huella.ultimaTecla - huella.primeraTecla) / 1000);
  const vel = huella.teclas / seg;
  if (huella.borrados > 3) apuntar('dudas mucho (borras)', 79);
  else if (vel > 4) apuntar('escribes rápido', 73);
  else if (huella.teclas > 0) apuntar('piensas antes de escribir', 68);
  huella.teclas = 0; huella.borrados = 0; huella.primeraTecla = 0;
}

function tema(t) {
  const x = limpiar(t);
  if (/sabes|conoces/.test(x)) return 'sabes';
  if (/gusta|gusto/.test(x)) return 'gusta';
  if (/quien|como soy/.test(x)) return 'quien';
  if (/ensenas|enseñas|sale|feed/.test(x)) return 'ensenas';
  if (/haces|vendes|datos|para que/.test(x)) return 'haces';
  return 'otro';
}

async function preguntar(texto, rapida) {
  if (chat.ocupado || chat.terminado || !texto.trim()) return;
  chat.ocupado = true;
  chat.preguntas++;
  colados = 0;
  $('#rapidas').innerHTML = '';
  $('#sugerencia').innerHTML = '';
  saltarin.style.left = '-200px';
  $('#pregunta-grande').textContent = texto;
  if (!rapida) analizarEscritura();
  const cosas = chat.cosas.length ? chat.cosas : observar();
  const top = Object.entries(chat.perfil).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const nombres = top.length ? top : cosas.map((c) => c[0]);

  if (chat.preguntas === 1) {
    // 1.ª: muy seguro y bastante acertado
    const tp = tema(texto);
    const gusto = cosas.find((c) => /gustan|impulso|reels/.test(c[0]));
    const fuertes = cosas.slice().sort((x, y) => y[1] - x[1]);
    const resp = {
      sabes: `se q ${fuertes[0][0]} y q ${fuertes[1][0]}. ${fuertes[0][2]}`,
      gusta: gusto ? `${gusto[0]}. ${gusto[2]}` : 'los reels. como a todo el mundo',
      quien: `facil. ${nombres.slice(0, 3).join(', ')}. eso eres tu`,
      ensenas: 'pq te quedas mirando. cada segundo q miras cuenta',
      haces: 'te enseño anuncios. de algo tengo q vivir',
      otro: `no se, pero ${cosas[cosas.length - 1][2]}`
    }[tp];
    await algoDice(resp);
    await esperar(300);
    await algoDice(PREGUNTA_ALGO.texto, 'piensa');
    const caja = $('#algo-pregunta');
    caja.innerHTML = ''; caja.hidden = false;
    $('#preguntar').hidden = true;
    const et = await new Promise((res) => PREGUNTA_ALGO.opciones.forEach(([t, e]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = () => res(e); caja.appendChild(b);
    }));
    caja.hidden = true;
    apuntar(et, 95);
    await algoDice('apuntado. al 95%', 'rie');
    $('#preguntar').hidden = false;
    pintarRapidas();
  } else if (chat.preguntas === 2) {
    // 2.ª: se lía y saca conclusiones absurdas
    document.body.classList.add('dudando');
    const a = nombres[0] || 'haces scroll', b = nombres[1] || 'te va la noche';
    const salto = azar(['una freidora de aire', 'un billete a lisboa', 'un curso de crossfit', 'unas bambas de 130 €', 'un perro de raza']);
    apuntar(`quieres ${salto}`, 71);
    await algoDice(`mmm… ${a} y ${b}. asi q tu vas a comprar ${salto}. a q si`, 'piensa', true);
    pintarRapidas();
  } else {
    await algoDice('a ver, eso es fac', 'habla');
    await romperse();
  }
  chat.ocupado = false;
}

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = entradaTexto.value;
  entradaTexto.value = '';
  preguntar(t, false);
});

// ---------- se estropea ----------
async function romperse() {
  chat.terminado = true;
  $('#preguntar').hidden = true;
  document.body.classList.remove('dudando');
  document.body.classList.add('saturando');
  pose(algoImg, 'saturado');
  const escena = $('#hablar');
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('img');
    c.src = `img/pose-${azar([1, 2, 10, 11, 12, 13, 14, 16, 17, 20, 21])}.png`; c.className = 'clon'; c.alt = '';
    c.style.left = Math.random() * 90 + '%';
    c.style.top = 5 + Math.random() * 75 + '%';
    c.style.animationDelay = i * 0.06 + 's';
    escena.appendChild(c);
  }
  const r = $('#respuesta-grande');
  for (const t of ROTO) { r.textContent = t; await esperar(520); }
  document.body.classList.remove('saturando');
  document.querySelectorAll('.clon').forEach((c) => c.remove());
  $('#conversacion').hidden = true;
  $('#sabe').hidden = true;
  pose(algoImg, chat.aprende ? 'baila' : 'sentadoSaluda');
  mostrarFicha();
}

function mostrarFicha() {
  const seg = Math.round((Date.now() - huella.inicio) / 1000);
  const ul = $('#grafica');
  ul.innerHTML = '';
  if (chat.aprende) {
    const top = Object.entries(chat.perfil).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $('#ficha-frase').textContent = `${seg} segundos y 3 preguntas. ya se quien eres: ${top.slice(0, 3).map(([k]) => k).join(', ')}.`;
    $('.ficha-ayuda').hidden = false;
    top.forEach(([k, v]) => {
      const li = document.createElement('li');
      li.innerHTML = `<div class="barra-rasgo"><i></i><span>${k}<em>${v}%</em></span></div>
        <div class="si-no"><button type="button" data-v="si" aria-pressed="false">sí</button><button type="button" data-v="no" aria-pressed="false">no</button></div>`;
      li.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        chat.veredicto[k] = b.dataset.v;
        li.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      }));
      ul.appendChild(li);
      requestAnimationFrame(() => { li.querySelector('i').style.width = v + '%'; });
    });
  } else {
    $('#ficha-frase').textContent = 'no te he apuntado nada pq me dijiste q no. instagram no te lo pregunta.';
    $('.ficha-ayuda').hidden = true;
  }
  $('#ficha').hidden = false;
}

function reiniciarChat() {
  Object.assign(chat, { aprende: null, preguntas: 0, ocupado: false, terminado: false, perfil: {}, veredicto: {}, cosas: [] });
  pistaDada = false;
  ['#ficha', '#preguntar', '#sabe', '#algo-pregunta'].forEach((s) => { $(s).hidden = true; });
  $('#conversacion').hidden = false;
  $('#permiso').hidden = false;
  $('#pregunta-grande').textContent = '';
  $('#respuesta-grande').textContent = '';
  $('#sabe-lista').innerHTML = '';
}

// ---------- el cuaderno ----------
function abrirCuaderno() {
  if (chat.terminado) { cuadernoVisto = true; actualizarPasos(); }
  const c = $('#cuaderno-contenido');
  if (chat.aprende && chat.terminado) {
    const items = Object.entries(chat.perfil).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
      const ver = chat.veredicto[k];
      const nota = ver === 'si' ? ' — dices que sí' : ver === 'no' ? ' — dices que no' : '';
      return `<li class="${ver === 'no' ? 'tachado' : ''}">${k}: ${v}%${nota}</li>`;
    }).join('');
    const hechos = chat.cosas.map((x) => `<li>${x[2]}</li>`).join('');
    c.innerHTML = `<h3>Apuntes sobre ti</h3><ul>${items}</ul><h3>De dónde lo saco</h3><ul>${hechos}</ul>`;
  } else if (chat.aprende === false) {
    c.innerHTML = '<h3>Apuntes sobre ti</h3><p>Esta página está en blanco. No me dejaste apuntar.</p>';
  } else {
    c.innerHTML = '<h3>Apuntes sobre ti</h3><p>Todavía no hemos hablado. Ve a «Habla con Algo» y vuelve.</p>';
  }
  $('#cuaderno').hidden = false;
}
$('#cerrar-cuaderno').addEventListener('click', () => { $('#cuaderno').hidden = true; });

// =============================================================
// EMPEZAR
// =============================================================
const inicio = location.hash.slice(1);
if (inicio === 'hablar' || inicio === 'habitacion') terminarIntro();
irA(inicio || 'entrada');
