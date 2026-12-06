"use strict";

/* =====================================================================
   EFECTOS DE SONIDO
   No hay archivos de sonido: los pitidos se fabrican al momento, al
   estilo de las máquinas recreativas. Se pueden apagar con el botón del
   altavoz (abajo a la derecha) y el móvil recuerda la elección.
   ===================================================================== */

const CLAVE_SONIDO = "juego-burbujas-sonido";

let sonidoActivo = true;
try {
  sonidoActivo = localStorage.getItem(CLAVE_SONIDO) !== "no";
} catch (error) { /* si el móvil no deja leer, se queda encendido */ }

let altavoz = null; // el "altavoz" del navegador; solo se puede abrir tras un toque

// Los navegadores no dejan sonar nada hasta que la persona toca la pantalla,
// así que esto se llama en cada toque.
function prepararSonido() {
  if (!sonidoActivo) return;
  if (!altavoz) {
    const Altavoz = window.AudioContext || window.webkitAudioContext;
    if (!Altavoz) return;
    try { altavoz = new Altavoz(); } catch (error) { altavoz = null; }
  }
  if (altavoz && altavoz.state === "suspended") altavoz.resume();
}

// Un pitido: tono (en hercios), duración (en segundos) y unos ajustes opcionales
function nota(tono, duracion, ajustes) {
  const a = ajustes || {};
  const cuando = altavoz.currentTime + (a.espera || 0);
  const oscilador = altavoz.createOscillator();
  const volumen = altavoz.createGain();
  oscilador.type = a.onda || "sine";
  oscilador.frequency.setValueAtTime(tono, cuando);
  if (a.hasta) oscilador.frequency.exponentialRampToValueAtTime(a.hasta, cuando + duracion);
  volumen.gain.setValueAtTime(0.0001, cuando);
  volumen.gain.exponentialRampToValueAtTime(a.volumen || 0.1, cuando + 0.008);
  volumen.gain.exponentialRampToValueAtTime(0.0001, cuando + duracion);
  oscilador.connect(volumen);
  volumen.connect(altavoz.destination);
  oscilador.start(cuando);
  oscilador.stop(cuando + duracion + 0.03);
}

const SONIDOS = {
  disparo: () => nota(420, 0.09, { onda: "square", volumen: 0.05, hasta: 780 }),
  rebote: () => nota(300, 0.04, { onda: "triangle", volumen: 0.08 }),
  pegar: () => nota(190, 0.07, { onda: "triangle", volumen: 0.1, hasta: 120 }),
  // Cuantas más burbujas explotan, más sube la escalera de "pops"
  explotar: (cuantas) => {
    for (let i = 0; i < Math.min(cuantas, 10); i++) {
      nota(520 + i * 70, 0.09, { volumen: 0.11, espera: i * 0.035, hasta: (520 + i * 70) * 1.5 });
    }
  },
  caer: () => nota(560, 0.32, { onda: "triangle", volumen: 0.1, espera: 0.1, hasta: 140 }),
  techo: () => nota(110, 0.24, { onda: "sawtooth", volumen: 0.1, hasta: 55 }),
  ganar: () => [523, 659, 784, 1047].forEach((tono, i) =>
    nota(tono, i === 3 ? 0.5 : 0.14, { onda: "square", volumen: 0.06, espera: i * 0.13 })),
  perder: () => [392, 330, 262, 196].forEach((tono, i) =>
    nota(tono, i === 3 ? 0.55 : 0.18, { onda: "triangle", volumen: 0.11, espera: i * 0.17 })),
  boton: () => nota(660, 0.06, { onda: "square", volumen: 0.04 }),
};

function sonar(nombre, dato) {
  if (!sonidoActivo || !altavoz) return;
  try { SONIDOS[nombre](dato); } catch (error) { /* un sonido que falla no para el juego */ }
}

function alternarSonido() {
  sonidoActivo = !sonidoActivo;
  try {
    localStorage.setItem(CLAVE_SONIDO, sonidoActivo ? "si" : "no");
  } catch (error) { /* si el móvil no deja guardar, vale solo para esta vez */ }
  if (sonidoActivo) {
    prepararSonido();
    sonar("boton");
  }
}
