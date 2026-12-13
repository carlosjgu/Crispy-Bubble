/* Simulador para calibrar la dificultad de los niveles.
   Carga el juego de verdad (juego.js + niveles.js) sin pantalla y hace que
   un "jugador automático" juegue muchas partidas de cada nivel. Devuelve
   el porcentaje de partidas ganadas: cuanto más bajo, más difícil.

   No forma parte del juego. Se usa así:
       node herramientas/probar-niveles.js            (40 partidas por nivel)
       node herramientas/probar-niveles.js 100        (100 partidas por nivel)
       node herramientas/probar-niveles.js 100 7      (solo el nivel 7)

   El jugador automático elige en cada disparo el tiro que más burbujas
   quita; si no puede quitar ninguna, junta colores iguales. Apunta con un
   pequeño error al azar, como una persona. No planifica a largo plazo, así
   que una persona atenta lo hará algo mejor que él.                       */

const vm = require("vm");
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");
const PARTIDAS = parseInt(process.argv[2], 10) || 40;
const SOLO_NIVEL = parseInt(process.argv[3], 10) || 0;
// Grados de error al apuntar (0 = puntería perfecta). Se puede cambiar al
// vuelo con un quinto dato: "node herramientas/probar-niveles.js 40 0 -1 1.5"
// (0 = todos los niveles, -1 = sin cambiar el techo, 1.5 = error de puntería).
// Va en 2.5 porque la guía de apuntado es corta y cuesta afinar los tiros largos.
const ERROR_PUNTERIA = parseFloat(process.argv[5]) || 2.5;
// Sexto dato opcional: un 2 hace que el jugador piense también el tiro
// siguiente (ve la burbuja que viene después, como una persona atenta).
// Juega bastante mejor, pero tarda unas seis veces más. Es el que se usa
// para calibrar los niveles extra (11-20):
//     node herramientas/probar-niveles.js 40 15 -1 2.5 2
const PENSAR = parseInt(process.argv[6], 10) === 2 ? 2 : 1;

// ---- Un navegador de mentira, lo justo para que juego.js arranque ----
function crearJuego() {
  const nada = () => {};
  // Un "pincel" de mentira que acepta cualquier orden de dibujo sin hacer nada
  const pincel = new Proxy(function () {}, { get: () => pincel, apply: () => pincel, set: () => true });
  const elemento = () => ({
    addEventListener: nada,
    setPointerCapture: nada,
    classList: { add: nada, remove: nada, toggle: nada, contains: () => false },
    getContext: () => pincel,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 640 }),
    textContent: "",
  });
  const mundo = {
    document: { getElementById: elemento, createElement: elemento },
    window: { addEventListener: nada, devicePixelRatio: 1 },
    localStorage: { getItem: () => null, setItem: nada },
    location: { search: "" },
    requestAnimationFrame: nada,
    setTimeout: nada,
    URLSearchParams,
    console,
  };
  vm.createContext(mundo);
  for (const archivo of ["textos.js", "niveles.js", "sonido.js", "dibujo.js", "juego.js"]) {
    vm.runInContext(fs.readFileSync(path.join(RAIZ, archivo), "utf8"), mundo, { filename: archivo });
  }
  vm.runInContext(JUGADOR_AUTOMATICO, mundo, { filename: "jugador-automatico" });
  return mundo;
}

// ---- El jugador automático (se ejecuta "dentro" del juego) ----
const JUGADOR_AUTOMATICO = `
function botContar() {
  let n = 0;
  for (const fila of rejilla) for (const b of fila) if (b) n++;
  return n;
}
function botCopia() {
  return { rejilla: rejilla.map((f) => f.slice()), techo, disparosHechos, estado, actual, siguiente };
}
function botRestaura(s) {
  rejilla = s.rejilla.map((f) => f.slice());
  techo = s.techo; disparosHechos = s.disparosHechos; estado = s.estado;
  actual = s.actual; siguiente = s.siguiente; disparo = null; efectos = [];
}
function botLanzar(a) {
  angulo = Math.max(-ANGULO_MAX, Math.min(ANGULO_MAX, a));
  disparar();
  let tope = 0;
  while (disparo && tope++ < 5000) moverDisparo(1 / 60);
  efectos = [];
}
// Puntúa un tiro sin dejar rastro: lo prueba y deshace
function botPuntuar(a) {
  const antes = botCopia();
  const color = actual;
  const habia = botContar();
  botLanzar(a);
  let puntos;
  if (estado === "ganado") puntos = 1e6;
  else if (estado === "perdido") puntos = -1e6;
  else {
    const quitadas = habia + 1 - botContar();
    if (quitadas >= 3) puntos = 1000 * quitadas;
    else {
      // Dónde ha caído y cuántas del mismo color tiene al lado
      puntos = 0;
      for (let f = 0; f <= FILAS_MAX; f++) {
        for (let c = 0; c < columnasDeFila(f); c++) {
          if (rejilla[f][c] && !antes.rejilla[f][c]) {
            const iguales = vecinos(f, c).filter(([vf, vc]) => rejilla[vf][vc] === color).length;
            puntos = 10 * iguales - 2 * (f + techo);
          }
        }
      }
    }
  }
  botRestaura(antes);
  return puntos;
}
function botJugarNivel(indice, errorGrados, pensar) {
  cargarNivel(indice);
  let disparos = 0;
  while (estado === "jugando" && disparos < 400) {
    let mejor = 0, mejorPuntos = -Infinity;
    const tiros = [];
    for (let g = -78; g <= 78; g += 3) {
      const a = g * Math.PI / 180;
      const p = botPuntuar(a) + Math.random(); // el azar desempata
      tiros.push({ a, p });
      if (p > mejorPuntos) { mejorPuntos = p; mejor = a; }
    }
    if (pensar === 2 && mejorPuntos < 1e6) {
      // Con los seis mejores tiros, mira qué se podría hacer con la burbuja siguiente
      tiros.sort((x, y) => y.p - x.p);
      mejorPuntos = -Infinity;
      for (const tiro of tiros.slice(0, 6)) {
        const antes = botCopia();
        botLanzar(tiro.a);
        let despues = 0;
        if (estado === "jugando") {
          despues = -Infinity;
          for (let g = -78; g <= 78; g += 3) despues = Math.max(despues, botPuntuar(g * Math.PI / 180));
        }
        botRestaura(antes);
        const total = tiro.p + 0.8 * despues;
        if (total > mejorPuntos) { mejorPuntos = total; mejor = tiro.a; }
      }
    }
    // Error de puntería parecido al de una persona
    const azar = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    botLanzar(mejor + azar * errorGrados * Math.PI / 180);
    disparos++;
  }
  return { ganado: estado === "ganado", disparos };
}
// Comprueba que el nivel está bien escrito
function botRevisar(indice) {
  const fallos = [];
  const nivel = NIVELES[indice];
  nivel.filas.forEach((texto, f) => {
    const letras = texto.replace(/\\s/g, "");
    if (letras.length !== columnasDeFila(f)) fallos.push("fila " + (f + 1) + " tiene " + letras.length + " letras y debería tener " + columnasDeFila(f));
    for (const letra of letras) if (letra !== "." && !COLORES[letra.toUpperCase()]) fallos.push("fila " + (f + 1) + ": letra desconocida " + letra);
  });
  if (nivel.filas.length > FILAS_MAX - 1) fallos.push("demasiadas filas");
  cargarNivel(indice);
  const antes = botContar();
  soltarColgantes();
  if (botContar() !== antes) fallos.push((antes - botContar()) + " burbujas no están unidas al techo");
  efectos = [];
  return { fallos, burbujas: antes, colores: coloresEnTablero().length, filas: nivel.filas.length, techoCada: nivel.disparosParaBajar || 0 };
}
`;

// ---- Informe ----
const juego = crearJuego();
const total = vm.runInContext("NIVELES.length", juego);
// Cuarto dato opcional: probar ese nivel con otro ritmo de techo, sin tocar niveles.js
// (por ejemplo "node herramientas/probar-niveles.js 60 7 5" = nivel 7 bajando cada 5 disparos)
const TECHO_DE_PRUEBA = parseInt(process.argv[4], 10);
if (SOLO_NIVEL && TECHO_DE_PRUEBA >= 0) {
  vm.runInContext("NIVELES[" + (SOLO_NIVEL - 1) + "].disparosParaBajar = " + TECHO_DE_PRUEBA, juego);
}
console.log("Partidas por nivel: " + PARTIDAS + "\n");
console.log("Nivel | colores | filas | burbujas | techo cada | partidas ganadas | disparos al ganar");
for (let i = 0; i < total; i++) {
  if (SOLO_NIVEL && SOLO_NIVEL !== i + 1) continue;
  const ficha = vm.runInContext("botRevisar(" + i + ")", juego);
  let ganadas = 0, disparos = 0;
  for (let p = 0; p < PARTIDAS; p++) {
    const r = vm.runInContext("botJugarNivel(" + i + ", " + ERROR_PUNTERIA + ", " + PENSAR + ")", juego);
    if (r.ganado) { ganadas++; disparos += r.disparos; }
  }
  console.log([
    String(i + 1).padStart(5), String(ficha.colores).padStart(7), String(ficha.filas).padStart(5),
    String(ficha.burbujas).padStart(8), String(ficha.techoCada).padStart(10),
    (Math.round(100 * ganadas / PARTIDAS) + " %").padStart(16),
    (ganadas ? String(Math.round(disparos / ganadas)) : "-").padStart(17),
  ].join(" | "));
  for (const fallo of ficha.fallos) console.log("      ¡OJO! " + fallo);
}
