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
let nivelDelFondo = -1;   // para qué nivel está pintado el fondo ahora mismo
let chapaGrande = null;   // las dos ruedas del mecanismo de disparo
let chapaChica = null;

// Un fondo para cada nivel: tres colores de pared (de arriba abajo) y el
// dibujo de los azulejos. Si hubiera más niveles que fondos, se repiten.
// Dibujos disponibles: "rombos", "cuadros", "baldosas", "rayas", "lunares",
// "ladrillos" y "corazones".
const FONDOS = [
  { arriba: "#2d1a70", medio: "#171b4d", abajo: "#0d1030", dibujo: "rombos" },     // 1: morado
  { arriba: "#0f566c", medio: "#0c3450", abajo: "#081c33", dibujo: "cuadros" },    // 2: azul petróleo
  { arriba: "#145a3d", medio: "#0c3a33", abajo: "#072024", dibujo: "rayas" },      // 3: verde botella
  { arriba: "#661a3c", medio: "#411233", abajo: "#1f0a26", dibujo: "lunares" },    // 4: granate
  { arriba: "#24388a", medio: "#162458", abajo: "#0b1230", dibujo: "baldosas" },   // 5: azul
  { arriba: "#583320", medio: "#392020", abajo: "#1c1018", dibujo: "ladrillos" },  // 6: taberna
  { arriba: "#4a1a78", medio: "#2c1454", abajo: "#140a30", dibujo: "cuadros" },    // 7: uva
  { arriba: "#0f5a58", medio: "#0b3844", abajo: "#071e2c", dibujo: "rombos" },     // 8: verde azulado
  { arriba: "#3c4466", medio: "#252a48", abajo: "#12142a", dibujo: "baldosas" },   // 9: pizarra
  { arriba: "#781a4a", medio: "#4a1240", abajo: "#200a2c", dibujo: "corazones" },  // 10: frambuesa
];

// Y un marco para cada nivel (los postes de los lados, la viga de arriba y
// el listón de abajo): de qué está hecho y sus dos colores, el oscuro de los
// bordes y el claro del centro. Materiales disponibles: "madera", "piedra",
// "ladrillo", "metal" y "azulejo".
const MARCOS = [
  { material: "madera",   oscuro: "#3b2110", claro: "#8f562b" },   // 1: caoba
  { material: "piedra",   oscuro: "#2a303d", claro: "#6c778a" },   // 2: piedra gris
  { material: "ladrillo", oscuro: "#4a1b13", claro: "#a5452e" },   // 3: ladrillo rojo
  { material: "metal",    oscuro: "#1d293b", claro: "#6a82a3" },   // 4: acero azulado
  { material: "madera",   oscuro: "#45300f", claro: "#a87a31" },   // 5: madera color miel
  { material: "azulejo",  oscuro: "#0e3a33", claro: "#2e8c78" },   // 6: azulejo verde
  { material: "metal",    oscuro: "#48230f", claro: "#c06f37" },   // 7: cobre
  { material: "piedra",   oscuro: "#3d3020", claro: "#9a8156" },   // 8: piedra arenisca
  { material: "ladrillo", oscuro: "#3f1d16", claro: "#9a5240" },   // 9: terracota
  { material: "azulejo",  oscuro: "#2b1250", claro: "#7648b8" },   // 10: azulejo morado
];
let colorTecho = "#7a4a21";   // el tablón que baja es del material del marco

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
  crearChapas();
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

// Los azulejos de la pared: muy suaves, para que no distraigan
function pintarAzulejos(g, dibujo) {
  const claro = "rgba(255, 255, 255, 0.05)";
  const sombra = "rgba(0, 0, 0, 0.14)";
  g.fillStyle = claro;
  g.strokeStyle = claro;
  g.lineWidth = 1;

  if (dibujo === "cuadros") {
    // Tablero de damas
    const lado = 30;
    for (let fila = 0; fila * lado < ALTO; fila++) {
      for (let col = fila % 2; col * lado < ANCHO; col += 2) {
        g.fillRect(col * lado, ARRIBA + fila * lado, lado, lado);
      }
    }
  } else if (dibujo === "baldosas") {
    // Cuadraditos con un poco de relieve: luz por arriba, sombra por abajo
    const lado = 24;
    for (let y = ARRIBA; y < ALTO; y += lado) {
      for (let x = 0; x < ANCHO; x += lado) {
        g.fillStyle = claro;
        g.fillRect(x + 1.5, y + 1.5, lado - 3, lado - 3);
        g.fillRect(x + 1.5, y + 1.5, lado - 3, 1.5);
        g.fillStyle = sombra;
        g.fillRect(x + 1.5, y + lado - 3, lado - 3, 1.5);
      }
    }
  } else if (dibujo === "rayas") {
    // Papel pintado a rayas
    for (let x = 0; x < ANCHO; x += 40) g.fillRect(x, 0, 20, ALTO);
  } else if (dibujo === "lunares") {
    for (let fila = 0; fila * 26 < ALTO; fila++) {
      for (let x = fila % 2 ? 15 : 0; x <= ANCHO; x += 30) {
        g.beginPath();
        g.arc(x, ARRIBA + 13 + fila * 26, 4.5, 0, CIRCULO);
        g.fill();
      }
    }
  } else if (dibujo === "ladrillos") {
    g.strokeStyle = "rgba(255, 255, 255, 0.07)";
    for (let fila = 0; fila * 18 < ALTO; fila++) {
      const y = ARRIBA + fila * 18;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(ANCHO, y);
      for (let x = fila % 2 ? 20 : 0; x <= ANCHO; x += 40) {
        g.moveTo(x, y);
        g.lineTo(x, y + 18);
      }
      g.stroke();
    }
  } else if (dibujo === "corazones") {
    for (let fila = 0; fila * 30 < ALTO; fila++) {
      for (let x = fila % 2 ? 18 : 0; x <= ANCHO; x += 36) {
        const y = ARRIBA + 14 + fila * 30;
        g.beginPath();
        g.moveTo(x, y + 6);
        g.bezierCurveTo(x - 10, y - 1, x - 5, y - 8, x, y - 3);
        g.bezierCurveTo(x + 5, y - 8, x + 10, y - 1, x, y + 6);
        g.fill();
      }
    }
  } else {
    // "rombos": azulejos en diagonal
    g.strokeStyle = "rgba(255, 255, 255, 0.045)";
    for (let i = -ALTO; i < ANCHO + ALTO; i += 30) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + ALTO, ALTO);
      g.moveTo(i + ALTO, 0);
      g.lineTo(i, ALTO);
      g.stroke();
    }
  }
}

function crearFondo() {
  fondoFijo = document.createElement("canvas");
  fondoFijo.width = lienzo.width;
  fondoFijo.height = lienzo.height;
  const g = fondoFijo.getContext("2d");
  g.scale(lienzo.width / ANCHO, lienzo.height / ALTO);

  nivelDelFondo = nivelActual;
  const fondo = FONDOS[nivelActual % FONDOS.length];

  // Pared del bar, con el color y los azulejos de este nivel
  const pared = g.createLinearGradient(0, 0, 0, ALTO);
  pared.addColorStop(0, fondo.arriba);
  pared.addColorStop(0.7, fondo.medio);
  pared.addColorStop(1, fondo.abajo);
  g.fillStyle = pared;
  g.fillRect(0, 0, ANCHO, ALTO);
  pintarAzulejos(g, fondo.dibujo);

  // Profundidad: un foco suave en el centro y las esquinas más oscuras,
  // como si la pared estuviera un poco al fondo
  const foco = g.createRadialGradient(ANCHO / 2, ALTO * 0.4, 0, ANCHO / 2, ALTO * 0.4, 260);
  foco.addColorStop(0, "rgba(255, 255, 255, 0.1)");
  foco.addColorStop(0.5, "rgba(255, 255, 255, 0.04)");
  foco.addColorStop(1, "rgba(255, 255, 255, 0)");
  g.fillStyle = foco;
  g.fillRect(0, 0, ANCHO, ALTO);
  const esquinas = g.createRadialGradient(ANCHO / 2, ALTO * 0.4, 110, ANCHO / 2, ALTO * 0.4, 400);
  esquinas.addColorStop(0, "rgba(0, 0, 0, 0)");
  esquinas.addColorStop(0.5, "rgba(0, 0, 0, 0.17)");
  esquinas.addColorStop(1, "rgba(0, 0, 0, 0.5)");
  g.fillStyle = esquinas;
  g.fillRect(0, 0, ANCHO, ALTO);

  // Suelo, por debajo de la línea límite: igual de oscuro en todos los niveles
  const suelo = g.createLinearGradient(0, Y_LIMITE, 0, ALTO);
  suelo.addColorStop(0, "rgba(13, 16, 48, 0.55)");
  suelo.addColorStop(1, "#0d1030");
  g.fillStyle = suelo;
  g.fillRect(0, Y_LIMITE, ANCHO, ALTO - Y_LIMITE);

  // Tablas del suelo en perspectiva: se abren hacia el jugador
  g.strokeStyle = "rgba(255, 255, 255, 0.05)";
  g.lineWidth = 1;
  g.beginPath();
  for (let i = -8; i <= 8; i++) {
    g.moveTo(ANCHO / 2 + i * 26, Y_LIMITE);
    g.lineTo(ANCHO / 2 + i * 70, ALTO - 26);
  }
  for (const y of [8, 22, 44, 76]) {
    g.moveTo(0, Y_LIMITE + y);
    g.lineTo(ANCHO, Y_LIMITE + y);
  }
  g.stroke();

  const marco = MARCOS[nivelActual % MARCOS.length];
  pintarMarco(g, marco);
  colorTecho = mezcla(marco.oscuro, marco.claro, 0.75);

  // Lo que sobra de pantalla fuera del juego se rellena con el color del
  // marco de este nivel (estilo.css lo recoge con el nombre --marco)
  if (document.body && document.body.style) {
    document.body.style.setProperty("--marco", marco.oscuro);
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

// El marco del tablero: un poste a cada lado, una viga arriba (que hace de
// marcador) y un listón abajo. Tiene otra textura que la pared, para que el
// tablero quede enmarcado y no ocupe toda la pantalla, y cambia de material
// y de color en cada nivel (lista MARCOS, al principio de este archivo).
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

// El techo es un tablón que va bajando, del mismo material que el marco
function dibujarTecho() {
  const abajo = ARRIBA + techoVisual * ALTO_FILA;
  const ancho = ANCHO - 2 * LADO;   // solo entre los dos postes del marco
  if (abajo > ARRIBA) {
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
  }
  // Canto de la barra
  ctx.fillStyle = "#d9a15c";
  ctx.fillRect(LADO, abajo - 5, ancho, 3);
  ctx.fillStyle = "#4e2c0e";
  ctx.fillRect(LADO, abajo - 2, ancho, 2);
}

// Línea límite: si una burbuja la cruza, se pierde
function dibujarLimite() {
  ctx.strokeStyle = "rgba(255, 95, 162, 0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(LADO, Y_LIMITE);
  ctx.lineTo(ANCHO - LADO, Y_LIMITE);
  ctx.stroke();
  ctx.setLineDash([]);
}

function dibujarMarcador() {
  const medio = ARRIBA / 2;
  const borde = LADO + 4;   // los números van pasados los clavos de las esquinas
  textoArcade(TEXTOS.titulo.toUpperCase(), ANCHO / 2, medio + 1, 18, "#ffe14d", "center");

  textoArcade(TEXTOS.marcadorNivel, borde, medio - 11, 9, "#7df9ff", "left");
  textoArcade((nivelActual + 1) + "/" + NIVELES.length, borde, medio + 8, 16, "#ffffff", "left");

  const faltan = disparosQueFaltan();
  if (faltan !== null) {
    textoArcade(TEXTOS.marcadorTecho, ANCHO - borde, medio - 11, 9, "#7df9ff", "right");
    textoArcade(String(faltan), ANCHO - borde, medio + 8, 16, faltan <= 2 ? "#ff6b6b" : "#ffffff", "right");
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

// La base del cañón es un barril de cerveza (encima va el mecanismo)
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

  // Aro de metal (por debajo de la rueda, para que se vea entero)
  ctx.fillStyle = "#aab2bd";
  ctx.strokeStyle = "#2e1705";
  ctx.lineWidth = 1.5;
  ctx.fillRect(x - 38, boca + 24, 76, 6);
  ctx.strokeRect(x - 38, boca + 24, 76, 6);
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

// Las dos chapas se pintan una sola vez (igual que las burbujas)
function crearChapas() {
  // La grande: dorada, con un hueco oscuro en el centro para la burbuja
  let { hoja, g } = hojaRedonda(RUEDA.radio + 4);
  trazarChapa(g, RUEDA.radio, RUEDA.dientes, RUEDA.alto);
  const oro = g.createRadialGradient(0, 0, RADIO, 0, 0, RUEDA.radio + 3);
  oro.addColorStop(0, "#8f5f14");
  oro.addColorStop(0.5, "#ffd75a");
  oro.addColorStop(1, "#b5791c");
  g.fillStyle = oro;
  g.fill();
  g.lineWidth = 1.8;
  g.strokeStyle = "#2e1705";
  g.stroke();
  g.fillStyle = "#1b0b3d";
  g.beginPath();
  g.arc(0, 0, RADIO + 2.5, 0, CIRCULO);
  g.fill();
  g.lineWidth = 1.5;
  g.stroke();
  // Remaches, para que se note cómo gira
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * CIRCULO / 6;
    g.fillStyle = "#6e4810";
    g.beginPath();
    g.arc(Math.sin(a) * 26, -Math.cos(a) * 26, 1.7, 0, CIRCULO);
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.7)";
    g.beginPath();
    g.arc(Math.sin(a) * 26 - 0.5, -Math.cos(a) * 26 - 0.5, 0.6, 0, CIRCULO);
    g.fill();
  }
  chapaGrande = hoja;

  // La pequeña: plateada, con el centro rojo y un tornillo
  ({ hoja, g } = hojaRedonda(PINON.radio + 4));
  trazarChapa(g, PINON.radio, PINON.dientes, PINON.alto);
  const plata = g.createRadialGradient(0, 0, 2, 0, 0, PINON.radio + 3);
  plata.addColorStop(0, "#f4f7fa");
  plata.addColorStop(1, "#8793a3");
  g.fillStyle = plata;
  g.fill();
  g.lineWidth = 1.8;
  g.strokeStyle = "#2e1705";
  g.stroke();
  g.fillStyle = "#e5484d";
  g.beginPath();
  g.arc(0, 0, 6.5, 0, CIRCULO);
  g.fill();
  g.lineWidth = 1.4;
  g.stroke();
  g.lineWidth = 1.8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-3.6, 0);
  g.lineTo(3.6, 0);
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
  ctx.fillStyle = "#ffe14d";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b0633";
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
  // Cada nivel tiene su fondo: si ha cambiado el nivel, se vuelve a pintar
  if (nivelDelFondo !== nivelActual) crearFondo();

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
  dibujarMecanismo();
  if (actual) dibujarBurbuja(CANON_X, CANON_Y, actual);
  if (siguiente) {
    textoArcade(TEXTOS.siguiente, LADO + 36, CANON_Y - 14, 9, "#7df9ff", "center");
    dibujarBurbuja(LADO + 36, CANON_Y + 14, siguiente, RADIO * 0.72);
  }
  // Las mascotas, una a cada lado del barril (la gata salta un pelín a destiempo)
  const animo = animoDeMascotas();
  dibujarMascota(ctx, "pinguino", 104, ALTO - 15, animo, reloj);
  dibujarMascota(ctx, "gata", 256, ALTO - 15, animo, reloj + 0.17);
  dibujarBotonSonido();

  if (disparo) dibujarBurbuja(disparo.x, disparo.y, disparo.color);
  dibujarMarcador();
}
