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
let sprites = {};         // las burbujas brillantes (niveles de terraza)
let spritesTiza = {};     // las mismas, pintadas a tiza (niveles de pizarra)
let fondoFijo = null;
let nivelDelFondo = -1;   // para qué nivel está pintado el fondo ahora mismo
let chapaGrande = null;   // las dos ruedas del mecanismo de disparo
let chapaChica = null;

// Letra "de mano" para lo que va escrito a tiza. Cada móvil tiene las suyas:
// se usa la primera de la lista que exista.
const FUENTE_TIZA = '"Segoe Print", "Chalkboard SE", "Bradley Hand", "Comic Sans MS", casual, cursive';

/* Un decorado para cada nivel. Hay dos estilos y se van alternando:

   "terraza": una terraza de verano. Pared encalada, columnas y zócalo de
   azulejos, toldo de rayas con el marcador en placas de cerámica y una
   maceta de barro. Se le pueden cambiar:
     color   el de los azulejos
     oscuro  el mismo, más oscuro (bordes, placas y relleno de la pantalla)
     toldo   las rayas del toldo
     acento  el detalle de los azulejos y la flecha
     dibujo  el dibujo del azulejo: "flor", "aspa" o "damero"
     pared   el tono de la pared, arriba y abajo

   "pizarra": una pizarra de colegio escrita a tiza, con su marco de madera
   y, en una esquina, la frase de textos.js (pizarra: "Profe Cris"). Se le
   pueden cambiar:
     pizarra   el color de la pizarra, arriba y abajo
     madera    los dos colores del marco (oscuro y claro)
     tiza      el color con el que está escrita la frase
     garabato  el dibujito de la otra esquina: "sumas", "manzana", "abc",
               "sol" o "corazon"

   Si hubiera más niveles que decorados, se repiten. */
const DECORADOS = [
  { estilo: "terraza", color: "#2459b0", oscuro: "#163a7a", toldo: "#2f6ec4", acento: "#f2b632", dibujo: "flor",
    pared: ["#fffaf0", "#f3e6cd"] },                                             // 1: azul cobalto
  { estilo: "pizarra", pizarra: ["#2a4038", "#1c2b25"], madera: ["#553414", "#c08c50"],
    tiza: "#ffffff", garabato: "sumas" },                                        // 2: verde de toda la vida
  { estilo: "terraza", color: "#1f8a5b", oscuro: "#0f5236", toldo: "#2a9d6a", acento: "#f2b632", dibujo: "aspa",
    pared: ["#fffbf2", "#eeedd6"] },                                             // 3: verde botella
  { estilo: "pizarra", pizarra: ["#33404c", "#1f2831"], madera: ["#6a4a22", "#d1a566"],
    tiza: "#ffe98a", garabato: "manzana" },                                      // 4: gris pizarra
  { estilo: "terraza", color: "#c2452f", oscuro: "#7a2415", toldo: "#d4553c", acento: "#f2b632", dibujo: "damero",
    pared: ["#fff8ee", "#f6e2cf"] },                                             // 5: rojo teja
  { estilo: "pizarra", pizarra: ["#22344f", "#16233a"], madera: ["#3b2110", "#8f562b"],
    tiza: "#ffffff", garabato: "abc" },                                          // 6: azul marino
  { estilo: "terraza", color: "#d39a1c", oscuro: "#7d5206", toldo: "#e6ad2c", acento: "#2459b0", dibujo: "flor",
    pared: ["#fffdf4", "#f5ecc9"] },                                             // 7: amarillo albero
  { estilo: "pizarra", pizarra: ["#1f4244", "#132c30"], madera: ["#45300f", "#a87a31"],
    tiza: "#ffe98a", garabato: "sol" },                                          // 8: verde azulado
  { estilo: "terraza", color: "#1a9aa6", oscuro: "#0d5d68", toldo: "#22aab6", acento: "#ff8a5c", dibujo: "aspa",
    pared: ["#fbfdf8", "#e3efe6"] },                                             // 9: turquesa
  { estilo: "pizarra", pizarra: ["#2b2d31", "#18191c"], madera: ["#553414", "#c08c50"],
    tiza: "#ffb3cf", garabato: "corazon" },                                      // 10: pizarra negra
];
/* Los niveles 21 en adelante transcurren en el "espacio": cielo de estrellas
   con nebulosas, marco de metal, el marcador en pantallas y, de suelo, la
   superficie de una luna. Se le pueden cambiar:
     cielo     el color del cielo, arriba y abajo
     nebulosa  el color de las nubes de gas
     color     el de las luces (pantallas, filo del marco, rueda)
     oscuro    el de los bordes y el relleno de la pantalla
     acento    el de la flecha y los números
     metal     los dos colores del marco (oscuro y claro)
     suelo     el color de la luna de abajo
     astro     lo que se ve al fondo: "anillos", "planeta", "luna", "cometa",
               "galaxia" o "sol"; astroColor es su color y astroX / astroY
               dónde va. */
const ESPACIOS = [
  { estilo: "espacio", cielo: ["#070b24", "#1a1147"], nebulosa: "#7b3fd1", color: "#35c8ff", oscuro: "#0c1226",
    acento: "#ffd34d", metal: ["#222c46", "#8a9bbd"], suelo: "#8d93a8", astro: "anillos", astroColor: "#e8b66a",
    astroX: 268, astroY: 420 },                                                   // 21: violeta, con un planeta de anillos
  { estilo: "espacio", cielo: ["#04121f", "#0b2f3f"], nebulosa: "#1fa39a", color: "#5dffc4", oscuro: "#081a22",
    acento: "#ffe98a", metal: ["#1d3238", "#7fa6a8"], suelo: "#7f9a96", astro: "luna", astroColor: "#d9dde6",
    astroX: 86, astroY: 400 },                                                    // 22: verde aurora, con una luna
  { estilo: "espacio", cielo: ["#160a12", "#3a1220"], nebulosa: "#d1503f", color: "#ff9a5c", oscuro: "#1c0c12",
    acento: "#ffe14d", metal: ["#3a2426", "#b08a7c"], suelo: "#b06a4c", astro: "planeta", astroColor: "#d8643c",
    astroX: 276, astroY: 380 },                                                   // 23: rojizo, con un planeta rojo
  { estilo: "espacio", cielo: ["#050a1c", "#0f2452"], nebulosa: "#2f6fe0", color: "#8fd0ff", oscuro: "#091530",
    acento: "#ffffff", metal: ["#1c2a4c", "#7f96c8"], suelo: "#8a98b8", astro: "cometa", astroColor: "#bfe6ff",
    astroX: 92, astroY: 372 },                                                    // 24: azul, con un cometa
  { estilo: "espacio", cielo: ["#0d0820", "#2a0f3f"], nebulosa: "#c23fb0", color: "#ff8fe0", oscuro: "#150a26",
    acento: "#9ff2ff", metal: ["#2c1f40", "#9a86b8"], suelo: "#9a8aa8", astro: "galaxia", astroColor: "#ffd0f2",
    astroX: 262, astroY: 408 },                                                   // 25: rosa, con una galaxia
  { estilo: "espacio", cielo: ["#07101a", "#152a3a"], nebulosa: "#4f8fb0", color: "#ffd34d", oscuro: "#0a1620",
    acento: "#ff8a5c", metal: ["#26323c", "#93a4b0"], suelo: "#a8a08a", astro: "sol", astroColor: "#ffc94a",
    astroX: 82, astroY: 414 },                                                    // 26: gris azulado, con un sol lejano
  { estilo: "espacio", cielo: ["#0a0a26", "#231a55"], nebulosa: "#5a4fe0", color: "#a9a2ff", oscuro: "#0e0c2c",
    acento: "#ffd34d", metal: ["#24234a", "#8c8ac4"], suelo: "#8f8fb4", astro: "planeta", astroColor: "#4f9de0",
    astroX: 270, astroY: 430 },                                                   // 27: añil, con un planeta azul
  { estilo: "espacio", cielo: ["#04140f", "#0d3324"], nebulosa: "#3fb86a", color: "#b6ff6a", oscuro: "#071a12",
    acento: "#ffffff", metal: ["#1c3226", "#84a890"], suelo: "#8aa07a", astro: "anillos", astroColor: "#9fd8c0",
    astroX: 90, astroY: 392 },                                                    // 28: verde, con otro planeta de anillos
  { estilo: "espacio", cielo: ["#120807", "#33160c"], nebulosa: "#e08a2f", color: "#ffb84d", oscuro: "#1a0d08",
    acento: "#9ff2ff", metal: ["#36261c", "#b09478"], suelo: "#b08a5c", astro: "luna", astroColor: "#f0d8b0",
    astroX: 270, astroY: 396 },                                                   // 29: ámbar, con una luna
  { estilo: "espacio", cielo: ["#020308", "#150a2e"], nebulosa: "#8a3fe0", color: "#ff5d9e", oscuro: "#08060f",
    acento: "#ffe14d", metal: ["#1e1a2e", "#8a84a8"], suelo: "#8a84a0", astro: "galaxia", astroColor: "#c9b0ff",
    astroX: 180, astroY: 410 },                                                   // 30: negro, con la galaxia en el centro
];
const PRIMER_NIVEL_DEL_ESPACIO = 20;   // (0 = el primero): del nivel 21 en adelante
const FUENTE_PANTALLA = '"Consolas", "Menlo", "Roboto Mono", "DejaVu Sans Mono", monospace';

// El decorado que le toca a un nivel (0 = el primero)
function decoradoDe(indice) {
  if (indice >= PRIMER_NIVEL_DEL_ESPACIO) {
    return ESPACIOS[(indice - PRIMER_NIVEL_DEL_ESPACIO) % ESPACIOS.length];
  }
  return DECORADOS[indice % DECORADOS.length];
}

let decorado = DECORADOS[0];  // el del nivel que se está jugando
let colorTecho = "#7a4a21";   // en la pizarra, el tablón que baja es de la madera del marco

function enPizarra() {
  return decorado.estilo === "pizarra";
}

function enEspacio() {
  return decorado.estilo === "espacio";
}

// Números "al azar" que salen siempre iguales: así las manchas de la pared y
// los trazos de tiza no cambian cada vez que se repinta el fondo
function azarFijo(semilla) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Pompitas que suben por el fondo, como en un vaso de cerveza
const POMPAS = [];
for (let i = 0; i < 18; i++) {
  POMPAS.push({ x: (i * 97 + 31) % 360, radio: 1.5 + (i % 4), velocidad: 14 + (i * 7) % 22, fase: i * 53 });
}

/* ---------------------------------------------------------------------
   BURBUJAS
   --------------------------------------------------------------------- */

// Grietas de la piedra (valen para los dos estilos)
function pintarGrietas(g, x, y, radio, color, ancho) {
  g.strokeStyle = color;
  g.lineWidth = ancho;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(x - radio * 0.15, y - radio * 0.78);
  g.lineTo(x + radio * 0.08, y - radio * 0.3);
  g.lineTo(x - radio * 0.22, y + radio * 0.05);
  g.lineTo(x + radio * 0.05, y + radio * 0.5);
  g.moveTo(x + radio * 0.08, y - radio * 0.3);
  g.lineTo(x + radio * 0.52, y - radio * 0.12);
  g.moveTo(x - radio * 0.22, y + radio * 0.05);
  g.lineTo(x - radio * 0.62, y + radio * 0.22);
  g.stroke();
}

// La piedra: mate, sin brillos de cristal, con grietas
function pintarPiedra(g, x, y, radio) {
  const color = COLORES[PIEDRA];
  const cuerpo = g.createRadialGradient(x - radio * 0.3, y - radio * 0.35, radio * 0.1, x, y, radio);
  cuerpo.addColorStop(0, color.claro);
  cuerpo.addColorStop(0.6, color.base);
  cuerpo.addColorStop(1, color.oscuro);
  g.fillStyle = cuerpo;
  g.beginPath();
  g.arc(x, y, radio - 1, 0, CIRCULO);
  g.fill();
  // Motas
  const azar = azarFijo(97);
  for (let i = 0; i < 14; i++) {
    const a = azar() * CIRCULO;
    const d = azar() * radio * 0.75;
    g.fillStyle = i % 2 ? "rgba(255, 255, 255, 0.22)" : "rgba(40, 48, 52, 0.25)";
    g.beginPath();
    g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, radio * 0.06, 0, CIRCULO);
    g.fill();
  }
  pintarGrietas(g, x, y, radio, "#3a4347", radio * 0.09);
  g.strokeStyle = "#353d41";
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y, radio - 1.5, 0, CIRCULO);
  g.stroke();
}

function pintarBurbuja(g, x, y, radio, letra) {
  if (letra === PIEDRA) {
    pintarPiedra(g, x, y, radio);
    return;
  }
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

// La misma burbuja, pintada con tizas de colores (para los niveles de pizarra):
// rellena a rayas, con el contorno y el brillo en tiza blanca
function pintarBurbujaTiza(g, x, y, radio, letra) {
  const color = COLORES[letra];
  const azar = azarFijo(letra.charCodeAt(0) * 31 + 7);

  g.save();
  g.beginPath();
  g.arc(x, y, radio - 2, 0, CIRCULO);
  g.clip();
  g.fillStyle = mezcla(color.base, "#1e2a26", 0.2);
  g.fillRect(x - radio, y - radio, 2 * radio, 2 * radio);
  g.strokeStyle = mezcla(color.claro, color.base, 0.35, 0.7);
  g.lineWidth = radio * 0.095;
  g.lineCap = "round";
  for (let d = -radio; d < 2.4 * radio; d += radio * 0.2) {
    g.beginPath();
    g.moveTo(x + d + azar(), y - radio);
    g.lineTo(x + d - radio * 1.2 + azar(), y + radio);
    g.stroke();
  }
  g.restore();

  // Contorno a mano: dos pasadas que no coinciden del todo
  for (let pasada = 0; pasada < 2; pasada++) {
    g.strokeStyle = "rgba(255, 255, 255, " + (pasada ? 0.45 : 0.88) + ")";
    g.lineWidth = pasada ? 0.8 : 1.5;
    g.beginPath();
    const inicio = azar() * 6;
    g.ellipse(x + (azar() - 0.5), y + (azar() - 0.5), radio - 2 + (azar() - 0.5), radio - 2 + (azar() - 0.5),
      0, inicio, inicio + CIRCULO + 0.5);
    g.stroke();
  }

  // La piedra no brilla: lleva grietas de tiza
  if (letra === PIEDRA) {
    pintarGrietas(g, x, y, radio, "rgba(255, 255, 255, 0.9)", radio * 0.1);
    return;
  }

  // Brillo
  g.strokeStyle = "rgba(255, 255, 255, 0.92)";
  g.lineWidth = radio * 0.11;
  g.lineCap = "round";
  g.beginPath();
  g.arc(x, y, radio * 0.56, Math.PI * 1.1, Math.PI * 1.43);
  g.stroke();
}

function crearSprites() {
  const lado = Math.max(8, Math.ceil(2 * RADIO * lienzo.width / ANCHO));
  const hojaDe = (pintar, letra) => {
    const hoja = document.createElement("canvas");
    hoja.width = lado;
    hoja.height = lado;
    const g = hoja.getContext("2d");
    g.scale(lado / (2 * RADIO), lado / (2 * RADIO));
    pintar(g, RADIO, RADIO, RADIO, letra);
    return hoja;
  };
  sprites = {};
  spritesTiza = {};
  for (const letra of Object.keys(COLORES)) {
    sprites[letra] = hojaDe(pintarBurbuja, letra);
    spritesTiza[letra] = hojaDe(pintarBurbujaTiza, letra);
  }
}

function dibujarBurbuja(x, y, letra, radio = RADIO, opacidad = 1) {
  const hoja = enPizarra() ? spritesTiza[letra] : sprites[letra];
  if (!hoja) return;
  ctx.globalAlpha = opacidad;
  ctx.drawImage(hoja, x - radio, y - radio, 2 * radio, 2 * radio);
  ctx.globalAlpha = 1;
}

/* ---------------------------------------------------------------------
   FONDO, TECHO Y MARCADOR
   --------------------------------------------------------------------- */

// Rectángulo con las esquinas redondeadas (solo traza el camino)
function trazarPlaca(g, x, y, ancho, alto, radio) {
  g.beginPath();
  g.moveTo(x + radio, y);
  g.arcTo(x + ancho, y, x + ancho, y + alto, radio);
  g.arcTo(x + ancho, y + alto, x, y + alto, radio);
  g.arcTo(x, y + alto, x, y, radio);
  g.arcTo(x, y, x + ancho, y, radio);
  g.closePath();
}

/* --- Decorado "terraza" --- */

// Un azulejo cuadrado de lado t, con el dibujo y los colores del decorado
function pintarAzulejo(g, d, x, y, t) {
  const blanco = "#fbf7ee";
  const medio = t / 2;
  g.save();
  g.beginPath();
  g.rect(x, y, t, t);
  g.clip();
  g.fillStyle = blanco;
  g.fillRect(x, y, t, t);

  const rombo = (tamano) => {
    g.beginPath();
    g.moveTo(x + medio, y + medio - tamano);
    g.lineTo(x + medio + tamano, y + medio);
    g.lineTo(x + medio, y + medio + tamano);
    g.lineTo(x + medio - tamano, y + medio);
    g.closePath();
    g.fill();
  };

  if (d.dibujo === "aspa") {
    // Dos bandas en diagonal y un botón en el centro
    g.strokeStyle = d.color;
    g.lineWidth = t * 0.2;
    g.lineCap = "butt";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + t, y + t);
    g.moveTo(x + t, y);
    g.lineTo(x, y + t);
    g.stroke();
    g.fillStyle = blanco;
    g.beginPath();
    g.arc(x + medio, y + medio, t * 0.27, 0, CIRCULO);
    g.fill();
    g.fillStyle = d.acento;
    g.beginPath();
    g.arc(x + medio, y + medio, t * 0.16, 0, CIRCULO);
    g.fill();
  } else if (d.dibujo === "damero") {
    // Cuatro cuartos, dos de color y dos blancos, con un rombo encima
    g.fillStyle = d.color;
    g.fillRect(x, y, medio, medio);
    g.fillRect(x + medio, y + medio, medio, medio);
    g.fillStyle = blanco;
    rombo(t * 0.3);
    g.fillStyle = d.acento;
    rombo(t * 0.19);
  } else {
    // "flor": un cuarto de círculo en cada esquina y un rombo en el centro
    const esquinas = [[x, y], [x + t, y], [x, y + t], [x + t, y + t]];
    for (const [radio, color] of [[t * 0.44, d.color], [t * 0.25, blanco]]) {
      g.fillStyle = color;
      for (const [cx, cy] of esquinas) {
        g.beginPath();
        g.arc(cx, cy, radio, 0, CIRCULO);
        g.fill();
      }
    }
    g.fillStyle = d.acento;
    rombo(t * 0.2);
  }

  // La junta
  g.strokeStyle = conOpacidad(d.oscuro, 0.6);
  g.lineWidth = 0.9;
  g.strokeRect(x + 0.45, y + 0.45, t - 0.9, t - 0.9);
  g.restore();
}

// El toldo de rayas: va de la altura "desde" a la "hasta", y de ahí le
// cuelgan las ondas del borde. Sirve para el toldo fijo de arriba y para el
// trozo que baja cuando baja el techo.
function pintarToldo(g, d, desde, hasta) {
  const onda = 12;
  g.save();
  g.beginPath();
  g.moveTo(0, desde);
  g.lineTo(ANCHO, desde);
  g.lineTo(ANCHO, hasta);
  for (let x = ANCHO; x > 0; x -= 2 * onda) g.arc(x - onda, hasta, onda, 0, Math.PI);
  g.closePath();
  g.clip();
  for (let i = 0; i * 2 * onda < ANCHO; i++) {
    g.fillStyle = i % 2 ? "#fdfaf3" : d.toldo;
    g.fillRect(i * 2 * onda, desde, 2 * onda, hasta - desde + onda + 1);
  }
  // Un poco de sombra hacia el borde, para que la tela tenga cuerpo
  const sombra = g.createLinearGradient(0, hasta - 30, 0, hasta + onda);
  sombra.addColorStop(0, "rgba(10, 30, 70, 0)");
  sombra.addColorStop(1, "rgba(10, 30, 70, 0.17)");
  g.fillStyle = sombra;
  g.fillRect(0, desde, ANCHO, hasta - desde + onda + 1);
  g.restore();

  // El contorno de las ondas
  g.strokeStyle = conOpacidad(d.oscuro, 0.7);
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = ANCHO; x > 0; x -= 2 * onda) {
    g.moveTo(x, hasta);
    g.arc(x - onda, hasta, onda, 0, Math.PI);
  }
  g.stroke();
}

function pintarTerraza(g, d) {
  const azar = azarFijo(7);
  const blanco = "#fbf7ee";
  const dentro = ANCHO - 2 * LADO;

  // Pared encalada, con manchas muy suaves para que no quede plana
  const pared = g.createLinearGradient(0, 0, 0, ALTO);
  pared.addColorStop(0, d.pared[0]);
  pared.addColorStop(1, d.pared[1]);
  g.fillStyle = pared;
  g.fillRect(0, 0, ANCHO, ALTO);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = "rgba(150, 115, 70, " + (0.006 + azar() * 0.012) + ")";
    g.beginPath();
    g.ellipse(LADO + azar() * dentro, ARRIBA + azar() * 480, 20 + azar() * 50, 8 + azar() * 22, azar() * 3, 0, CIRCULO);
    g.fill();
  }

  // La sombra que da el toldo sobre la pared, en diagonal
  g.fillStyle = "rgba(110, 80, 50, 0.09)";
  g.beginPath();
  g.moveTo(LADO, ARRIBA);
  g.lineTo(ANCHO - LADO, ARRIBA);
  g.lineTo(ANCHO - LADO, ARRIBA + 26);
  g.lineTo(LADO, ARRIBA + 150);
  g.closePath();
  g.fill();

  // Zócalo de azulejos, justo por debajo de la línea límite
  const lado = dentro / 14;
  const zocalo = Y_LIMITE + 15;
  for (let i = 0; i < 14; i++) pintarAzulejo(g, d, LADO + i * lado, zocalo, lado);
  g.fillStyle = d.oscuro;
  g.fillRect(LADO, zocalo - 3, dentro, 3);
  g.fillRect(LADO, zocalo + lado, dentro, 3);

  // Suelo de baldosas de barro, en perspectiva
  const suelo = zocalo + lado + 3;
  const barro = g.createLinearGradient(0, suelo, 0, ALTO);
  barro.addColorStop(0, "#c97a4a");
  barro.addColorStop(1, "#e09a6a");
  g.fillStyle = barro;
  g.fillRect(LADO, suelo, dentro, ALTO - suelo);
  g.save();
  g.beginPath();
  g.rect(LADO, suelo, dentro, ALTO - suelo);
  g.clip();
  g.strokeStyle = "rgba(110, 50, 20, 0.32)";
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = -10; i <= 10; i++) {
    g.moveTo(ANCHO / 2 + i * 22, suelo);
    g.lineTo(ANCHO / 2 + i * 58, ALTO);
  }
  for (const parte of [0.22, 0.52, 0.9]) {
    const y = suelo + parte * (ALTO - suelo - 10);
    g.moveTo(LADO, y);
    g.lineTo(ANCHO - LADO, y);
  }
  g.stroke();
  g.restore();
  g.fillStyle = "rgba(90, 50, 20, 0.18)";
  g.fillRect(LADO, suelo, dentro, 5);

  // Las dos columnas de azulejos, una a cada lado...
  for (let y = 0; y < ALTO; y += LADO) {
    pintarAzulejo(g, d, 0, y, LADO);
    pintarAzulejo(g, d, ANCHO - LADO, y, LADO);
  }
  g.fillStyle = d.oscuro;
  g.fillRect(LADO - 1.5, 0, 1.5, ALTO);
  g.fillRect(ANCHO - LADO, 0, 1.5, ALTO);
  // ...que dan un poco de sombra sobre la pared
  for (const [desde, hasta] of [[LADO, LADO + 7], [ANCHO - LADO, ANCHO - LADO - 7]]) {
    const sombra = g.createLinearGradient(desde, 0, hasta, 0);
    sombra.addColorStop(0, "rgba(90, 60, 30, 0.16)");
    sombra.addColorStop(1, "rgba(90, 60, 30, 0)");
    g.fillStyle = sombra;
    g.fillRect(Math.min(desde, hasta), ARRIBA, 7, zocalo - 3 - ARRIBA);
  }

  // El toldo, con la barra de la que cuelga. La barra es del color "oscuro":
  // el mismo que rellena la pantalla por encima en los móviles alargados.
  pintarToldo(g, d, 0, ARRIBA - 11);
  const penumbra = g.createLinearGradient(0, 0, 0, 30);
  penumbra.addColorStop(0, "rgba(10, 30, 70, 0.3)");
  penumbra.addColorStop(1, "rgba(10, 30, 70, 0)");
  g.fillStyle = penumbra;
  g.fillRect(0, 0, ANCHO, 30);
  g.fillStyle = d.oscuro;
  g.fillRect(0, 0, ANCHO, 4);

  // Las placas de cerámica del marcador (los números se escriben encima)
  const placa = (x, y, ancho, alto, fondo, borde, filete) => {
    g.fillStyle = "rgba(10, 30, 70, 0.25)";
    trazarPlaca(g, x + 1, y + 2, ancho, alto, 6);
    g.fill();
    g.fillStyle = fondo;
    trazarPlaca(g, x, y, ancho, alto, 6);
    g.fill();
    g.strokeStyle = borde;
    g.lineWidth = 1.6;
    g.stroke();
    g.strokeStyle = filete;
    g.lineWidth = 0.8;
    trazarPlaca(g, x + 2.5, y + 2.5, ancho - 5, alto - 5, 4);
    g.stroke();
  };
  placa(ANCHO / 2 - 96, 9, 192, 32, d.oscuro, "#ffffff", "rgba(255, 255, 255, 0.55)");
  placa(6, 7, 70, 36, blanco, d.oscuro, conOpacidad(d.color, 0.4));
  if (NIVELES[nivelActual].disparosParaBajar > 0) {
    placa(ANCHO - 76, 7, 70, 36, blanco, d.oscuro, conOpacidad(d.color, 0.4));
  }

  // El remate de abajo, también del color "oscuro"
  g.fillStyle = d.oscuro;
  g.fillRect(0, ALTO - 4, ANCHO, 4);
}

/* --- Decorado "pizarra" --- */

// Una raya hecha a tiza: un poco torcida y con dos pasadas
function rayaDeTiza(g, azar, x1, y1, x2, y2, color, ancho) {
  const tramos = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
  g.save();
  g.strokeStyle = color;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let pasada = 0; pasada < 2; pasada++) {
    g.globalAlpha = pasada ? 0.45 : 0.85;
    g.lineWidth = pasada ? ancho * 0.6 : ancho;
    g.beginPath();
    for (let i = 0; i <= tramos; i++) {
      const x = x1 + (x2 - x1) * i / tramos + (azar() - 0.5) * 1.2;
      const y = y1 + (y2 - y1) * i / tramos + (azar() - 0.5) * 1.2 + pasada;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}

// Un trazo curvo hecho a tiza. "trazar" es quien dibuja el camino; se repasa
// dos veces, la segunda un poco corrida, como cuando se aprieta poco la tiza.
function trazoDeTiza(g, color, ancho, trazar) {
  g.save();
  g.strokeStyle = color;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.globalAlpha = 0.85;
  g.lineWidth = ancho;
  trazar();
  g.stroke();
  g.translate(0.7, 0.6);
  g.globalAlpha = 0.4;
  g.lineWidth = ancho * 0.6;
  trazar();
  g.stroke();
  g.restore();
}

// Motea un rectángulo con el color de la pizarra: así lo que se acaba de
// escribir encima deja de verse liso y parece tiza
function granoDeTiza(g, azar, color, x, y, ancho, alto) {
  g.fillStyle = color;
  const motas = Math.round(ancho * alto / 5);
  for (let i = 0; i < motas; i++) g.fillRect(x + azar() * ancho, y + azar() * alto, 0.7, 0.7);
}

// El dibujito de una esquina de la pizarra, centrado en el punto (0, 0)
function pintarGarabato(g, cual, azar) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (cual === "sumas") {
    g.font = "700 17px " + FUENTE_TIZA;
    g.fillStyle = "rgba(255, 255, 255, 0.85)";
    g.fillText("2 + 2 = 4", -8, 0);
    // ...con el visto bueno de la profe
    trazoDeTiza(g, "#b9f6a0", 2, () => {
      g.beginPath();
      g.moveTo(31, 0);
      g.lineTo(36, 6);
      g.lineTo(45, -10);
    });
  } else if (cual === "manzana") {
    trazoDeTiza(g, "#ff9e95", 2, () => {
      g.beginPath();
      g.moveTo(0, -8);
      g.bezierCurveTo(-7, -15, -19, -9, -17, 3);
      g.bezierCurveTo(-15, 15, -6, 19, 0, 15);
      g.bezierCurveTo(6, 19, 15, 15, 17, 3);
      g.bezierCurveTo(19, -9, 7, -15, 0, -8);
    });
    trazoDeTiza(g, "#ffffff", 1.8, () => {
      g.beginPath();
      g.moveTo(0, -8);
      g.quadraticCurveTo(1, -15, 5, -19);
    });
    trazoDeTiza(g, "#b9f6a0", 1.8, () => {
      g.beginPath();
      g.moveTo(5, -16);
      g.quadraticCurveTo(13, -23, 19, -15);
      g.quadraticCurveTo(10, -11, 5, -16);
    });
  } else if (cual === "abc") {
    g.font = "700 22px " + FUENTE_TIZA;
    g.fillStyle = "rgba(159, 232, 255, 0.88)";
    g.fillText("a b c", 0, 0);
    rayaDeTiza(g, azar, -32, 16, 32, 15, "#9fe8ff", 1.4);
  } else if (cual === "sol") {
    trazoDeTiza(g, "#ffe98a", 2, () => {
      g.beginPath();
      g.arc(0, 0, 9, 0.3, CIRCULO + 0.7);
    });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * CIRCULO + 0.2;
      rayaDeTiza(g, azar, Math.cos(a) * 13.5, Math.sin(a) * 13.5, Math.cos(a) * 21, Math.sin(a) * 21, "#ffe98a", 1.8);
    }
  } else {
    // "corazon"
    trazoDeTiza(g, "#ff9fc0", 2.2, () => {
      g.beginPath();
      g.moveTo(0, 15);
      g.bezierCurveTo(-26, -2, -13, -21, 0, -7);
      g.bezierCurveTo(13, -21, 26, -2, 0, 15);
    });
  }
}

function pintarPizarra(g, d) {
  const azar = azarFijo(11);
  const dentro = ANCHO - 2 * LADO;
  const [oscuro, claro] = d.madera;

  // La pizarra, con los borrones que deja el borrador y algo de polvo de tiza
  const fondo = g.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, d.pizarra[0]);
  fondo.addColorStop(1, d.pizarra[1]);
  g.fillStyle = fondo;
  g.fillRect(0, 0, ANCHO, ALTO);
  for (let i = 0; i < 46; i++) {
    g.save();
    g.translate(azar() * ANCHO, azar() * ALTO);
    g.rotate((azar() - 0.5) * 0.7);
    g.fillStyle = "rgba(255, 255, 255, " + (0.012 + azar() * 0.022) + ")";
    g.beginPath();
    g.ellipse(0, 0, 50 + azar() * 90, 6 + azar() * 16, 0, 0, CIRCULO);
    g.fill();
    g.restore();
  }
  g.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let i = 0; i < 900; i++) g.fillRect(azar() * ANCHO, azar() * ALTO, 0.8, 0.8);
  // Los bordes, un poco más oscuros
  const bordes = g.createRadialGradient(ANCHO / 2, 300, 120, ANCHO / 2, 320, 420);
  bordes.addColorStop(0, "rgba(0, 0, 0, 0)");
  bordes.addColorStop(1, "rgba(0, 0, 0, 0.32)");
  g.fillStyle = bordes;
  g.fillRect(0, 0, ANCHO, ALTO);

  // Lo que ha dejado escrito la profe: la frase en una esquina (textos.js)...
  const frase = TEXTOS.pizarra || "";
  if (frase) {
    g.save();
    g.translate(LADO + 13, Y_LIMITE - 33);
    g.rotate(-0.07);
    g.font = "700 20px " + FUENTE_TIZA;
    g.textAlign = "left";
    g.textBaseline = "middle";
    let ancho = g.measureText(frase).width;
    if (typeof ancho !== "number") ancho = 100;
    // (si es muy larga se encoge, para que no pase de media pizarra)
    if (ancho > 150) g.scale(150 / ancho, 150 / ancho);
    g.globalAlpha = 0.92;
    g.fillStyle = d.tiza;
    g.fillText(frase, 0, 0);
    g.globalAlpha = 1;
    granoDeTiza(g, azar, d.pizarra[0], -2, -14, ancho + 4, 28);
    rayaDeTiza(g, azar, 0, 15, ancho, 14, d.tiza, 1.5);
    g.restore();
  }
  // ...y un dibujito en la otra
  g.save();
  g.translate(ANCHO - LADO - 54, Y_LIMITE - 36);
  g.rotate(0.05);
  pintarGarabato(g, d.garabato, azar);
  g.restore();

  // El marco de madera...
  pintarMarco(g, { material: "madera", oscuro: oscuro, claro: claro });
  // ...que arriba es fino: el marcador va escrito a tiza en la propia pizarra
  g.fillStyle = fondo;
  g.fillRect(LADO, 9, dentro, ARRIBA - 9);
  g.fillStyle = "#2e1705";
  g.fillRect(LADO - 3.5, 7, 3.5, ARRIBA - 7);
  g.fillRect(ANCHO - LADO, 7, 3.5, ARRIBA - 7);
  g.fillRect(LADO - 3.5, 7, dentro + 7, 2.5);
  g.fillStyle = "#d9a15c";
  g.fillRect(LADO - 2.5, 8, 1.5, ARRIBA - 8);
  g.fillRect(ANCHO - LADO + 1, 8, 1.5, ARRIBA - 8);
  g.fillRect(LADO - 2.5, 8, dentro + 5, 1);

  // El subrayado del título y la raya que separa el marcador
  rayaDeTiza(g, azar, 114, 46, 246, 45, "#ffe98a", 1.6);
  rayaDeTiza(g, azar, LADO + 2, ARRIBA - 2, ANCHO - LADO - 2, ARRIBA - 2, "#ffffff", 1.8);

  // La repisa de abajo, con sus tizas
  for (const [x, color, giro] of [[25, "#ffffff", -0.05], [42, "#ffe98a", 0.07], [ANCHO - 46, "#ffb3cf", -0.04]]) {
    g.save();
    g.translate(x, ALTO - 12);
    g.rotate(giro);
    g.fillStyle = "rgba(0, 0, 0, 0.3)";
    g.fillRect(-6.5, 0.6, 14, 2.6);
    g.fillStyle = color;
    trazarPlaca(g, -7, -2.2, 14, 4, 1.2);
    g.fill();
    g.fillStyle = "rgba(0, 0, 0, 0.14)";
    g.fillRect(-7, 0.4, 14, 1.4);
    g.restore();
  }

  colorTecho = mezcla(oscuro, claro, 0.75);
}

/* ---------------------------------------------------------------------
   EL ESPACIO (niveles 21 en adelante)
   --------------------------------------------------------------------- */

// Lo que se ve a lo lejos: un planeta, una luna, un cometa...
function pintarAstro(g, d, azar) {
  const x = d.astroX, y = d.astroY, c = d.astroColor;
  const bola = (radio, color) => {
    const luz = g.createRadialGradient(x - radio * 0.4, y - radio * 0.45, radio * 0.1, x, y, radio);
    luz.addColorStop(0, mezcla(color, "#ffffff", 0.45));
    luz.addColorStop(0.55, color);
    luz.addColorStop(1, mezcla(color, "#000000", 0.7));
    g.fillStyle = luz;
    g.beginPath();
    g.arc(x, y, radio, 0, CIRCULO);
    g.fill();
  };
  g.save();
  g.globalAlpha = 0.78;   // a lo lejos, para que no compita con las burbujas
  if (d.astro === "anillos" || d.astro === "planeta") {
    const radio = d.astro === "anillos" ? 27 : 33;
    const anillo = (desde, hasta) => {
      g.strokeStyle = mezcla(c, "#ffffff", 0.35, 0.85);
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(x, y, radio * 1.75, radio * 0.42, -0.35, desde, hasta);
      g.stroke();
      g.strokeStyle = mezcla(c, "#000000", 0.25, 0.7);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(x, y, radio * 1.48, radio * 0.33, -0.35, desde, hasta);
      g.stroke();
    };
    if (d.astro === "anillos") anillo(Math.PI, CIRCULO);   // la mitad de atrás
    bola(radio, c);
    // Franjas de nubes
    g.save();
    g.beginPath();
    g.arc(x, y, radio, 0, CIRCULO);
    g.clip();
    g.rotate(0);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.13)";
      g.fillRect(x - radio, y - radio + 6 + i * radio * 0.38 + azar() * 4, 2 * radio, 3 + azar() * 4);
    }
    g.restore();
    if (d.astro === "anillos") anillo(0, Math.PI);         // la mitad de delante
  } else if (d.astro === "luna") {
    bola(30, c);
    for (let i = 0; i < 7; i++) {
      const a = azar() * CIRCULO, lejos = azar() * 20, radio = 2 + azar() * 4.5;
      g.fillStyle = "rgba(0, 0, 0, 0.2)";
      g.beginPath();
      g.arc(x + Math.cos(a) * lejos, y + Math.sin(a) * lejos, radio, 0, CIRCULO);
      g.fill();
      g.strokeStyle = "rgba(255, 255, 255, 0.25)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x + Math.cos(a) * lejos, y + Math.sin(a) * lejos, radio, 0.6, 2.4);
      g.stroke();
    }
  } else if (d.astro === "cometa") {
    // La cola, hacia arriba a la derecha, y la cabeza brillante
    const cola = g.createLinearGradient(x, y, x + 120, y - 70);
    cola.addColorStop(0, conOpacidad(c, 0.75));
    cola.addColorStop(1, conOpacidad(c, 0));
    g.fillStyle = cola;
    g.beginPath();
    g.moveTo(x - 4, y - 8);
    g.lineTo(x + 128, y - 82);
    g.lineTo(x + 112, y - 52);
    g.lineTo(x + 6, y + 7);
    g.closePath();
    g.fill();
    const cabeza = g.createRadialGradient(x, y, 1, x, y, 16);
    cabeza.addColorStop(0, "#ffffff");
    cabeza.addColorStop(0.4, c);
    cabeza.addColorStop(1, conOpacidad(c, 0));
    g.fillStyle = cabeza;
    g.beginPath();
    g.arc(x, y, 16, 0, CIRCULO);
    g.fill();
  } else if (d.astro === "galaxia") {
    // Dos brazos en espiral hechos de puntitos, y el centro encendido
    g.translate(x, y);
    g.rotate(-0.5);
    g.scale(1, 0.55);
    for (let brazo = 0; brazo < 2; brazo++) {
      for (let i = 0; i < 150; i++) {
        const t = i / 150;
        const a = brazo * Math.PI + t * 5.2;
        const lejos = 5 + t * 46 + (azar() - 0.5) * 9;
        g.fillStyle = conOpacidad(i % 3 ? c : "#ffffff", 0.75 * (1 - t * 0.7));
        g.beginPath();
        g.arc(Math.cos(a) * lejos, Math.sin(a) * lejos, 0.6 + azar() * 1.3, 0, CIRCULO);
        g.fill();
      }
    }
    const centro = g.createRadialGradient(0, 0, 0, 0, 0, 14);
    centro.addColorStop(0, "#ffffff");
    centro.addColorStop(0.5, conOpacidad(c, 0.8));
    centro.addColorStop(1, conOpacidad(c, 0));
    g.fillStyle = centro;
    g.beginPath();
    g.arc(0, 0, 14, 0, CIRCULO);
    g.fill();
  } else {
    // "sol": una estrella lejana con su resplandor y sus destellos
    const resplandor = g.createRadialGradient(x, y, 2, x, y, 46);
    resplandor.addColorStop(0, "#ffffff");
    resplandor.addColorStop(0.18, c);
    resplandor.addColorStop(0.45, conOpacidad(c, 0.28));
    resplandor.addColorStop(1, conOpacidad(c, 0));
    g.fillStyle = resplandor;
    g.beginPath();
    g.arc(x, y, 46, 0, CIRCULO);
    g.fill();
    g.strokeStyle = conOpacidad(c, 0.6);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - 58, y);
    g.lineTo(x + 58, y);
    g.moveTo(x, y - 58);
    g.lineTo(x, y + 58);
    g.stroke();
  }
  g.restore();
}

// Las tres pantallas del marcador (nivel, título y techo), sobre la viga de metal
// (cada una: dónde empieza y cuánto mide de ancho, sobre los 360 del juego)
const PANTALLAS = [[10, 62], [80, 200], [288, 62]];

function pintarEspacio(g, d) {
  const azar = azarFijo(d.astroX * 7 + d.astroY);

  // El cielo
  const cielo = g.createLinearGradient(0, 0, 0, ALTO);
  cielo.addColorStop(0, d.cielo[0]);
  cielo.addColorStop(1, d.cielo[1]);
  g.fillStyle = cielo;
  g.fillRect(0, 0, ANCHO, ALTO);

  // Nebulosas: nubes de gas de colores, muy suaves
  for (let i = 0; i < 7; i++) {
    const x = azar() * ANCHO, y = ARRIBA + azar() * (ALTO - ARRIBA - 80), radio = 70 + azar() * 90;
    const nube = g.createRadialGradient(x, y, 0, x, y, radio);
    const color = i % 3 === 2 ? d.color : d.nebulosa;
    nube.addColorStop(0, conOpacidad(color, i % 3 === 2 ? 0.1 : 0.2));
    nube.addColorStop(1, conOpacidad(color, 0));
    g.fillStyle = nube;
    g.fillRect(x - radio, y - radio, 2 * radio, 2 * radio);
  }

  // Estrellas: muchas pequeñas y unas pocas grandes con destello
  for (let i = 0; i < 320; i++) {
    const lado = 0.5 + azar() * 1.1;
    g.fillStyle = "rgba(255, 255, 255, " + (0.25 + azar() * 0.65) + ")";
    g.fillRect(azar() * ANCHO, azar() * ALTO, lado, lado);
  }
  for (let i = 0; i < 12; i++) {
    const x = LADO + azar() * (ANCHO - 2 * LADO), y = ARRIBA + azar() * (ALTO - ARRIBA - 90);
    const largo = 3 + azar() * 3;
    g.strokeStyle = i % 4 === 0 ? conOpacidad(d.color, 0.9) : "rgba(255, 255, 255, 0.85)";
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - largo, y);
    g.lineTo(x + largo, y);
    g.moveTo(x, y - largo);
    g.lineTo(x, y + largo);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(x, y, 1.2, 0, CIRCULO);
    g.fill();
  }

  pintarAstro(g, d, azar);

  // El suelo: la superficie de una luna, con sus cráteres
  const arriba = ALTO - 46;
  const suelo = g.createLinearGradient(0, arriba, 0, ALTO);
  suelo.addColorStop(0, mezcla(d.suelo, "#ffffff", 0.2));
  suelo.addColorStop(1, mezcla(d.suelo, "#000000", 0.55));
  g.fillStyle = suelo;
  g.beginPath();
  g.moveTo(0, arriba + 14);
  g.quadraticCurveTo(ANCHO / 2, arriba - 12, ANCHO, arriba + 14);
  g.lineTo(ANCHO, ALTO);
  g.lineTo(0, ALTO);
  g.closePath();
  g.fill();
  g.strokeStyle = mezcla(d.suelo, "#ffffff", 0.55, 0.8);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, arriba + 14);
  g.quadraticCurveTo(ANCHO / 2, arriba - 12, ANCHO, arriba + 14);
  g.stroke();
  for (const [x, y, ancho] of [[52, ALTO - 24, 15], [140, ALTO - 16, 9], [226, ALTO - 20, 12], [300, ALTO - 27, 10], [80, ALTO - 9, 7]]) {
    g.fillStyle = "rgba(0, 0, 0, 0.22)";
    g.beginPath();
    g.ellipse(x, y, ancho, ancho * 0.32, 0, 0, CIRCULO);
    g.fill();
    g.strokeStyle = "rgba(255, 255, 255, 0.22)";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, y + 0.8, ancho, ancho * 0.32, 0, 0.15, Math.PI - 0.15);
    g.stroke();
  }

  // El marco: planchas de metal con remaches...
  pintarMarco(g, { material: "metal", oscuro: d.metal[0], claro: d.metal[1] });
  // ...con el filo encendido en vez de dorado
  g.fillStyle = "#04070f";
  g.fillRect(LADO - 3.5, ARRIBA, 3.5, ALTO - ARRIBA);
  g.fillRect(ANCHO - LADO, ARRIBA, 3.5, ALTO - ARRIBA);
  g.fillRect(0, ARRIBA - 2.5, ANCHO, 2.5);
  g.fillStyle = conOpacidad(d.color, 0.9);
  g.fillRect(LADO - 2.5, ARRIBA, 1.5, ALTO - ARRIBA);
  g.fillRect(ANCHO - LADO + 1, ARRIBA, 1.5, ALTO - ARRIBA);

  // Las pantallas del marcador
  for (const [x, ancho] of PANTALLAS) {
    g.fillStyle = "#04070f";
    trazarPlaca(g, x, 7, ancho, ARRIBA - 17, 5);
    g.fill();
    g.strokeStyle = conOpacidad(d.color, 0.85);
    g.lineWidth = 1.4;
    g.stroke();
    // Rayitas de pantalla antigua
    g.fillStyle = conOpacidad(d.color, 0.06);
    for (let y = 10; y < ARRIBA - 12; y += 3) g.fillRect(x + 2, y, ancho - 4, 1);
  }

  colorTecho = mezcla(d.metal[0], d.metal[1], 0.4);
}

// Estrellas que parpadean (encima del fondo, que no se mueve)
function dibujarParpadeo() {
  for (const pompa of POMPAS) {
    const x = LADO + 6 + pompa.x % (ANCHO - 2 * LADO - 12);
    const y = ARRIBA + 10 + (pompa.fase * 37) % (Y_LIMITE - ARRIBA - 20);
    const brillo = 0.5 + 0.5 * Math.sin(reloj * (1.2 + pompa.radio * 0.35) + pompa.fase);
    ctx.fillStyle = "rgba(255, 255, 255, " + (0.75 * brillo) + ")";
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + pompa.radio * 0.22 * brillo, 0, CIRCULO);
    ctx.fill();
  }
}

// Pinta el fondo del nivel que se está jugando (y prepara lo que cambia con
// el decorado: las ruedas del mecanismo y el color de relleno de la pantalla)
function crearFondo() {
  fondoFijo = document.createElement("canvas");
  fondoFijo.width = lienzo.width;
  fondoFijo.height = lienzo.height;
  const g = fondoFijo.getContext("2d");
  g.scale(lienzo.width / ANCHO, lienzo.height / ALTO);
  g.lineJoin = "round";

  nivelDelFondo = nivelActual;
  decorado = decoradoDe(nivelActual);
  if (enEspacio()) pintarEspacio(g, decorado);
  else if (enPizarra()) pintarPizarra(g, decorado);
  else pintarTerraza(g, decorado);
  crearChapas();

  // Lo que sobra de pantalla fuera del juego se rellena con el color con el
  // que acaba el decorado por arriba y por abajo (estilo.css lo recoge con
  // el nombre --marco)
  if (document.body && document.body.style) {
    document.body.style.setProperty("--marco", enPizarra() ? decorado.madera[0] : decorado.oscuro);
  }
}

// Mezcla dos colores "#rrggbb": con cuanto = 0 sale el primero y con 1 el
// segundo. opacidad: 1 = macizo, 0 = transparente del todo.
function mezcla(a, b, cuanto, opacidad = 1) {
  const canal = (i) => {
    const desde = parseInt(a.slice(i, i + 2), 16);
    const hasta = parseInt(b.slice(i, i + 2), 16);
    return Math.round(desde + (hasta - desde) * cuanto);
  };
  return "rgba(" + canal(1) + ", " + canal(3) + ", " + canal(5) + ", " + opacidad + ")";
}

// Un color "#rrggbb", pero medio transparente
function conOpacidad(color, opacidad) {
  return mezcla(color, color, 0, opacidad);
}

// Un clavo (dorado) o un remache (del color que se le pase)
function pintarClavo(g, x, y, color = "#e8bd62") {
  g.fillStyle = "rgba(0, 0, 0, 0.7)";
  g.beginPath();
  g.arc(x, y, 2.4, 0, CIRCULO);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, 1.6, 0, CIRCULO);
  g.fill();
  g.fillStyle = "rgba(255, 255, 255, 0.8)";
  g.beginPath();
  g.arc(x - 0.5, y - 0.5, 0.5, 0, CIRCULO);
  g.fill();
}

// Una pared de bloques (piedras, ladrillos o azulejos) dentro de un rectángulo.
// alterna: cada fila va desplazada medio bloque, como los ladrillos.
// brillo: cada bloque lleva un reflejo en la esquina, como un azulejo.
function pintarBloques(g, x0, y0, ancho, alto, anchoBloque, altoBloque, alterna, brillo) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, ancho, alto);
  g.clip();
  for (let fila = 0; fila * altoBloque < alto; fila++) {
    const y = y0 + fila * altoBloque;
    const desfase = alterna && fila % 2 ? -anchoBloque / 2 : 0;
    for (let n = 0; desfase + n * anchoBloque < ancho; n++) {
      const x = x0 + desfase + n * anchoBloque;
      // Cada bloque, un pelín más claro o más oscuro que sus vecinos
      const tono = ((fila * 7 + n * 13) % 5 - 2) * 0.035;
      g.fillStyle = tono > 0 ? "rgba(255, 255, 255, " + tono + ")" : "rgba(0, 0, 0, " + (-tono) + ")";
      g.fillRect(x, y, anchoBloque, altoBloque);
      // La junta: sombra por abajo y a la derecha, luz por arriba y a la izquierda
      g.fillStyle = "rgba(0, 0, 0, 0.4)";
      g.fillRect(x, y + altoBloque - 1.2, anchoBloque, 1.2);
      g.fillRect(x + anchoBloque - 1.2, y, 1.2, altoBloque);
      g.fillStyle = "rgba(255, 255, 255, 0.16)";
      g.fillRect(x, y, anchoBloque, 1);
      g.fillRect(x, y, 1, altoBloque);
      if (brillo) {
        g.fillStyle = "rgba(255, 255, 255, 0.2)";
        g.beginPath();
        g.moveTo(x + 2.5, y + 2.5);
        g.lineTo(x + anchoBloque * 0.55, y + 2.5);
        g.lineTo(x + 2.5, y + altoBloque * 0.55);
        g.closePath();
        g.fill();
      }
    }
  }
  g.restore();
}

// Los detalles de cada material sobre un trozo del marco.
// depie: true para los postes (alargados hacia abajo), false para la viga.
function pintarMaterial(g, marco, x, y, ancho, alto, depie) {
  const material = marco.material;
  if (material === "piedra") {
    if (depie) pintarBloques(g, x, y, ancho, alto, ancho, 30, false, false);
    else pintarBloques(g, x, y, ancho, alto, 46, alto / 2, true, false);
  } else if (material === "ladrillo") {
    if (depie) pintarBloques(g, x, y, ancho, alto, ancho, 9, true, false);
    else pintarBloques(g, x, y, ancho, alto, 26, alto / 5, true, false);
  } else if (material === "azulejo") {
    if (depie) pintarBloques(g, x, y, ancho, alto, ancho, ancho, false, true);
    else pintarBloques(g, x, y, ancho, alto, 20, alto / 3, false, true);
  } else if (material === "metal") {
    // Plancha lisa con un reflejo y una fila de remaches
    const remache = mezcla(marco.claro, "#ffffff", 0.45);
    g.fillStyle = "rgba(255, 255, 255, 0.2)";
    if (depie) {
      g.fillRect(x + ancho * 0.3, y, 1.5, alto);
      for (let yy = y + 20; yy < y + alto; yy += 40) pintarClavo(g, x + ancho / 2, yy, remache);
      g.fillStyle = "rgba(0, 0, 0, 0.45)";
      for (let yy = y + 120; yy < y + alto; yy += 160) g.fillRect(x, yy, ancho, 1.5);
    } else {
      g.fillRect(x, y + alto * 0.28, ancho, 1.5);
      for (let xx = x + 20; xx < x + ancho; xx += 40) {
        pintarClavo(g, xx, y + 7, remache);
        pintarClavo(g, xx, y + alto - 8, remache);
      }
    }
  } else {
    // "madera": vetas a lo largo, juntas y clavos dorados
    g.fillStyle = "rgba(0, 0, 0, 0.22)";
    if (depie) {
      g.fillRect(x + ancho * 0.28, y, 1, alto);
      g.fillRect(x + ancho * 0.7, y, 1, alto);
      for (let yy = y + 40; yy < y + alto; yy += 78) {
        g.fillStyle = "rgba(0, 0, 0, 0.5)";
        g.fillRect(x, yy, ancho, 2);
        g.fillStyle = "rgba(255, 255, 255, 0.14)";
        g.fillRect(x, yy + 2, ancho, 1);
        pintarClavo(g, x + ancho / 2, yy + 11);
      }
    } else {
      for (const parte of [0.2, 0.52, 0.8]) g.fillRect(x, y + alto * parte, ancho, 1);
      for (const xx of [x + LADO / 2, x + ancho - LADO / 2]) {
        pintarClavo(g, xx, y + 9);
        pintarClavo(g, xx, y + alto - 11);
      }
    }
  }
}

// Un marco para el tablero: un poste a cada lado, una viga arriba y un listón
// abajo. Lo usan los niveles de pizarra, con marco de "madera" (también sabe
// pintarlo de "piedra", "ladrillo", "metal" o "azulejo"). marco.oscuro es el
// color de los bordes y marco.claro el del centro.
function pintarMarco(g, marco) {
  const oscuro = marco.oscuro;
  const claro = marco.claro;
  const medio = mezcla(oscuro, claro, 0.25);
  const tinta = "rgba(0, 0, 0, 0.6)";

  // Los dos postes: más claros por el centro, para que parezcan redondeados
  for (const x of [0, ANCHO - LADO]) {
    const sombreado = g.createLinearGradient(x, 0, x + LADO, 0);
    sombreado.addColorStop(0, oscuro);
    sombreado.addColorStop(0.45, claro);
    sombreado.addColorStop(1, medio);
    g.fillStyle = sombreado;
    g.fillRect(x, 0, LADO, ALTO);
    pintarMaterial(g, marco, x, ARRIBA, LADO, ALTO - ARRIBA, true);
  }

  // Filo dorado entre el marco y el tablero
  g.fillStyle = "#2e1705";
  g.fillRect(LADO - 3.5, ARRIBA, 3.5, ALTO - ARRIBA);
  g.fillRect(ANCHO - LADO, ARRIBA, 3.5, ALTO - ARRIBA);
  g.fillStyle = "#d9a15c";
  g.fillRect(LADO - 2.5, ARRIBA, 1.5, ALTO - ARRIBA);
  g.fillRect(ANCHO - LADO + 1, ARRIBA, 1.5, ALTO - ARRIBA);

  // La viga de arriba, donde va el marcador
  const viga = g.createLinearGradient(0, 0, 0, ARRIBA);
  viga.addColorStop(0, oscuro);
  viga.addColorStop(0.42, claro);
  viga.addColorStop(1, medio);
  g.fillStyle = viga;
  g.fillRect(0, 0, ANCHO, ARRIBA);
  pintarMaterial(g, marco, 0, 0, ANCHO, ARRIBA, false);
  g.fillStyle = tinta;
  g.fillRect(0, ARRIBA - 2, LADO, 2);
  g.fillRect(ANCHO - LADO, ARRIBA - 2, LADO, 2);

  // El listón de abajo, que cierra el marco
  const liston = g.createLinearGradient(0, ALTO - 10, 0, ALTO);
  liston.addColorStop(0, claro);
  liston.addColorStop(1, oscuro);
  g.fillStyle = liston;
  g.fillRect(0, ALTO - 10, ANCHO, 10);
  g.fillStyle = tinta;
  g.fillRect(0, ALTO - 11.5, ANCHO, 1.5);

  // El borde de arriba del todo acaba siempre en el color "oscuro": es el
  // que rellena la pantalla por encima y por debajo en los móviles alargados
  const borde = g.createLinearGradient(0, 0, 0, 5);
  borde.addColorStop(0, oscuro);
  borde.addColorStop(1, mezcla(oscuro, oscuro, 0, 0));
  g.fillStyle = borde;
  g.fillRect(0, 0, ANCHO, 5);
}

function dibujarPompas() {
  const recorrido = ALTO - ARRIBA;
  ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
  for (const pompa of POMPAS) {
    const y = ALTO + 6 - ((reloj * pompa.velocidad + pompa.fase) % recorrido);
    // Siempre por dentro del tablero, sin pisar el marco
    const x = LADO + 6 + pompa.x % (ANCHO - 2 * LADO - 12) + Math.sin(reloj * 0.8 + pompa.fase) * 4;
    ctx.beginPath();
    ctx.arc(x, y, pompa.radio, 0, CIRCULO);
    ctx.fill();
  }
}

// Texto gordo con un borde alrededor, para que se lea sobre cualquier fondo
function textoArcade(texto, x, y, tamano, color, alineado, borde = "#1b0633") {
  ctx.font = "900 " + tamano + "px " + FUENTE_ARCADE;
  ctx.textAlign = alineado;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.5, tamano * 0.22);
  ctx.strokeStyle = borde;
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = color;
  ctx.fillText(texto, x, y);
}

// Texto sin borde. Si no cabe en "anchoMax", se encoge hasta que quepa
// (por si en textos.js se pone una frase más larga).
function textoLiso(texto, x, y, tamano, color, alineado, anchoMax, fuente = FUENTE_ARCADE, peso = "900") {
  ctx.font = peso + " " + tamano + "px " + fuente;
  const ancho = ctx.measureText(texto).width;
  if (typeof ancho === "number" && ancho > anchoMax) {
    ctx.font = peso + " " + (tamano * anchoMax / ancho) + "px " + fuente;
  }
  ctx.textAlign = alineado;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(texto, x, y);
}

// "TECHO BAJA EN" -> "Techo baja en" (a tiza queda mejor que todo en mayúsculas)
function comoFrase(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

// El techo que va bajando: en la terraza es el toldo, que se despliega; en
// la pizarra, un tablón de la madera del marco
function dibujarTecho() {
  const abajo = ARRIBA + techoVisual * ALTO_FILA;
  const ancho = ANCHO - 2 * LADO;   // solo por dentro del marco
  if (abajo <= ARRIBA) return;      // aún no ha bajado: se ve el del fondo

  if (enEspacio()) {
    // Una compuerta de metal, con la franja de aviso amarilla y negra abajo
    ctx.fillStyle = colorTecho;
    ctx.fillRect(LADO, ARRIBA, ancho, abajo - ARRIBA);
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    for (let y = ARRIBA + ALTO_FILA; y < abajo - 8; y += ALTO_FILA) ctx.fillRect(LADO, y - 2, ancho, 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    for (let x = LADO + 40; x < ANCHO - LADO; x += 82) ctx.fillRect(x, ARRIBA, 2, abajo - ARRIBA - 7);
    ctx.save();
    ctx.beginPath();
    ctx.rect(LADO, abajo - 7, ancho, 7);
    ctx.clip();
    ctx.fillStyle = "#ffd34d";
    ctx.fillRect(LADO, abajo - 7, ancho, 7);
    ctx.fillStyle = "#14161c";
    for (let x = LADO - 10; x < ANCHO - LADO; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, abajo);
      ctx.lineTo(x + 8, abajo);
      ctx.lineTo(x + 15, abajo - 7);
      ctx.lineTo(x + 7, abajo - 7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (!enPizarra()) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(LADO, ARRIBA - 12, ancho, abajo - ARRIBA + 14);
    ctx.clip();
    pintarToldo(ctx, decorado, ARRIBA - 12, abajo - 11);
    ctx.restore();
    return;
  }

  ctx.fillStyle = colorTecho;
  ctx.fillRect(LADO, ARRIBA, ancho, abajo - ARRIBA);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  for (let y = ARRIBA + ALTO_FILA; y < abajo - 1; y += ALTO_FILA) {
    ctx.fillRect(LADO, y - 2, ancho, 2);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
  for (let x = LADO + 22; x < ANCHO - LADO; x += 75) {
    ctx.fillRect(x, ARRIBA, 2, abajo - ARRIBA);
  }
  // Canto del tablón
  ctx.fillStyle = "#d9a15c";
  ctx.fillRect(LADO, abajo - 5, ancho, 3);
  ctx.fillStyle = "#4e2c0e";
  ctx.fillRect(LADO, abajo - 2, ancho, 2);
}

// Línea límite: si una burbuja la cruza, se pierde
function dibujarLimite() {
  ctx.strokeStyle = enEspacio() ? "rgba(255, 93, 122, 0.95)"
    : enPizarra() ? "rgba(255, 159, 192, 0.9)" : "rgba(205, 70, 45, 0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(LADO, Y_LIMITE);
  ctx.lineTo(ANCHO - LADO, Y_LIMITE);
  ctx.stroke();
  ctx.setLineDash([]);
}

function dibujarMarcador() {
  const nivel = (nivelActual + 1) + "/" + NIVELES.length;
  const faltan = disparosQueFaltan();

  if (enEspacio()) {
    // En las pantallas de la nave
    const centroDe = ([x, ancho]) => x + ancho / 2;
    const [izquierda, medio, derecha] = PANTALLAS.map(centroDe);
    textoLiso(TEXTOS.titulo.toUpperCase(), medio, 27.5, 17, "#ffffff", "center", 184, FUENTE_PANTALLA, "700");
    textoLiso(TEXTOS.marcadorNivel, izquierda, 17, 7.5, decorado.color, "center", 54, FUENTE_PANTALLA, "700");
    textoLiso(nivel, izquierda, 33, 14, decorado.acento, "center", 54, FUENTE_PANTALLA, "700");
    if (faltan !== null) {
      textoLiso(TEXTOS.marcadorTecho, derecha, 17, 7.5, decorado.color, "center", 54, FUENTE_PANTALLA, "700");
      textoLiso(String(faltan), derecha, 33, 14, faltan <= 2 ? "#ff5d7a" : decorado.acento, "center", 54, FUENTE_PANTALLA, "700");
    }
    return;
  }

  if (enPizarra()) {
    // Escrito a tiza, en lo alto de la pizarra
    const tiza = "rgba(255, 255, 255, 0.92)";
    const azulada = "#9fe8ff";
    const izquierda = LADO + 8;
    const derecha = ANCHO - LADO - 8;
    textoLiso(TEXTOS.titulo, ANCHO / 2, 29, 22, "#ffe98a", "center", 148, FUENTE_TIZA, "700");
    textoLiso(comoFrase(TEXTOS.marcadorNivel), izquierda, 20, 10.5, tiza, "left", 68, FUENTE_TIZA, "700");
    textoLiso(nivel, izquierda, 39, 16, azulada, "left", 68, FUENTE_TIZA, "700");
    if (faltan !== null) {
      textoLiso(comoFrase(TEXTOS.marcadorTecho), derecha, 20, 10.5, tiza, "right", 68, FUENTE_TIZA, "700");
      textoLiso(String(faltan), derecha, 39, 16, faltan <= 2 ? "#ff9e95" : azulada, "right", 68, FUENTE_TIZA, "700");
    }
    return;
  }

  // En la terraza, sobre las placas de cerámica que cuelgan del toldo
  textoLiso(TEXTOS.titulo.toUpperCase(), ANCHO / 2, 25.5, 16.5, "#ffffff", "center", 176);
  textoLiso(TEXTOS.marcadorNivel, 41, 16.5, 7.5, decorado.color, "center", 60);
  textoLiso(nivel, 41, 31, 14, decorado.oscuro, "center", 60);
  if (faltan !== null) {
    textoLiso(TEXTOS.marcadorTecho, ANCHO - 41, 16.5, 7.5, decorado.color, "center", 60);
    textoLiso(String(faltan), ANCHO - 41, 31, 14, faltan <= 2 ? "#e02d1f" : decorado.oscuro, "center", 60);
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
  // Puntos claros sobre la pizarra y oscuros sobre la pared blanca
  ctx.fillStyle = enPizarra() || enEspacio() ? "rgba(255, 255, 255, 0.88)" : conOpacidad(decorado.oscuro, 0.8);
  for (let n = 1; n * paso <= LARGO_GUIA; n++) {
    x += vx * paso;
    y += vy * paso;
    if (x < LADO + RADIO) { x = 2 * (LADO + RADIO) - x; vx = -vx; }
    else if (x > ANCHO - LADO - RADIO) { x = 2 * (ANCHO - LADO - RADIO) - x; vx = -vx; }
    if (y - RADIO <= yTecho() || tocaAlguna(x, y)) break;
    // Los puntos empiezan pasada la flecha y se van haciendo más pequeños
    if (n % 4 === 0 && n * paso > RADIO + 30) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2 - 1.2 * (n * paso / LARGO_GUIA), 0, CIRCULO);
      ctx.fill();
    }
  }
}

// La base del cañón (encima va el mecanismo): en la terraza, una maceta de
// barro; en la pizarra, dos libros apilados sobre la repisa
function dibujarBase() {
  const x = CANON_X;
  const boca = CANON_Y + 12;
  ctx.lineJoin = "round";

  if (enPizarra()) {
    const libro = (ancho, y, alto, color, lomo) => {
      const izquierda = x - ancho / 2;
      ctx.fillStyle = color;
      trazarPlaca(ctx, izquierda, y, ancho, alto, 2.5);
      ctx.fill();
      // Las hojas, que asoman por un lado
      ctx.fillStyle = "#f6efdc";
      ctx.fillRect(izquierda + ancho - 11, y + 2.5, 10, alto - 5);
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      for (let i = 1; i < 3; i++) ctx.fillRect(izquierda + ancho - 11, y + 2.5 + i * (alto - 5) / 3, 10, 0.7);
      // La franja del lomo
      ctx.fillStyle = lomo;
      ctx.fillRect(izquierda + 5, y + 1, 3, alto - 2);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#1c1410";
      trazarPlaca(ctx, izquierda, y, ancho, alto, 2.5);
      ctx.stroke();
    };
    libro(86, boca + 13, 13, "#c8443a", "#ffd9a8");
    libro(72, boca, 13, "#3f79c4", "#ffe98a");
    return;
  }

  // La maceta: el cuerpo, más estrecho por abajo, y el borde de arriba
  // (en el espacio es igual de forma, pero de metal: la torreta de la nave)
  const espacio = enEspacio();
  const barro = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  barro.addColorStop(0, espacio ? decorado.metal[0] : "#a94f27");
  barro.addColorStop(0.45, espacio ? decorado.metal[1] : "#e48f5d");
  barro.addColorStop(1, espacio ? decorado.metal[0] : "#a94f27");
  ctx.fillStyle = barro;
  ctx.strokeStyle = espacio ? "#04070f" : "#6a2c12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 33, boca + 10);
  ctx.lineTo(x + 33, boca + 10);
  ctx.lineTo(x + 25, ALTO + 8);
  ctx.lineTo(x - 25, ALTO + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  trazarPlaca(ctx, x - 39, boca, 78, 12, 4);
  ctx.fill();
  ctx.stroke();
  if (espacio) {
    // Tres lucecitas que se van turnando
    for (let i = 0; i < 3; i++) {
      const encendida = Math.floor(reloj * 2.5) % 3 === i;
      ctx.fillStyle = encendida ? decorado.color : conOpacidad(decorado.color, 0.25);
      ctx.beginPath();
      ctx.arc(x - 14 + i * 14, boca + 6, 2.2, 0, CIRCULO);
      ctx.fill();
    }
  }
}

/* --- El mecanismo de disparo: dos chapas de botellín que engranan ---
   La burbuja va en el centro de la grande, que gira con la puntería y lleva
   la flecha. La pequeña engrana con ella y gira al revés, más deprisa. */

const RUEDA = { radio: 31, dientes: 18, alto: 2.4 };
const PINON = { radio: 31 * 7 / 18, dientes: 7, alto: 2.2 };
const PINON_HACIA = 128 * Math.PI / 180;   // dónde va la pequeña (0 = arriba, 90° = a la derecha)
// Giro de partida de la pequeña para que sus dientes encajen con los de la grande
const PINON_ENCAJE = PINON_HACIA * (1 + RUEDA.dientes / PINON.dientes) + Math.PI - Math.PI / PINON.dientes;

// Borde ondulado, como el de una chapa
function trazarChapa(g, radio, dientes, alto) {
  const pasos = dientes * 10;
  g.beginPath();
  for (let i = 0; i < pasos; i++) {
    const a = i / pasos * CIRCULO;
    const r = radio + alto * Math.cos(a * dientes);
    if (i === 0) g.moveTo(Math.sin(a) * r, -Math.cos(a) * r);
    else g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
  }
  g.closePath();
}

// Una hoja cuadrada para pintar algo redondo, con el punto (0, 0) en el centro
function hojaRedonda(radio) {
  const lado = Math.max(8, Math.ceil(2 * radio * lienzo.width / ANCHO));
  const hoja = document.createElement("canvas");
  hoja.width = lado;
  hoja.height = lado;
  const g = hoja.getContext("2d");
  g.translate(lado / 2, lado / 2);
  g.scale(lado / (2 * radio), lado / (2 * radio));
  g.lineJoin = "round";
  return { hoja, g };
}

// Las dos ruedas se pintan una sola vez por nivel (igual que el fondo). En
// la terraza son platos de cerámica; en la pizarra, una regla redonda de
// madera y una rueda roja.
function crearChapas() {
  const pizarra = enPizarra();
  const tinta = pizarra ? "#3d2408" : decorado.oscuro;

  // La grande, con un hueco en el centro para la burbuja
  let { hoja, g } = hojaRedonda(RUEDA.radio + 4);
  trazarChapa(g, RUEDA.radio, RUEDA.dientes, RUEDA.alto);
  if (pizarra) {
    const madera = g.createRadialGradient(0, 0, RADIO, 0, 0, RUEDA.radio + 3);
    madera.addColorStop(0, "#c8933a");
    madera.addColorStop(0.5, "#f5d680");
    madera.addColorStop(1, "#cf9c40");
    g.fillStyle = madera;
  } else if (enEspacio()) {
    const acero = g.createRadialGradient(0, 0, RADIO, 0, 0, RUEDA.radio + 3);
    acero.addColorStop(0, decorado.metal[0]);
    acero.addColorStop(0.55, mezcla(decorado.metal[1], "#ffffff", 0.35));
    acero.addColorStop(1, decorado.metal[1]);
    g.fillStyle = acero;
  } else {
    g.fillStyle = "#fbf7ee";
  }
  g.fill();
  g.lineWidth = 1.8;
  g.strokeStyle = tinta;
  g.stroke();
  if (pizarra) {
    // Las rayitas de la regla: una larga cada tres
    g.lineWidth = 0.9;
    g.lineCap = "butt";
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * CIRCULO;
      const largo = i % 3 === 0 ? 5.2 : 2.8;
      g.beginPath();
      g.moveTo(Math.sin(a) * 28, -Math.cos(a) * 28);
      g.lineTo(Math.sin(a) * (28 - largo), -Math.cos(a) * (28 - largo));
      g.stroke();
    }
  } else {
    // La cenefa del plato, con sus puntitos
    g.strokeStyle = decorado.color;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 25.6, 0, CIRCULO);
    g.stroke();
    g.fillStyle = "#fbf7ee";
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * CIRCULO;
      g.beginPath();
      g.arc(Math.sin(a) * 25.6, -Math.cos(a) * 25.6, 1.5, 0, CIRCULO);
      g.fill();
    }
  }
  g.fillStyle = pizarra ? decorado.pizarra[1] : decorado.oscuro;
  g.beginPath();
  g.arc(0, 0, RADIO + 2.5, 0, CIRCULO);
  g.fill();
  g.lineWidth = 1.5;
  g.strokeStyle = tinta;
  g.stroke();
  chapaGrande = hoja;

  // La pequeña
  ({ hoja, g } = hojaRedonda(PINON.radio + 4));
  trazarChapa(g, PINON.radio, PINON.dientes, PINON.alto);
  g.fillStyle = pizarra ? "#e2574c" : decorado.acento;
  g.fill();
  g.lineWidth = 1.7;
  g.strokeStyle = pizarra ? "#4a1a14" : decorado.oscuro;
  g.stroke();
  g.fillStyle = "#fbf7ee";
  g.beginPath();
  g.arc(0, 0, pizarra ? 5.5 : 6.5, 0, CIRCULO);
  g.fill();
  g.lineWidth = 1.4;
  g.stroke();
  // Una rayita en el centro, para que se note cómo gira
  g.lineWidth = 1.8;
  g.lineCap = "round";
  g.strokeStyle = pizarra ? "#4a1a14" : decorado.color;
  g.beginPath();
  g.moveTo(-3, 0);
  g.lineTo(3, 0);
  g.stroke();
  chapaChica = hoja;
}

function dibujarChapa(hoja, x, y, radio, giro) {
  if (!hoja) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.drawImage(hoja, -radio - 4, -radio - 4, 2 * radio + 8, 2 * radio + 8);
  ctx.restore();
}

function dibujarMecanismo() {
  // La chapa pequeña, pegada a la grande, que gira al revés que ella
  const separacion = RUEDA.radio + PINON.radio;
  dibujarChapa(chapaChica, CANON_X + Math.sin(PINON_HACIA) * separacion,
    CANON_Y - Math.cos(PINON_HACIA) * separacion, PINON.radio,
    PINON_ENCAJE - angulo * RUEDA.dientes / PINON.dientes);

  // La flecha: sale de la chapa grande y gira con ella
  ctx.save();
  ctx.translate(CANON_X, CANON_Y);
  ctx.rotate(angulo);
  ctx.beginPath();
  ctx.moveTo(0, -RADIO - 36);
  ctx.lineTo(10, -RADIO - 19);
  ctx.lineTo(4, -RADIO - 19);
  ctx.lineTo(4, -RADIO - 8);
  ctx.lineTo(-4, -RADIO - 8);
  ctx.lineTo(-4, -RADIO - 19);
  ctx.lineTo(-10, -RADIO - 19);
  ctx.closePath();
  // Amarilla y perfilada en blanco sobre la pizarra; en la terraza, del
  // color de detalle de los azulejos
  ctx.fillStyle = enPizarra() ? "#ffe98a" : decorado.acento;
  ctx.fill();
  ctx.lineWidth = enPizarra() ? 1.8 : 2.2;
  ctx.lineJoin = "round";
  ctx.strokeStyle = enPizarra() ? "rgba(255, 255, 255, 0.95)" : enEspacio() ? "#04070f" : decorado.oscuro;
  ctx.stroke();
  ctx.restore();

  dibujarChapa(chapaGrande, CANON_X, CANON_Y, RUEDA.radio, angulo);

  // Brillo fijo arriba a la izquierda (la luz no gira con la rueda)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(CANON_X, CANON_Y, RUEDA.radio - 4, Math.PI * 1.08, Math.PI * 1.36);
  ctx.stroke();
}

function dibujarBotonSonido() {
  const x = ANCHO - LADO - 22;
  const y = ALTO - 30;
  if (enPizarra()) {
    // Un redondel hecho a tiza
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, 14, 0.3, CIRCULO + 0.6);
    ctx.stroke();
  } else if (enEspacio()) {
    // Un botón de la nave: oscuro, con el filo encendido
    ctx.fillStyle = "#04070f";
    ctx.strokeStyle = decorado.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, CIRCULO);
    ctx.fill();
    ctx.stroke();
  } else {
    // Un botón de cerámica blanca
    ctx.fillStyle = "#fbf7ee";
    ctx.strokeStyle = decorado.oscuro;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, CIRCULO);
    ctx.fill();
    ctx.stroke();
  }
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
  // Cada nivel tiene su fondo: si ha cambiado el nivel, se vuelve a pintar
  if (nivelDelFondo !== nivelActual) crearFondo();

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fondoFijo) ctx.drawImage(fondoFijo, 0, 0);
  ctx.setTransform(lienzo.width / ANCHO, 0, 0, lienzo.height / ALTO, 0, 0);

  if (enPizarra()) dibujarPompas();   // en la pizarra hacen de polvillo de tiza
  if (enEspacio()) dibujarParpadeo();
  dibujarTecho();
  dibujarLimite();

  // Las burbujas del tablero (con el temblor de aviso y el deslizamiento del techo)
  const tiembla = temblor();
  const desliza = (techoVisual - techo) * ALTO_FILA;
  if (!enPizarra() && !enEspacio()) {
    // En la terraza dan sombra sobre la pared (todas de una vez, para que
    // donde se juntan no salga más oscura)
    ctx.fillStyle = "rgba(90, 60, 30, 0.22)";
    ctx.beginPath();
    for (let f = 0; f <= FILAS_MAX; f++) {
      for (let c = 0; c < columnasDeFila(f); c++) {
        if (!rejilla[f][c]) continue;
        const p = centro(f, c);
        ctx.moveTo(p.x + tiembla + RADIO + 0.6, p.y + desliza + 2.8);
        ctx.arc(p.x + tiembla + 1.6, p.y + desliza + 2.8, RADIO - 1, 0, CIRCULO);
      }
    }
    ctx.fill();
  }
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

  dibujarBase();
  dibujarMecanismo();
  if (actual) dibujarBurbuja(CANON_X, CANON_Y, actual);
  if (siguiente) {
    const x = LADO + 36;
    if (enEspacio()) {
      textoLiso(TEXTOS.siguiente, x, CANON_Y - 14, 8.5, decorado.color, "center", 62, FUENTE_PANTALLA, "700");
    } else if (enPizarra()) {
      textoLiso(comoFrase(TEXTOS.siguiente), x + 1, CANON_Y - 15, 11, "rgba(255, 255, 255, 0.92)", "center", 66, FUENTE_TIZA, "700");
    } else {
      textoArcade(TEXTOS.siguiente, x, CANON_Y - 14, 9, decorado.oscuro, "center", "#ffffff");
    }
    dibujarBurbuja(x, CANON_Y + 14, siguiente, RADIO * 0.72);
  }
  // Las mascotas, una a cada lado del barril (la gata salta un pelín a destiempo)
  const animo = animoDeMascotas();
  dibujarMascota(ctx, "pinguino", 104, ALTO - 15, animo, reloj);
  dibujarMascota(ctx, "gata", 256, ALTO - 15, animo, reloj + 0.17);
  dibujarBotonSonido();

  if (disparo) dibujarBurbuja(disparo.x, disparo.y, disparo.color);
  dibujarMarcador();
}
