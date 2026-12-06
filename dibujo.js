"use strict";

/* =====================================================================
   ASPECTO DEL JUEGO: todo lo que se pinta en pantalla
   Las burbujas con comida dentro, el bar de fondo, el barril que dispara
   y Jarrita, la mascota. Las reglas del juego están en juego.js.
   ===================================================================== */

// Qué lleva dentro cada burbuja, según su color (la letra es la de niveles.js)
const COMIDA = { R: "🍅", Z: "🐟", V: "🥑", A: "🍺", M: "🍇", N: "🍊", C: "🧊" };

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
  const cuerpo = g.createRadialGradient(x - radio * 0.3, y - radio * 0.35, radio * 0.1, x, y, radio);
  cuerpo.addColorStop(0, color.claro);
  cuerpo.addColorStop(0.72, color.base);
  cuerpo.addColorStop(1, color.oscuro);
  g.fillStyle = cuerpo;
  g.beginPath();
  g.arc(x, y, radio - 1, 0, CIRCULO);
  g.fill();

  // La comida de dentro
  g.font = Math.round(radio * 1.02) + "px " + FUENTE_EMOJI;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#000";
  g.fillText(COMIDA[letra], x, y + radio * 0.08);

  // Borde y brillo de cristal
  g.strokeStyle = "rgba(255, 255, 255, 0.4)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x, y, radio - 1.8, 0, CIRCULO);
  g.stroke();
  g.fillStyle = "rgba(255, 255, 255, 0.6)";
  g.beginPath();
  g.ellipse(x - radio * 0.4, y - radio * 0.48, radio * 0.24, radio * 0.12, -0.6, 0, CIRCULO);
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
    if (n % 4 === 0 && n * paso > RADIO + 8) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, CIRCULO);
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
   JARRITA, LA MASCOTA (una jarra de cerveza con cara)
   animo: "tranquila", "contenta", "susto", "triste" o "fiesta"
   (x, y) es el punto del suelo donde se apoya.
   --------------------------------------------------------------------- */

function animoDeJarrita() {
  if (estado === "perdido") return "triste";
  if (estado === "ganado" || estado === "final") return "fiesta";
  if (reloj - ultimaExplosion < 0.7) return "contenta";
  const faltan = disparosQueFaltan();
  if (estado === "jugando" && faltan !== null && faltan <= 2) return "susto";
  return "tranquila";
}

function dibujarJarrita(g, x, y, animo, tiempo) {
  const ancho = 34;
  const alto = 40;
  const salta = animo === "contenta" || animo === "fiesta";
  const salto = salta ? -Math.abs(Math.sin(tiempo * 9)) * 8 : Math.sin(tiempo * 2.2) * 1.2;
  const tiembla = animo === "susto" ? Math.sin(tiempo * 50) * 1.2 : 0;
  const tinta = "#4a2c00";

  // Sombra en el suelo
  g.fillStyle = "rgba(0, 0, 0, 0.3)";
  g.beginPath();
  g.ellipse(x, y + 1, 20, 4, 0, 0, CIRCULO);
  g.fill();

  g.save();
  g.translate(x + tiembla, y + salto);
  g.lineJoin = "round";
  g.lineCap = "round";

  // Asa
  g.beginPath();
  g.arc(ancho / 2, -alto * 0.48, 10, -Math.PI / 2, Math.PI / 2);
  g.lineWidth = 9;
  g.strokeStyle = tinta;
  g.stroke();
  g.lineWidth = 4.5;
  g.strokeStyle = "#ffe9a8";
  g.stroke();

  // Vaso con cerveza
  const r = 6;
  g.beginPath();
  g.moveTo(-ancho / 2, -alto);
  g.lineTo(ancho / 2, -alto);
  g.lineTo(ancho / 2, -r);
  g.quadraticCurveTo(ancho / 2, 0, ancho / 2 - r, 0);
  g.lineTo(-ancho / 2 + r, 0);
  g.quadraticCurveTo(-ancho / 2, 0, -ancho / 2, -r);
  g.closePath();
  const cerveza = g.createLinearGradient(-ancho / 2, 0, ancho / 2, 0);
  cerveza.addColorStop(0, "#ffd95a");
  cerveza.addColorStop(0.5, "#ffb300");
  cerveza.addColorStop(1, "#f08a17");
  g.fillStyle = cerveza;
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = tinta;
  g.stroke();
  g.fillStyle = "rgba(255, 255, 255, 0.4)";
  g.fillRect(-ancho / 2 + 4, -alto + 13, 3.5, alto - 21);

  // Espuma: primero el contorno de todas las pompas, luego el relleno
  const espuma = [[-14, -alto, 8], [-5, -alto - 4, 9], [6, -alto - 3, 9], [15, -alto, 7.5]];
  g.lineWidth = 5;
  g.strokeStyle = tinta;
  for (const [ex, ey, er] of espuma) {
    g.beginPath();
    g.arc(ex, ey, er, 0, CIRCULO);
    g.stroke();
  }
  g.fillStyle = "#fffdf5";
  for (const [ex, ey, er] of espuma) {
    g.beginPath();
    g.arc(ex, ey, er, 0, CIRCULO);
    g.fill();
  }
  g.fillRect(-ancho / 2 + 1.5, -alto - 1, ancho - 3, 7);

  // Cara
  const ojosY = -alto * 0.5;
  const bocaY = -alto * 0.27;
  g.fillStyle = "rgba(255, 105, 140, 0.55)";
  g.beginPath();
  g.arc(-11, bocaY - 2, 3.2, 0, CIRCULO);
  g.arc(11, bocaY - 2, 3.2, 0, CIRCULO);
  g.fill();

  g.strokeStyle = tinta;
  g.fillStyle = tinta;
  g.lineWidth = 2.2;
  if (salta) {
    // Ojos cerrados de risa (^ ^) y boca abierta
    for (const ox of [-7, 7]) {
      g.beginPath();
      g.arc(ox, ojosY + 2, 3.4, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, bocaY - 1, 5.5, 0, Math.PI);
    g.closePath();
    g.fill();
    g.fillStyle = "#ff7a9c";
    g.beginPath();
    g.arc(0, bocaY + 2.5, 2.6, 0, CIRCULO);
    g.fill();
  } else if (animo === "susto") {
    // Ojos como platos y boca en "o"
    for (const ox of [-7, 7]) {
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ox, ojosY, 4.2, 0, CIRCULO);
      g.fill();
      g.stroke();
      g.fillStyle = tinta;
      g.beginPath();
      g.arc(ox, ojosY, 1.6, 0, CIRCULO);
      g.fill();
    }
    g.beginPath();
    g.ellipse(0, bocaY + 1, 2.6, 3.4, 0, 0, CIRCULO);
    g.fill();
  } else {
    for (const ox of [-7, 7]) {
      g.fillStyle = tinta;
      g.beginPath();
      g.ellipse(ox, ojosY, 2.6, 3.4, 0, 0, CIRCULO);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ox + 0.9, ojosY - 1.2, 1, 0, CIRCULO);
      g.fill();
    }
    g.beginPath();
    if (animo === "triste") g.arc(0, bocaY + 5, 5, Math.PI * 1.2, Math.PI * 1.8); // boca hacia abajo
    else g.arc(0, bocaY - 2, 5, Math.PI * 0.15, Math.PI * 0.85);                  // sonrisa
    g.stroke();
  }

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
    textoArcade(TEXTOS.siguiente, 58, CANON_Y - 14, 9, "#7df9ff", "center");
    dibujarBurbuja(58, CANON_Y + 14, siguiente, RADIO * 0.72);
  }
  dibujarJarrita(ctx, 292, ALTO - 8, animoDeJarrita(), reloj);
  dibujarBotonSonido();

  if (disparo) dibujarBurbuja(disparo.x, disparo.y, disparo.color);
  dibujarMarcador();
}
