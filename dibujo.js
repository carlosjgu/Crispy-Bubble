"use strict";

/* =====================================================================
   ASPECTO DEL JUEGO: todo lo que se pinta en pantalla
   Las burbujas de colores, el bar de fondo, el barril que dispara
   y las dos mascotas (Caña, el pingüino camarero, y Tapa, la gata
   cocinera). Las reglas del juego están en juego.js.
   ===================================================================== */

const FUENTE_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const FUENTE_ARCADE = 'system-ui, "Arial Black", sans-serif';
const CIRCULO = Math.PI * 2;

// Cada burbuja y el fondo se pintan una sola vez y luego se "estampan":
// así el juego va fluido también en móviles modestos.
let sprites = {};
let fondoFijo = null;

// Pompitas que suben por el fondo, como en un vaso de cerveza
const POMPAS = [];
for (let i = 0; i < 18; i++) {
  POMPAS.push({ x: (i * 97 + 31) % 360, radio: 1.5 + (i % 4), velocidad: 14 + (i * 7) % 22, fase: i * 53 });
}

/* ---------------------------------------------------------------------
   BURBUJAS
   --------------------------------------------------------------------- */

function pintarBurbuja(g, x, y, radio, letra) {
  const color = COLORES[letra];

  // Bola de cristal de un solo color: clara arriba a la izquierda (donde le
  // da la luz) y oscura hacia el borde
  const cuerpo = g.createRadialGradient(x - radio * 0.35, y - radio * 0.4, radio * 0.05, x, y, radio);
  cuerpo.addColorStop(0, color.claro);
  cuerpo.addColorStop(0.42, color.base);
  cuerpo.addColorStop(1, color.oscuro);
  g.fillStyle = cuerpo;
  g.beginPath();
  g.arc(x, y, radio - 1, 0, CIRCULO);
  g.fill();

  // Luz que rebota por abajo a la derecha
  g.lineCap = "round";
  g.strokeStyle = "rgba(255, 255, 255, 0.3)";
  g.lineWidth = radio * 0.1;
  g.beginPath();
  g.arc(x, y, radio * 0.7, Math.PI * 0.1, Math.PI * 0.42);
  g.stroke();

  // Contorno fino
  g.strokeStyle = color.oscuro;
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(x, y, radio - 1.5, 0, CIRCULO);
  g.stroke();

  // Brillos: una mancha blanca y un puntito
  g.fillStyle = "rgba(255, 255, 255, 0.8)";
  g.beginPath();
  g.ellipse(x - radio * 0.36, y - radio * 0.43, radio * 0.3, radio * 0.16, -0.65, 0, CIRCULO);
  g.fill();
  g.beginPath();
  g.arc(x - radio * 0.63, y - radio * 0.1, radio * 0.07, 0, CIRCULO);
  g.fill();
}

function crearSprites() {
  const lado = Math.max(8, Math.ceil(2 * RADIO * lienzo.width / ANCHO));
  sprites = {};
  for (const letra of Object.keys(COLORES)) {
    const hoja = document.createElement("canvas");
    hoja.width = lado;
    hoja.height = lado;
    const g = hoja.getContext("2d");
    g.scale(lado / (2 * RADIO), lado / (2 * RADIO));
    pintarBurbuja(g, RADIO, RADIO, RADIO, letra);
    sprites[letra] = hoja;
  }
}

function dibujarBurbuja(x, y, letra, radio = RADIO, opacidad = 1) {
  const hoja = sprites[letra];
  if (!hoja) return;
  ctx.globalAlpha = opacidad;
  ctx.drawImage(hoja, x - radio, y - radio, 2 * radio, 2 * radio);
  ctx.globalAlpha = 1;
}

/* ---------------------------------------------------------------------
   FONDO, TECHO Y MARCADOR
   --------------------------------------------------------------------- */

function crearFondo() {
  fondoFijo = document.createElement("canvas");
  fondoFijo.width = lienzo.width;
  fondoFijo.height = lienzo.height;
  const g = fondoFijo.getContext("2d");
  g.scale(lienzo.width / ANCHO, lienzo.height / ALTO);

  // Pared del bar
  const pared = g.createLinearGradient(0, 0, 0, ALTO);
  pared.addColorStop(0, "#2d1a70");
  pared.addColorStop(0.7, "#171b4d");
  pared.addColorStop(1, "#0d1030");
  g.fillStyle = pared;
  g.fillRect(0, 0, ANCHO, ALTO);

  // Azulejos en rombo, muy suaves
  g.strokeStyle = "rgba(255, 255, 255, 0.04)";
  g.lineWidth = 1;
  for (let i = -ALTO; i < ANCHO + ALTO; i += 30) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + ALTO, ALTO);
    g.moveTo(i + ALTO, 0);
    g.lineTo(i, ALTO);
    g.stroke();
  }

  // Suelo, por debajo de la línea límite
  g.fillStyle = "rgba(0, 0, 0, 0.3)";
  g.fillRect(0, Y_LIMITE, ANCHO, ALTO - Y_LIMITE);

  // Marcador de arriba
  const marcador = g.createLinearGradient(0, 0, 0, ARRIBA);
  marcador.addColorStop(0, "#3a1468");
  marcador.addColorStop(1, "#1b0b3d");
  g.fillStyle = marcador;
  g.fillRect(0, 0, ANCHO, ARRIBA);
}

function dibujarPompas() {
  const recorrido = ALTO - ARRIBA;
  ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
  for (const pompa of POMPAS) {
    const y = ALTO + 6 - ((reloj * pompa.velocidad + pompa.fase) % recorrido);
    const x = pompa.x + Math.sin(reloj * 0.8 + pompa.fase) * 4;
    ctx.beginPath();
    ctx.arc(x, y, pompa.radio, 0, CIRCULO);
    ctx.fill();
  }
}

// Texto gordo con borde oscuro, como en las recreativas
function textoArcade(texto, x, y, tamano, color, alineado) {
  ctx.font = "900 " + tamano + "px " + FUENTE_ARCADE;
  ctx.textAlign = alineado;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.5, tamano * 0.22);
  ctx.strokeStyle = "#1b0633";
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = color;
  ctx.fillText(texto, x, y);
}

// El techo es la barra del bar: un tablón de madera que va bajando
function dibujarTecho() {
  const abajo = ARRIBA + techoVisual * ALTO_FILA;
  if (abajo > ARRIBA) {
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(0, ARRIBA, ANCHO, abajo - ARRIBA);
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    for (let y = ARRIBA + ALTO_FILA; y < abajo - 1; y += ALTO_FILA) {
      ctx.fillRect(0, y - 2, ANCHO, 2);
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    for (let x = 30; x < ANCHO; x += 75) {
      ctx.fillRect(x, ARRIBA, 2, abajo - ARRIBA);
    }
  }
  // Canto de la barra
  ctx.fillStyle = "#d9a15c";
  ctx.fillRect(0, abajo - 5, ANCHO, 3);
  ctx.fillStyle = "#4e2c0e";
  ctx.fillRect(0, abajo - 2, ANCHO, 2);
}

// Línea límite: si una burbuja la cruza, se pierde
function dibujarLimite() {
  ctx.strokeStyle = "rgba(255, 95, 162, 0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, Y_LIMITE);
  ctx.lineTo(ANCHO, Y_LIMITE);
  ctx.stroke();
  ctx.setLineDash([]);
}

function dibujarMarcador() {
  textoArcade(TEXTOS.titulo.toUpperCase(), ANCHO / 2, ARRIBA / 2 + 1, 18, "#ffe14d", "center");

  textoArcade(TEXTOS.marcadorNivel, 10, 13, 9, "#7df9ff", "left");
  textoArcade((nivelActual + 1) + "/" + NIVELES.length, 10, 32, 16, "#ffffff", "left");

  const faltan = disparosQueFaltan();
  if (faltan !== null) {
    textoArcade(TEXTOS.marcadorTecho, ANCHO - 10, 13, 9, "#7df9ff", "right");
    textoArcade(String(faltan), ANCHO - 10, 32, 16, faltan <= 2 ? "#ff6b6b" : "#ffffff", "right");
  }
}

/* ---------------------------------------------------------------------
   PUNTERÍA, BARRIL Y BOTÓN DE SONIDO
   --------------------------------------------------------------------- */

// Línea de puntos que enseña por dónde irá la burbuja (con rebote)
function dibujarGuia() {
  let x = CANON_X;
  let y = CANON_Y;
  let vx = Math.sin(angulo);
  const vy = -Math.cos(angulo);
  const paso = 6;
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  for (let n = 1; n * paso <= LARGO_GUIA; n++) {
    x += vx * paso;
    y += vy * paso;
    if (x < RADIO) { x = 2 * RADIO - x; vx = -vx; }
    else if (x > ANCHO - RADIO) { x = 2 * (ANCHO - RADIO) - x; vx = -vx; }
    if (y - RADIO <= yTecho() || tocaAlguna(x, y)) break;
    // Los puntos empiezan pasada la flecha y se van haciendo más pequeños
    if (n % 4 === 0 && n * paso > RADIO + 30) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2 - 1.2 * (n * paso / LARGO_GUIA), 0, CIRCULO);
      ctx.fill();
    }
  }
}

// El cañón es un barril de cerveza
function dibujarBarril() {
  const x = CANON_X;
  const boca = CANON_Y + 12;
  const medio = (boca + ALTO) / 2 + 8;

  ctx.beginPath();
  ctx.moveTo(x - 29, boca);
  ctx.lineTo(x + 29, boca);
  ctx.quadraticCurveTo(x + 44, medio, x + 36, ALTO + 8);
  ctx.lineTo(x - 36, ALTO + 8);
  ctx.quadraticCurveTo(x - 44, medio, x - 29, boca);
  ctx.closePath();
  const madera = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  madera.addColorStop(0, "#5f3513");
  madera.addColorStop(0.45, "#b0703a");
  madera.addColorStop(1, "#5f3513");
  ctx.fillStyle = madera;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#2e1705";
  ctx.stroke();

  // Duelas (las tablas del barril)
  ctx.strokeStyle = "rgba(46, 23, 5, 0.45)";
  ctx.lineWidth = 1;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, boca + 2);
    ctx.lineTo(x + dx * 1.25, ALTO);
    ctx.stroke();
  }

  // Aro de metal
  ctx.fillStyle = "#aab2bd";
  ctx.strokeStyle = "#2e1705";
  ctx.lineWidth = 1.5;
  ctx.fillRect(x - 33, boca + 8, 66, 6);
  ctx.strokeRect(x - 33, boca + 8, 66, 6);

  // Boca del barril
  ctx.fillStyle = "#2e1705";
  ctx.beginPath();
  ctx.ellipse(x, boca, 29, 6, 0, 0, CIRCULO);
  ctx.fill();
}

function dibujarFlecha() {
  ctx.save();
  ctx.translate(CANON_X, CANON_Y);
  ctx.rotate(angulo);
  ctx.beginPath();
  ctx.moveTo(0, -RADIO - 28);
  ctx.lineTo(10, -RADIO - 9);
  ctx.lineTo(-10, -RADIO - 9);
  ctx.closePath();
  ctx.fillStyle = "#ffe14d";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b0633";
  ctx.stroke();
  ctx.restore();
}

function dibujarBotonSonido() {
  const x = ANCHO - 24;
  const y = ALTO - 22;
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, CIRCULO);
  ctx.fill();
  ctx.font = "15px " + FUENTE_EMOJI;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(sonidoActivo ? "🔊" : "🔇", x, y + 1);
}

/* ---------------------------------------------------------------------
   LAS MASCOTAS: Caña (un pingüino camarero, a la izquierda del barril)
   y Tapa (una gata cocinera, a la derecha).
   animo: "tranquila", "contenta", "susto", "triste" o "fiesta"
   (x, y) es el punto del suelo donde se apoya cada una.
   --------------------------------------------------------------------- */

function animoDeMascotas() {
  if (estado === "perdido") return "triste";
  if (estado === "ganado" || estado === "final") return "fiesta";
  if (reloj - ultimaExplosion < 0.7) return "contenta";
  const faltan = disparosQueFaltan();
  if (estado === "jugando" && faltan !== null && faltan <= 2) return "susto";
  return "tranquila";
}

// Los ojos son iguales para las dos: cambian según el ánimo
function pintarOjos(g, animo, separacion, y, tinta) {
  g.strokeStyle = tinta;
  g.lineWidth = 2.2;
  for (const lado of [-1, 1]) {
    const x = lado * separacion;
    if (animo === "contenta" || animo === "fiesta") {
      // Ojos cerrados de risa (^ ^)
      g.beginPath();
      g.arc(x, y + 2, 3.4, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    } else if (animo === "susto") {
      // Ojos como platos
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(x, y, 4.4, 0, CIRCULO);
      g.fill();
      g.stroke();
      g.fillStyle = tinta;
      g.beginPath();
      g.arc(x, y, 1.6, 0, CIRCULO);
      g.fill();
    } else {
      g.fillStyle = tinta;
      g.beginPath();
      g.ellipse(x, y, 2.7, 3.5, 0, 0, CIRCULO);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(x + 0.9, y - 1.2, 1, 0, CIRCULO);
      g.fill();
      if (animo === "triste") {
        // Cejas caídas
        g.beginPath();
        g.moveTo(x + 4.5 * lado, y - 5.5);
        g.lineTo(x - 3 * lado, y - 8.5);
        g.stroke();
      }
    }
  }
}

function pintarColoretes(g, separacion, y) {
  g.fillStyle = "rgba(255, 105, 140, 0.55)";
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.arc(lado * separacion, y, 2.8, 0, CIRCULO);
    g.fill();
  }
}

// Un brazo, una pata o una aleta: cuelga del hombro y gira hacia fuera.
// giro: 0 = hacia abajo; cuanto más grande, más levantado.
function pintarBrazo(g, lado, hombroX, hombroY, giro, ancho, largo, color, tinta) {
  g.save();
  g.translate(lado * hombroX, hombroY);
  g.rotate(-lado * giro);
  g.beginPath();
  g.ellipse(0, largo * 0.8, ancho, largo, 0, 0, CIRCULO);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = tinta;
  g.stroke();
  g.restore();
}

function giroDeBrazos(animo, tiempo) {
  if (animo === "contenta" || animo === "fiesta") return 2.35 + Math.sin(tiempo * 18) * 0.25;
  if (animo === "susto") return 1.25;
  if (animo === "triste") return 0.12;
  return 0.4;
}

/* --- Caña, el pingüino camarero --- */

function pintarPinguino(g, animo, tiempo) {
  const tinta = "#141a33";
  const pluma = "#2f3a6b";
  const blanco = "#fffdf5";
  const naranja = "#ff9a1f";
  const alegre = animo === "contenta" || animo === "fiesta";
  g.scale(1.12, 1.12);

  // Patas
  g.lineWidth = 2;
  g.strokeStyle = tinta;
  g.fillStyle = naranja;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.ellipse(lado * 8, -2, 7, 3.6, 0, 0, CIRCULO);
    g.fill();
    g.stroke();
  }

  // Aletas (por detrás del cuerpo)
  const giro = giroDeBrazos(animo, tiempo);
  for (const lado of [-1, 1]) pintarBrazo(g, lado, 15, -31, giro, 4.6, 9.5, pluma, tinta);

  // Cuerpo
  g.beginPath();
  g.ellipse(0, -25, 18, 25, 0, 0, CIRCULO);
  g.fillStyle = pluma;
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = tinta;
  g.stroke();

  // Barriga y cara blancas
  g.fillStyle = blanco;
  g.beginPath();
  g.ellipse(0, -15, 12, 14, 0, 0, CIRCULO);
  g.fill();
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.arc(lado * 6.5, -33, 7.5, 0, CIRCULO);
    g.fill();
  }

  // Pajarita de camarero
  g.fillStyle = "#ff4d6d";
  g.lineWidth = 1.4;
  g.strokeStyle = tinta;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, -16.5);
    g.lineTo(lado * 7.5, -20.5);
    g.lineTo(lado * 7.5, -12.5);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.arc(0, -16.5, 2.3, 0, CIRCULO);
  g.fill();
  g.stroke();

  pintarColoretes(g, 11, -29);
  pintarOjos(g, animo, 6.5, -34.5, tinta);

  // Pico: cerrado, o abierto si está contento o asustado
  g.lineWidth = 1.4;
  g.strokeStyle = tinta;
  if (alegre || animo === "susto") {
    // Parte de abajo del pico (con la boca abierta) y, encima, la de arriba
    g.fillStyle = "#e07a00";
    g.beginPath();
    g.arc(0, -27.6, 4.2, 0, Math.PI);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#7a1f2b";
    g.beginPath();
    g.arc(0, -27.4, 2.4, 0, Math.PI);
    g.closePath();
    g.fill();
    g.fillStyle = naranja;
    g.beginPath();
    g.moveTo(-5, -31.4);
    g.lineTo(5, -31.4);
    g.lineTo(0, -27.2);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    g.fillStyle = naranja;
    g.beginPath();
    g.moveTo(-4.8, -30.5);
    g.lineTo(4.8, -30.5);
    g.lineTo(0, -24.6);
    g.closePath();
    g.fill();
    g.stroke();
    if (animo === "triste") {
      // Pico torcido hacia abajo
      g.beginPath();
      g.moveTo(-3, -27.2);
      g.quadraticCurveTo(0, -29, 3, -27.2);
      g.stroke();
    }
  }
}

/* --- Tapa, la gata cocinera --- */

function pintarGata(g, animo, tiempo) {
  const tinta = "#5a2c0a";
  const pelo = "#ffb347";
  const crema = "#fff1d6";
  const rosa = "#ff8fab";
  const blanco = "#fffdf5";
  const alegre = animo === "contenta" || animo === "fiesta";

  // Cola, que se menea (más deprisa si está contenta)
  const meneo = Math.sin(tiempo * (alegre ? 12 : 3)) * (alegre ? 5 : 2.5);
  g.beginPath();
  g.moveTo(9, -6);
  g.bezierCurveTo(23, -3, 28 + meneo * 0.4, -16, 22 + meneo, -28);
  g.lineWidth = 8.5;
  g.strokeStyle = tinta;
  g.stroke();
  g.lineWidth = 4.5;
  g.strokeStyle = pelo;
  g.stroke();

  // Patitas de delante (por detrás del cuerpo)
  const giro = giroDeBrazos(animo, tiempo);
  for (const lado of [-1, 1]) pintarBrazo(g, lado, 10.5, -20, giro, 3.8, 6.5, pelo, tinta);

  // Cuerpo con delantal
  g.strokeStyle = tinta;
  g.lineWidth = 2.5;
  g.fillStyle = pelo;
  g.beginPath();
  g.ellipse(0, -12, 13.5, 12, 0, 0, CIRCULO);
  g.fill();
  g.stroke();
  g.fillStyle = blanco;
  g.beginPath();
  g.ellipse(0, -9.5, 8.5, 8.5, 0, 0, CIRCULO);
  g.fill();

  // Pies
  g.lineWidth = 2;
  g.fillStyle = pelo;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.ellipse(lado * 7, -1.5, 5.5, 3, 0, 0, CIRCULO);
    g.fill();
    g.stroke();
  }

  // Orejas (por detrás de la cabeza)
  g.lineWidth = 2.5;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(lado * 18, -38);
    g.lineTo(lado * 17.5, -56);
    g.lineTo(lado * 5, -48);
    g.closePath();
    g.fillStyle = pelo;
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(lado * 15.5, -43);
    g.lineTo(lado * 15.5, -51.5);
    g.lineTo(lado * 9.5, -47.5);
    g.closePath();
    g.fillStyle = rosa;
    g.fill();
  }

  // Cabeza
  g.beginPath();
  g.ellipse(0, -35, 19, 15.5, 0, 0, CIRCULO);
  g.fillStyle = pelo;
  g.fill();
  g.stroke();

  // Gorro de cocinera: primero el contorno de las tres pompas, luego el relleno
  const gorro = [[-7, -58, 6], [0, -60.5, 7], [7, -58, 6]];
  g.lineWidth = 4.5;
  for (const [gx, gy, gr] of gorro) {
    g.beginPath();
    g.arc(gx, gy, gr, 0, CIRCULO);
    g.stroke();
  }
  g.fillStyle = blanco;
  for (const [gx, gy, gr] of gorro) {
    g.beginPath();
    g.arc(gx, gy, gr, 0, CIRCULO);
    g.fill();
  }
  g.lineWidth = 2;
  g.fillRect(-10, -54.5, 20, 6.5);
  g.strokeRect(-10, -54.5, 20, 6.5);

  // Bigotes
  g.lineWidth = 1.2;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(lado * 12.5, -31.5);
    g.lineTo(lado * 23.5, -33.5);
    g.moveTo(lado * 12.5, -29);
    g.lineTo(lado * 23.5, -28);
    g.stroke();
  }

  // Hocico
  g.fillStyle = crema;
  g.beginPath();
  g.ellipse(0, -30, 8.5, 6, 0, 0, CIRCULO);
  g.fill();

  pintarColoretes(g, 13.5, -32);
  pintarOjos(g, animo, 8, -38, tinta);

  // Boca
  g.strokeStyle = tinta;
  g.lineWidth = 1.6;
  if (alegre) {
    g.fillStyle = tinta;
    g.beginPath();
    g.arc(0, -30.5, 4.6, 0, Math.PI);
    g.closePath();
    g.fill();
    g.fillStyle = rosa;
    g.beginPath();
    g.arc(0, -27.6, 2.1, 0, CIRCULO);
    g.fill();
  } else if (animo === "susto") {
    g.fillStyle = tinta;
    g.beginPath();
    g.ellipse(0, -28.3, 2.4, 3, 0, 0, CIRCULO);
    g.fill();
  } else if (animo === "triste") {
    g.beginPath();
    g.arc(0, -25.6, 3.6, Math.PI * 1.2, Math.PI * 1.8);
    g.stroke();
  } else {
    // Boquita de gato (una "w")
    for (const lado of [-1, 1]) {
      g.beginPath();
      g.arc(lado * 2.4, -30.6, 2.4, 0, Math.PI);
      g.stroke();
    }
  }

  // Nariz
  g.fillStyle = rosa;
  g.beginPath();
  g.moveTo(-2.3, -34);
  g.lineTo(2.3, -34);
  g.lineTo(0, -31.4);
  g.closePath();
  g.fill();
}

// cual: "pinguino" o "gata"
function dibujarMascota(g, cual, x, y, animo, tiempo) {
  const alegre = animo === "contenta" || animo === "fiesta";
  const salto = alegre ? -Math.abs(Math.sin(tiempo * 9)) * 8 : Math.sin(tiempo * 2.2) * 1.2;
  const tiembla = animo === "susto" ? Math.sin(tiempo * 50) * 1.2 : 0;

  // Sombra en el suelo
  g.fillStyle = "rgba(0, 0, 0, 0.3)";
  g.beginPath();
  g.ellipse(x, y + 1, 20, 4, 0, 0, CIRCULO);
  g.fill();

  g.save();
  g.translate(x + tiembla, y + salto);
  g.lineJoin = "round";
  g.lineCap = "round";
  if (cual === "pinguino") pintarPinguino(g, animo, tiempo);
  else pintarGata(g, animo, tiempo);
  g.restore();
}

/* ---------------------------------------------------------------------
   EL CUADRO COMPLETO
   --------------------------------------------------------------------- */

function dibujar() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fondoFijo) ctx.drawImage(fondoFijo, 0, 0);
  ctx.setTransform(lienzo.width / ANCHO, 0, 0, lienzo.height / ALTO, 0, 0);

  dibujarPompas();
  dibujarTecho();
  dibujarLimite();

  // Las burbujas del tablero (con el temblor de aviso y el deslizamiento del techo)
  const tiembla = temblor();
  const desliza = (techoVisual - techo) * ALTO_FILA;
  for (let f = 0; f <= FILAS_MAX; f++) {
    for (let c = 0; c < columnasDeFila(f); c++) {
      if (!rejilla[f][c]) continue;
      const p = centro(f, c);
      dibujarBurbuja(p.x + tiembla, p.y + desliza, rejilla[f][c]);
    }
  }

  for (const e of efectos) {
    if (e.tipo === "explota") {
      const avance = Math.max(0, e.t) / 0.22;
      dibujarBurbuja(e.x, e.y, e.color, RADIO * (1 + 0.5 * avance), 1 - avance);
    } else {
      dibujarBurbuja(e.x, e.y, e.color);
    }
  }

  if (estado === "jugando" && !disparo) dibujarGuia();

  dibujarBarril();
  dibujarFlecha();
  if (actual) dibujarBurbuja(CANON_X, CANON_Y, actual);
  if (siguiente) {
    textoArcade(TEXTOS.siguiente, 42, CANON_Y - 14, 9, "#7df9ff", "center");
    dibujarBurbuja(42, CANON_Y + 14, siguiente, RADIO * 0.72);
  }
  // Las mascotas, una a cada lado del barril (la gata salta un pelín a destiempo)
  const animo = animoDeMascotas();
  dibujarMascota(ctx, "pinguino", 104, ALTO - 8, animo, reloj);
  dibujarMascota(ctx, "gata", 256, ALTO - 8, animo, reloj + 0.17);
  dibujarBotonSonido();

  if (disparo) dibujarBurbuja(disparo.x, disparo.y, disparo.color);
  dibujarMarcador();
}
