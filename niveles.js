/* =====================================================================
   NIVELES DEL JUEGO
   Este es el único archivo que hay que tocar para ajustar los niveles.
   Se juegan en el orden en que están escritos: el primero es el nivel 1.

   CÓMO SE DIBUJA UN NIVEL
   Cada línea de "filas" es una fila de burbujas, de arriba abajo.
   Cada letra es una burbuja:

       R = rojo        Z = azul        V = verde      A = amarillo
       M = morado      N = naranja     C = celeste    . = hueco vacío

   Las filas van alternando: la 1.ª tiene 8 burbujas, la 2.ª tiene 7,
   la 3.ª tiene 8, la 4.ª tiene 7... (las de 7 van encajadas entre las
   de arriba, como los ladrillos de una pared). Las filas de 7 se
   escriben con un espacio delante solo para que se vea ese encaje;
   los espacios no cuentan.

   Máximo 11 filas por nivel (si no, las burbujas empiezan ya tocando
   la línea límite). Todas las burbujas tienen que estar unidas, directa
   o indirectamente, a la fila de arriba.

   CÓMO HACER UN NIVEL MÁS FÁCIL O MÁS DIFÍCIL
   - disparosParaBajar: cada cuántos disparos baja el techo. Más alto =
     más fácil. Con 0 el techo no baja nunca. Es el ajuste más sencillo.
   - Menos colores distintos o menos filas = más fácil.

   Para probar un nivel suelto sin pasar los anteriores, abre el juego
   añadiendo ?nivel=7 al final de la dirección (cambia el 7 por el
   nivel que quieras).
   ===================================================================== */

const NIVELES = [
  // ---- Nivel 1: tres colores en bloques grandes ----
  {
    disparosParaBajar: 10,
    filas: [
      "RRRZZVVV",
      " RRZZZVV",
      "VVRRZZZR",
      " VVRRZZR",
      "ZZVVRRZZ",
    ],
  },

  // ---- Nivel 2: cuatro colores en franjas ----
  {
    disparosParaBajar: 9,
    filas: [
      "RRZZVVAA",
      " RZZVVAA",
      "AARRZZVV",
      " ARRZZVV",
      "VVAARRZZ",
      " VAARRZZ",
    ],
  },

  // ---- Nivel 3: pirámide invertida ----
  {
    disparosParaBajar: 8,
    filas: [
      "RRZZAAVV",
      " VRRZZAA",
      "AVVRRZZA",
      " AAVVRRZ",
      "ZAAVVRRZ",
      " ZZAAVVR",
      ".RZZAAV.",
      " .RRZZA.",
      "..VRRZ..",
    ],
  },

  // ---- Nivel 4: cinco colores en diagonal ----
  {
    disparosParaBajar: 8,
    filas: [
      "RRZZVVAA",
      " MMRRZZV",
      "AAMMRRZZ",
      " VAAMMRR",
      "ZVVAAMMR",
      " ZZVVAAM",
      "RZZVVAAM",
      " RRZZVVA",
      "MRRZZVVA",
    ],
  },

  // ---- Nivel 5: reloj de arena ----
  {
    disparosParaBajar: 7,
    filas: [
      "RZVAMRZV",
      " RZVAMRZ",
      "..ZVAM..",
      " ..VAM..",
      "..AMRZ..",
      " .VAMRZ.",
      "ZVAMRZVA",
      " ZVAMRZV",
      "ZZVAMRZV",
    ],
  },

  // ---- Nivel 6: columnas cortadas por dos cinturones ----
  {
    disparosParaBajar: 6,
    filas: [
      "RZVAMRZV",
      " RZVAMRZ",
      "MMRRZZVV",
      " RZVAMRZ",
      "RZVAMRZV",
      " AAMMRRZ",
      "ZVAMRZVA",
      " ZVAMRZV",
      "ZZVAMRZV",
    ],
  },

  // ---- Nivel 7: la barra naranja de arriba lo sujeta todo ----
  {
    disparosParaBajar: 6,
    filas: [
      "NNNNNNNN",
      " RZVAMRZ",
      "RRZVAMRZ",
      " AMRZVAM",
      "AAMRZVAM",
      " ZVAMRZV",
      "ZZVAMRZV",
    ],
  },

  // ---- Nivel 8: seis colores en tríos ----
  {
    disparosParaBajar: 6,
    filas: [
      "RRRZZZVV",
      " AAAMMMN",
      "NNRRRZZZ",
      " VVAAAMM",
      "MNNNRRRZ",
      " ZVVVAAA",
    ],
  },

  // ---- Nivel 9: siete colores ----
  {
    disparosParaBajar: 6,
    filas: [
      "RRRZZZVV",
      " AAMMMNN",
      "CCCRRRZZ",
      " VVAAAMM",
      "NNNCCCRR",
      " ZZVVVAA",
    ],
  },

  // ---- Nivel 10: el corazón ----
  {
    disparosParaBajar: 5,
    filas: [
      ".RZ..ZR.",
      " RMZVZMR",
      "AMMVVMMA",
      " ANNCNNA",
      ".CNCCNC.",
      " .VCACV.",
      "..VAAV..",
      " ..ZAZ..",
      "...ZZ...",
      " ...R...",
    ],
  },
];
