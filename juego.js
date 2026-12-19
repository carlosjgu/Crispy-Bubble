"use strict";

/* =====================================================================
   MOTOR DEL JUEGO DE BURBUJAS
   Aquí están las reglas: apuntar, disparar, rebotar, explotar y caer.
   Lo demás vive en otros archivos:
     niveles.js -> los niveles        textos.js -> las frases en pantalla
     dibujo.js  -> el aspecto         sonido.js -> los efectos de sonido
   ===================================================================== */

// ---------- Medidas del tablero ----------
// Se trabaja siempre sobre un "papel" de 360 x 640 que luego se estira
// hasta ocupar la pantalla, así el juego se ve igual en cualquier móvil.
const ANCHO = 360;
const ALTO = 640;
const COLUMNAS = 9;                        // burbujas por fila (las filas impares tienen una menos)
const LADO = 16;                           // ancho del marco de madera a cada lado del tablero
const RADIO = (ANCHO - 2 * LADO) / (COLUMNAS * 2); // tamaño de cada burbuja
const ALTO_FILA = RADIO * Math.sqrt(3);    // separación entre filas (encajadas como un panal)
const ARRIBA = 58;                         // alto del marcador de arriba (la viga del marco)
const FILAS_MAX = 14;                      // si una burbuja llega a esta fila, se pierde
                                           // (14 y no 13: al estrechar las burbujas para el marco
                                           //  hizo falta una fila más de margen para no endurecerlo)
const Y_LIMITE = ARRIBA + (FILAS_MAX - 1) * ALTO_FILA + 2 * RADIO + 3;
const CANON_X = ANCHO / 2;
const CANON_Y = 592;

// ---------- Ajustes de sensación de juego ----------
const VELOCIDAD = 900;                     // rapidez de la burbuja disparada
const ANGULO_MAX = 80 * Math.PI / 180;     // cuánto se puede inclinar el cañón a cada lado
const MARGEN_CHOQUE = 0.88;                // <1 deja colar la burbuja por huecos estrechos
const LARGO_GUIA = 130;                    // longitud de la línea de puntos para apuntar
                                           // (corta a propósito: marca la dirección, no el destino;
                                           //  más alto = guía más larga = más fácil)

// ---------- Colores (la letra es la que se usa en niveles.js) ----------
const COLORES = {
  R: { claro: "#ff9e95", base: "#e53935", oscuro: "#8e1b18" }, // rojo
  Z: { claro: "#90caf9", base: "#1e88e5", oscuro: "#0d47a1" }, // azul
  V: { claro: "#b9f6a0", base: "#43a047", oscuro: "#1b5e20" }, // verde
  A: { claro: "#fff9c4", base: "#fdd835", oscuro: "#b58a00" }, // amarillo
  M: { claro: "#e1bee7", base: "#8e24aa", oscuro: "#4a148c" }, // morado
  N: { claro: "#ffe0b2", base: "#fb8c00", oscuro: "#a84300" }, // naranja
  C: { claro: "#e0f7fa", base: "#26c6da", oscuro: "#00838f" }, // celeste
  X: { claro: "#cfd4d6", base: "#8d979b", oscuro: "#4a5357" }, // piedra (no es un color: ver PIEDRA)
};

// La piedra (letra X en niveles.js) no explota con nada y nunca sale por el
// cañón: solo cae cuando se queda sin nada de lo que colgar.
const PIEDRA = "X";

// Al superar este nivel sale el regalo. Los niveles que vienen después son
// un extra: se pueden jugar o no, el regalo ya está ganado.
const NIVEL_DEL_REGALO = 10;

// ---------- Piezas de la página ----------
const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");
const aviso = document.getElementById("aviso");
const avisoTitulo = document.getElementById("aviso-titulo");
const avisoTexto = document.getElementById("aviso-texto");
const avisoBoton = document.getElementById("aviso-boton");
const inicio = document.getElementById("inicio");
const inicioTexto = document.getElementById("inicio-texto");
const inicioBoton = document.getElementById("inicio-boton");
const inicioRegalo = document.getElementById("inicio-regalo");
const inicioNiveles = document.getElementById("inicio-niveles");
const niveles = document.getElementById("niveles");
const nivelesLista = document.getElementById("niveles-lista");
const nivelesVolver = document.getElementById("niveles-volver");
const titulo = document.getElementById("titulo");
const final = document.getElementById("final");
const finalTexto = document.getElementById("final-texto");
const finalEscuchar = document.getElementById("final-escuchar");
const finalVale = document.getElementById("final-vale");
const finalVolver = document.getElementById("final-volver");
const mensaje = document.getElementById("mensaje"); // el audio del regalo

// ---------- Estado de la partida ----------
let modoPrueba = false;  // true si se ha abierto con ?nivel=N para probar un nivel suelto
let alPulsarAviso = null; // qué hace el botón del cartel (reintentar, siguiente nivel...)
let nivelActual = 0;     // qué nivel se está jugando (0 = el primero)
let rejilla = [];        // rejilla[fila][columna] = letra de color, o null si está vacío
let techo = 0;           // cuántas filas ha bajado el techo
let techoVisual = 0;     // lo mismo, pero suavizado para que se vea bajar poco a poco
let disparosHechos = 0;  // disparos desde la última vez que bajó el techo
let reloj = 0;           // segundos de partida (para el temblor de aviso)
let dedo = null;         // qué dedo (o ratón) está apuntando ahora mismo
let disparo = null;      // la burbuja que va volando, si la hay
let actual = null;       // color cargado en el cañón
let siguiente = null;    // color que vendrá después
let angulo = 0;          // hacia dónde apunta el cañón (0 = recto hacia arriba)
let estado = "inicio";   // "inicio", "jugando", "ganado", "perdido" o "final"
let toquesTitulo = 0;    // toques seguidos en el título (atajo oculto)
let ultimoToqueTitulo = 0;
let efectos = [];        // burbujas que están explotando o cayendo (solo adorno)
let ultimaExplosion = -10; // cuándo explotó el último grupo (para que la mascota lo celebre)

/* =====================================================================
   TEXTOS (las frases están en textos.js)
   ===================================================================== */

// Devuelve una frase de textos.js rellenando los huecos {nivel}, {total}...
function frase(clave, datos) {
  let resultado = TEXTOS[clave] || "";
  for (const nombre in datos || {}) {
    resultado = resultado.split("{" + nombre + "}").join(datos[nombre]);
  }
  return resultado;
}

// Coloca en la página las frases que no cambian durante la partida
function ponerTextos() {
  document.title = TEXTOS.titulo;
  titulo.textContent = TEXTOS.titulo;
  document.getElementById("subtitulo").textContent = TEXTOS.subtitulo;
  inicioRegalo.textContent = TEXTOS.verRegalo;
  inicioNiveles.textContent = TEXTOS.elegirNivel;
  document.getElementById("niveles-titulo").textContent = TEXTOS.nivelesTitulo;
  document.getElementById("niveles-texto").textContent = TEXTOS.nivelesTexto;
  nivelesVolver.textContent = TEXTOS.volver;
  document.getElementById("final-titulo").textContent = TEXTOS.finalTitulo;
  document.getElementById("vale-descargar").textContent = TEXTOS.descargar;
  finalVolver.textContent = TEXTOS.volver;
}

/* =====================================================================
   LA REJILLA (el panal donde se colocan las burbujas)
   ===================================================================== */

function columnasDeFila(f) {
  return f % 2 === 0 ? COLUMNAS : COLUMNAS - 1;
}

function yTecho() {
  return ARRIBA + techo * ALTO_FILA;
}

// Punto de la pantalla donde va el centro de la casilla (fila f, columna c)
function centro(f, c) {
  return {
    x: LADO + RADIO + c * 2 * RADIO + (f % 2 === 0 ? 0 : RADIO),
    y: yTecho() + RADIO + f * ALTO_FILA,
  };
}

// Las (hasta) seis casillas que tocan a una casilla dada
function vecinos(f, c) {
  const d = f % 2 === 0 ? -1 : 0;
  const lista = [
    [f, c - 1], [f, c + 1],
    [f - 1, c + d], [f - 1, c + d + 1],
    [f + 1, c + d], [f + 1, c + d + 1],
  ];
  return lista.filter(([vf, vc]) =>
    vf >= 0 && vf <= FILAS_MAX && vc >= 0 && vc < columnasDeFila(vf));
}

function coloresEnTablero() {
  const vistos = new Set();
  for (const fila of rejilla) {
    for (const burbuja of fila) {
      if (burbuja && burbuja !== PIEDRA) vistos.add(burbuja);
    }
  }
  return [...vistos];
}

// Solo salen colores que todavía quedan en el tablero
function colorAlAzar() {
  const quedan = coloresEnTablero();
  if (quedan.length === 0) return "R";
  return quedan[Math.floor(Math.random() * quedan.length)];
}

/* =====================================================================
   PROGRESO GUARDADO
   Se apunta en el propio móvil el nivel más alto al que se ha llegado
   (0 = el primero). Cuando se han completado todos, se guarda el número
   total de niveles. Este número solo sube: volver a jugar un nivel
   anterior desde el selector no hace perder lo avanzado.
   ===================================================================== */

const CLAVE_PROGRESO = "juego-burbujas-nivel";

function leerProgreso() {
  try {
    const n = parseInt(localStorage.getItem(CLAVE_PROGRESO), 10);
    if (n >= 0 && n <= NIVELES.length) return n;
  } catch (error) { /* si el móvil no deja guardar, se juega igual */ }
  return 0;
}

function guardarProgreso(n) {
  if (modoPrueba) return; // probando un nivel suelto no se toca el progreso
  if (n <= leerProgreso()) return; // rejugando un nivel anterior: no se retrocede
  try {
    localStorage.setItem(CLAVE_PROGRESO, String(n));
  } catch (error) { /* si el móvil no deja guardar, se juega igual */ }
}

// Una vez completado el juego, el regalo queda disponible para siempre
// en la pantalla de inicio, aunque vuelva a empezar desde el nivel 1.
const CLAVE_REGALO = "juego-burbujas-regalo";

function regaloDesbloqueado() {
  try {
    return localStorage.getItem(CLAVE_REGALO) === "1";
  } catch (error) {
    return false;
  }
}

function desbloquearRegalo() {
  if (modoPrueba) return;
  try {
    localStorage.setItem(CLAVE_REGALO, "1");
  } catch (error) { /* si el móvil no deja guardar, se juega igual */ }
}

/* =====================================================================
   PANTALLA DE INICIO Y CARTELES
   ===================================================================== */

function mostrarInicio() {
  const guardado = leerProgreso();
  const todoCompletado = guardado >= NIVELES.length;
  cargarNivel(todoCompletado ? 0 : guardado); // se ve de fondo
  estado = "inicio";

  const datos = { nivel: guardado + 1, total: NIVELES.length };
  if (todoCompletado) {
    inicioTexto.textContent = frase("inicioCompletado", datos);
    inicioBoton.textContent = TEXTOS.jugarOtraVez;
  } else if (guardado > 0) {
    inicioTexto.textContent = frase("inicioContinuar", datos);
    inicioBoton.textContent = TEXTOS.continuar;
  } else {
    inicioTexto.textContent = frase("inicioNuevo", datos);
    inicioBoton.textContent = TEXTOS.jugar;
  }
  inicioRegalo.classList.toggle("oculto", !regaloDesbloqueado());
  // El selector solo tiene sentido cuando ya hay más de un nivel abierto
  inicioNiveles.classList.toggle("oculto", guardado < 1);
  niveles.classList.add("oculto");
  aviso.classList.add("oculto");
  final.classList.add("oculto");
  inicio.classList.remove("oculto");
}

inicioRegalo.addEventListener("click", mostrarFinal);

inicioBoton.addEventListener("click", () => {
  prepararSonido();
  sonar("boton");
  let nivel = leerProgreso();
  if (nivel >= NIVELES.length) nivel = 0; // ya lo había completado todo: vuelve a empezar
  inicio.classList.add("oculto");
  cargarNivel(nivel);
});

// Selector de nivel: un botón por nivel. Los niveles a los que todavía no
// se ha llegado salen con candado y no se pueden pulsar.
function mostrarNiveles() {
  const alcanzado = Math.min(leerProgreso(), NIVELES.length - 1);
  nivelesLista.textContent = "";
  NIVELES.forEach((nivel, i) => {
    const boton = document.createElement("button");
    boton.type = "button";
    if (i > alcanzado) {
      boton.disabled = true;
      boton.textContent = "🔒";
    } else {
      boton.textContent = String(i + 1);
      if (i === alcanzado) boton.classList.add("va-por-aqui");
      boton.addEventListener("click", () => {
        prepararSonido();
        sonar("boton");
        niveles.classList.add("oculto");
        cargarNivel(i);
      });
    }
    nivelesLista.appendChild(boton);
  });
  inicio.classList.add("oculto");
  niveles.classList.remove("oculto");
}

inicioNiveles.addEventListener("click", mostrarNiveles);
nivelesVolver.addEventListener("click", mostrarInicio);

function mostrarAviso(titulo, texto, boton, accion) {
  avisoTitulo.textContent = titulo;
  avisoTexto.textContent = texto;
  avisoBoton.textContent = boton;
  alPulsarAviso = accion;
  aviso.classList.remove("oculto");
}

avisoBoton.addEventListener("click", () => {
  prepararSonido();
  sonar("boton");
  if (alPulsarAviso) alPulsarAviso();
});

/* =====================================================================
   PANTALLA FINAL: EL REGALO
   Un botón reproduce el audio (regalo/audio.m4a). Cuando termina de
   sonar, aparece el vale (regalo/vale.png) con su botón de descarga.
   ===================================================================== */

function pararMensaje() {
  try {
    mensaje.pause();
    mensaje.currentTime = 0;
  } catch (error) { /* el audio aún no estaba cargado: no hay nada que parar */ }
}

function mostrarFinal() {
  estado = "final";
  dedo = null;
  disparo = null;
  pararMensaje();
  finalTexto.textContent = TEXTOS.finalTexto;
  finalEscuchar.textContent = TEXTOS.escuchar;
  finalEscuchar.disabled = false;
  finalVale.classList.add("oculto");
  inicio.classList.add("oculto");
  aviso.classList.add("oculto");
  final.classList.remove("oculto");
}

function mostrarVale(audioFallido) {
  if (estado !== "final") return;
  finalTexto.textContent = audioFallido === true ? TEXTOS.valeSinAudio : TEXTOS.valeTexto;
  finalEscuchar.textContent = TEXTOS.escucharOtraVez;
  finalEscuchar.disabled = false;
  finalVale.classList.remove("oculto");
}

finalEscuchar.addEventListener("click", () => {
  finalEscuchar.disabled = true;
  finalEscuchar.textContent = TEXTOS.sonando;
  pararMensaje();
  // Si el audio no puede sonar (archivo que falta, móvil que lo bloquea),
  // no se la deja atascada: se enseña el vale igualmente.
  const intento = mensaje.play();
  if (intento && intento.catch) intento.catch(() => mostrarVale(true));
});

mensaje.addEventListener("ended", () => mostrarVale(false));

finalVolver.addEventListener("click", () => {
  pararMensaje();
  mostrarInicio();
});

/* =====================================================================
   ATAJO OCULTO: cinco toques seguidos en el título saltan al final
   (vale el título de la pantalla de inicio y el de arriba durante el juego)
   ===================================================================== */

function toqueEnTitulo() {
  const ahora = Date.now();
  toquesTitulo = ahora - ultimoToqueTitulo < 1500 ? toquesTitulo + 1 : 1;
  ultimoToqueTitulo = ahora;
  if (toquesTitulo >= 5) {
    toquesTitulo = 0;
    mostrarFinal();
  }
}

titulo.addEventListener("click", toqueEnTitulo);

/* =====================================================================
   EMPEZAR UN NIVEL
   ===================================================================== */

function cargarNivel(indice) {
  const nivel = NIVELES[indice];
  nivelActual = indice;

  rejilla = [];
  for (let f = 0; f <= FILAS_MAX; f++) {
    rejilla.push(new Array(columnasDeFila(f)).fill(null));
  }

  nivel.filas.forEach((texto, f) => {
    if (f >= FILAS_MAX) return;
    const letras = texto.replace(/\s/g, "").toUpperCase();
    for (let c = 0; c < columnasDeFila(f) && c < letras.length; c++) {
      if (COLORES[letras[c]]) rejilla[f][c] = letras[c];
    }
  });

  techo = 0;
  techoVisual = 0;
  disparosHechos = 0;
  dedo = null;
  disparo = null;
  efectos = [];
  angulo = 0;
  estado = "jugando";
  actual = colorAlAzar();
  siguiente = colorAlAzar();
  aviso.classList.add("oculto");
}

/* =====================================================================
   APUNTAR Y DISPARAR
   ===================================================================== */

// Gira el cañón hacia donde está el dedo (o el ratón).
// Devuelve false si el dedo está a la altura del cañón o por debajo:
// ahí no se apunta, y soltar el dedo en esa zona cancela el disparo.
function apuntar(evento) {
  const marco = lienzo.getBoundingClientRect();
  const x = (evento.clientX - marco.left) * ANCHO / marco.width;
  const y = (evento.clientY - marco.top) * ALTO / marco.height;
  if (y > CANON_Y - RADIO) return false;
  const a = Math.atan2(x - CANON_X, CANON_Y - y);
  angulo = Math.max(-ANGULO_MAX, Math.min(ANGULO_MAX, a));
  return true;
}

function disparar() {
  if (estado !== "jugando" || disparo) return;
  disparo = {
    x: CANON_X,
    y: CANON_Y,
    vx: Math.sin(angulo) * VELOCIDAD,
    vy: -Math.cos(angulo) * VELOCIDAD,
    color: actual,
  };
  actual = siguiente;
  siguiente = colorAlAzar();
  sonar("disparo");
}

// Con el dedo: tocar y arrastrar para apuntar, soltar para disparar.
// Con el ratón: mover para apuntar, clic para disparar.
lienzo.addEventListener("pointerdown", (evento) => {
  prepararSonido();
  const marco = lienzo.getBoundingClientRect();
  const x = (evento.clientX - marco.left) * ANCHO / marco.width;
  const y = (evento.clientY - marco.top) * ALTO / marco.height;
  // Un toque en el marcador de arriba no dispara: cuenta para el atajo oculto
  if (y < ARRIBA) {
    toqueEnTitulo();
    return;
  }
  // Botón del altavoz, abajo a la derecha
  if (x > ANCHO - LADO - 46 && y > ALTO - 54) {
    alternarSonido();
    return;
  }
  if (dedo !== null) return; // ya hay un dedo apuntando: se ignoran los demás
  dedo = evento.pointerId;
  try { lienzo.setPointerCapture(dedo); } catch (error) { /* no pasa nada */ }
  apuntar(evento);
});
lienzo.addEventListener("pointermove", (evento) => {
  if (evento.pointerId === dedo || (dedo === null && evento.pointerType === "mouse")) {
    apuntar(evento);
  }
});
lienzo.addEventListener("pointerup", (evento) => {
  if (evento.pointerId !== dedo) return;
  dedo = null;
  if (apuntar(evento)) disparar();
});
lienzo.addEventListener("pointercancel", (evento) => {
  if (evento.pointerId === dedo) dedo = null;
});
// Que una pulsación larga no abra el menú del navegador
lienzo.addEventListener("contextmenu", (evento) => evento.preventDefault());

/* =====================================================================
   MOVIMIENTO DE LA BURBUJA DISPARADA
   ===================================================================== */

// ¿Una burbuja en el punto (x, y) estaría tocando a alguna del tablero?
function tocaAlguna(x, y) {
  const limite = (2 * RADIO * MARGEN_CHOQUE) ** 2;
  const yPrimeraFila = yTecho() + RADIO;
  for (let f = 0; f <= FILAS_MAX; f++) {
    const dy = yPrimeraFila + f * ALTO_FILA - y;
    if (dy > 2 * RADIO || dy < -2 * RADIO) continue; // fila demasiado lejos: ni se mira
    const fila = rejilla[f];
    const xPrimera = LADO + RADIO + (f % 2 === 0 ? 0 : RADIO);
    for (let c = 0; c < fila.length; c++) {
      if (!fila[c]) continue;
      const dx = xPrimera + c * 2 * RADIO - x;
      if (dx * dx + dy * dy < limite) return true;
    }
  }
  return false;
}

function moverDisparo(dt) {
  // Se avanza a pasitos cortos para no "atravesar" ninguna burbuja
  const pasos = Math.max(1, Math.ceil(VELOCIDAD * dt / (RADIO / 2)));
  const t = dt / pasos;
  for (let i = 0; i < pasos; i++) {
    disparo.x += disparo.vx * t;
    disparo.y += disparo.vy * t;

    // Rebote en las paredes (los dos postes del marco)
    if (disparo.x < LADO + RADIO) {
      disparo.x = 2 * (LADO + RADIO) - disparo.x;
      disparo.vx = -disparo.vx;
      sonar("rebote");
    } else if (disparo.x > ANCHO - LADO - RADIO) {
      disparo.x = 2 * (ANCHO - LADO - RADIO) - disparo.x;
      disparo.vx = -disparo.vx;
      sonar("rebote");
    }

    // Se pega al tocar el techo o a otra burbuja
    if (disparo.y - RADIO <= yTecho() || tocaAlguna(disparo.x, disparo.y)) {
      pegarDisparo();
      return;
    }
  }
}

// Coloca la burbuja en el hueco libre más cercano a donde se ha parado
function pegarDisparo() {
  let mejor = null;
  let mejorDistancia = Infinity;
  for (let f = 0; f <= FILAS_MAX - techo; f++) {
    for (let c = 0; c < columnasDeFila(f); c++) {
      if (rejilla[f][c]) continue;
      // Solo valen huecos pegados al techo o a otra burbuja
      const apoyado = f === 0 || vecinos(f, c).some(([vf, vc]) => rejilla[vf][vc]);
      if (!apoyado) continue;
      const p = centro(f, c);
      const d = (p.x - disparo.x) ** 2 + (p.y - disparo.y) ** 2;
      if (d < mejorDistancia) {
        mejorDistancia = d;
        mejor = { f, c };
      }
    }
  }

  const color = disparo.color;
  disparo = null;
  if (!mejor) {
    terminar("perdido");
    return;
  }
  rejilla[mejor.f][mejor.c] = color;
  resolver(mejor.f, mejor.c);
}

/* =====================================================================
   REGLAS: EXPLOTAR, CAER, GANAR Y PERDER
   ===================================================================== */

// Todas las burbujas del mismo color unidas a la casilla (f, c)
function grupoDelMismoColor(f, c) {
  const color = rejilla[f][c];
  const grupo = [[f, c]];
  const visto = new Set([f + "," + c]);
  for (let i = 0; i < grupo.length; i++) {
    for (const [vf, vc] of vecinos(grupo[i][0], grupo[i][1])) {
      const clave = vf + "," + vc;
      if (visto.has(clave) || rejilla[vf][vc] !== color) continue;
      visto.add(clave);
      grupo.push([vf, vc]);
    }
  }
  return grupo;
}

// Las burbujas que ya no cuelgan del techo se caen
function soltarColgantes() {
  const sujetas = new Set();
  const cola = [];
  for (let c = 0; c < columnasDeFila(0); c++) {
    if (rejilla[0][c]) {
      sujetas.add("0," + c);
      cola.push([0, c]);
    }
  }
  for (let i = 0; i < cola.length; i++) {
    for (const [vf, vc] of vecinos(cola[i][0], cola[i][1])) {
      const clave = vf + "," + vc;
      if (sujetas.has(clave) || !rejilla[vf][vc]) continue;
      sujetas.add(clave);
      cola.push([vf, vc]);
    }
  }

  let caidas = 0;
  for (let f = 0; f <= FILAS_MAX; f++) {
    for (let c = 0; c < columnasDeFila(f); c++) {
      if (!rejilla[f][c] || sujetas.has(f + "," + c)) continue;
      const p = centro(f, c);
      efectos.push({
        tipo: "cae", x: p.x, y: p.y, color: rejilla[f][c],
        vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 160,
      });
      rejilla[f][c] = null;
      caidas++;
    }
  }
  return caidas;
}

// Cada cuántos disparos baja el techo en este nivel (0 = no baja nunca)
function disparosParaBajar() {
  return NIVELES[nivelActual].disparosParaBajar || 0;
}

// Disparos que faltan para que baje el techo (o null si no baja)
function disparosQueFaltan() {
  const cada = disparosParaBajar();
  return cada > 0 ? cada - disparosHechos : null;
}

// Aviso: las burbujas tiemblan cuando el techo está a punto de bajar
function temblor() {
  const faltan = disparosQueFaltan();
  if (faltan === null || faltan > 2 || estado !== "jugando") return 0;
  return Math.sin(reloj * 45) * (faltan === 1 ? 1.8 : 0.9);
}

function hayBurbujaEnLaLinea() {
  for (let f = 0; f <= FILAS_MAX; f++) {
    if (f + techo < FILAS_MAX) continue;
    if (rejilla[f].some((burbuja) => burbuja)) return true;
  }
  return false;
}

// Se llama cada vez que una burbuja se pega en (f, c)
function resolver(f, c) {
  const grupo = grupoDelMismoColor(f, c);
  if (grupo.length >= 3) {
    grupo.forEach(([gf, gc], i) => {
      const p = centro(gf, gc);
      efectos.push({ tipo: "explota", x: p.x, y: p.y, color: rejilla[gf][gc], t: -i * 0.03 });
      rejilla[gf][gc] = null;
    });
    const caidas = soltarColgantes();
    ultimaExplosion = reloj;
    sonar("explotar", grupo.length);
    if (caidas > 0) sonar("caer");
  } else {
    sonar("pegar");
  }

  const quedan = coloresEnTablero();
  if (quedan.length === 0) {
    // Si solo quedan piedras, el nivel está superado: se sueltan y caen
    for (let pf = 0; pf <= FILAS_MAX; pf++) {
      for (let pc = 0; pc < columnasDeFila(pf); pc++) {
        if (!rejilla[pf][pc]) continue;
        const p = centro(pf, pc);
        efectos.push({
          tipo: "cae", x: p.x, y: p.y, color: rejilla[pf][pc],
          vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 160,
        });
        rejilla[pf][pc] = null;
      }
    }
    terminar("ganado");
    return;
  }

  // Cada cierto número de disparos, el techo baja una fila
  const cada = disparosParaBajar();
  if (cada > 0) {
    disparosHechos++;
    if (disparosHechos >= cada) {
      disparosHechos = 0;
      techo++;
      sonar("techo");
    }
  }

  if (hayBurbujaEnLaLinea()) {
    terminar("perdido");
    return;
  }

  // La burbuja cargada y la siguiente NO se cambian aunque su color acabe de
  // desaparecer del tablero: hay que gastarlas (así lo pidió Carlos, da un
  // punto de dificultad al final). Las que salgan después sí serán solo de
  // colores que queden en el tablero: de eso se encarga colorAlAzar().
}

function terminar(resultado) {
  estado = resultado;
  const nivel = nivelActual;
  const total = NIVELES.length;
  const eraElUltimo = nivel + 1 >= total;
  const eraElDelRegalo = nivel + 1 === Math.min(NIVEL_DEL_REGALO, total);

  // El avance se guarda al instante, por si cierra el juego justo ahora
  if (resultado === "ganado") {
    guardarProgreso(nivel + 1);
    if (eraElDelRegalo) desbloquearRegalo();
  }

  sonar(resultado === "ganado" ? "ganar" : "perder");

  // Pequeña espera para que se vea la última explosión antes del cartel
  setTimeout(() => {
    if (estado !== resultado || nivelActual !== nivel) return;
    const datos = { nivel: nivel + 1, siguiente: nivel + 2, total: total };
    if (resultado === "perdido") {
      mostrarAviso(frase("perdidoTitulo", datos), frase("perdidoTexto", datos),
        TEXTOS.perdidoBoton, () => cargarNivel(nivel));
    } else if (eraElDelRegalo) {
      mostrarFinal(); // el regalo (al volver al inicio, puede seguir con los niveles extra)
    } else if (!eraElUltimo) {
      mostrarAviso(frase("superadoTitulo", datos), frase("superadoTexto", datos),
        TEXTOS.superadoBoton, () => cargarNivel(nivel + 1));
    } else {
      // Superado el último nivel extra: enhorabuena y vuelta al inicio
      mostrarAviso(frase("extraTitulo", datos), frase("extraTexto", datos),
        TEXTOS.extraBoton, mostrarInicio);
    }
  }, 700);
}

/* =====================================================================
   ANIMACIÓN (lo que cambia en cada instante)
   ===================================================================== */

function actualizar(dt) {
  reloj += dt;
  if (disparo) moverDisparo(dt);

  // El techo se desliza suavemente hasta su nueva posición
  techoVisual += (techo - techoVisual) * Math.min(1, dt * 14);
  if (Math.abs(techo - techoVisual) < 0.005) techoVisual = techo;

  for (const e of efectos) {
    if (e.tipo === "explota") {
      e.t += dt;
      if (e.t > 0.22) e.fin = true;
    } else {
      e.vy += 1800 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.y > ALTO + RADIO) e.fin = true;
    }
  }
  efectos = efectos.filter((e) => !e.fin);
}

/* =====================================================================
   ARRANQUE
   ===================================================================== */

// Ajusta la nitidez del dibujo al tamaño real de la pantalla
function ajustarTamano() {
  const marco = lienzo.getBoundingClientRect();
  const densidad = window.devicePixelRatio || 1;
  lienzo.width = Math.max(1, Math.round(marco.width * densidad));
  lienzo.height = Math.max(1, Math.round(marco.height * densidad));
  // Las burbujas y el fondo se vuelven a preparar para el nuevo tamaño
  crearSprites();
  crearFondo();
}

let instanteAnterior = 0;
function bucle(ahora) {
  const dt = Math.min((ahora - instanteAnterior) / 1000, 0.033);
  instanteAnterior = ahora;
  actualizar(dt);
  dibujar();
  requestAnimationFrame(bucle);
}

window.addEventListener("resize", ajustarTamano);
ajustarTamano();
ponerTextos();

// Para que se pueda instalar como app y abrir sin conexión (ver sw.js).
// Solo funciona en una dirección web, no abriendo el archivo con doble clic.
if (typeof navigator !== "undefined" && "serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => { /* sin esto el juego funciona igual */ });
}

// Ayuda para ajustar niveles: abrir la página con ?nivel=7 al final de la
// dirección salta directo al nivel 7, sin tocar el progreso guardado.
const nivelDePrueba = parseInt(new URLSearchParams(location.search).get("nivel"), 10);
if (nivelDePrueba >= 1 && nivelDePrueba <= NIVELES.length) {
  modoPrueba = true;
  inicio.classList.add("oculto");
  cargarNivel(nivelDePrueba - 1);
} else {
  mostrarInicio();
}
requestAnimationFrame(bucle);
