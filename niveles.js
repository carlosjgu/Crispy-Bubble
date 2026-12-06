/* =====================================================================
   NIVELES DEL JUEGO
   Este es el único archivo que hay que tocar para ajustar los niveles.
   Se juegan en el orden en que están escritos: el primero es el nivel 1.

   CÓMO SE DIBUJA UN NIVEL
   Cada línea de "filas" es una fila de burbujas, de arriba abajo.
   Cada letra es una burbuja:

       R = rojo        Z = azul        V = verde      A = amarillo
       M = morado      N = naranja     C = celeste    . = hueco vacío

   Las filas van alternando: la 1.ª tiene 9 burbujas, la 2.ª tiene 8,
   la 3.ª tiene 9, la 4.ª tiene 8... (las de 8 van encajadas entre las
   de arriba, como los ladrillos de una pared). Por eso las filas de 8
   se escriben con un espacio delante: así el dibujo de aquí se parece
   al que se ve en el juego. Los espacios no cuentan; solo ayudan a ver
   la forma.

   Máximo 12 filas por nivel (si no, las burbujas empiezan ya tocando
   la línea límite). Todas las burbujas tienen que estar unidas, directa
   o indirectamente, a la fila de arriba: lo que no cuelga de algo, se cae.

   CÓMO HACER UN NIVEL MÁS FÁCIL O MÁS DIFÍCIL
   - disparosParaBajar: cada cuántos disparos baja el techo. Más alto =
     más fácil. Con 0 el techo no baja nunca. Es el ajuste más sencillo.
   - Menos colores distintos o menos filas = más fácil.
   - Parejas y tríos del mismo color juntos = más fácil. Colores
     salteados = más difícil.

   Para probar un nivel suelto sin pasar los anteriores, abre el juego
   añadiendo ?nivel=7 al final de la dirección (cambia el 7 por el
   nivel que quieras).
   ===================================================================== */

const NIVELES = [
  // ---- Nivel 1: bloques (tres colores, para aprender) ----
  {
    disparosParaBajar: 10,
    filas: [
      "R R R Z Z Z V V V",
      " R R Z Z Z V V V",
      "V V V R R R Z Z Z",
      " V V R R R Z Z Z",
      "Z Z Z V V V R R R",
    ],
  },

  // ---- Nivel 2: franjas (cuatro colores) ----
  {
    disparosParaBajar: 9,
    filas: [
      "R R Z Z V V A A R",
      " R Z Z V V A A R",
      "A A R R Z Z V V A",
      " A R R Z Z V V A",
      "V V A A R R Z Z V",
      " V A A R R Z Z V",
    ],
  },

  // ---- Nivel 3: las columnas (tres columnas que cuelgan) ----
  {
    disparosParaBajar: 8,
    filas: [
      "R R Z Z A A V V R",
      " R Z Z A A V V R",
      "V V . R R Z . A A",
      " V . . R Z . . A",
      "Z Z . A A Z . R R",
      " Z . . A V . . R",
      "A A . V V V . Z Z",
      " . . . R R . . .",
      ". . . Z R Z . . .",
    ],
  },

  // ---- Nivel 4: los farolillos (cuelgan de un hilo: córtalo y caen) ----
  {
    disparosParaBajar: 7,
    filas: [
      "R R Z Z V V A A M",
      " M . . Z . . . R",
      ". M . . Z . . R .",
      " A V . A . . Z M",
      "A R V . M . Z A M",
      " R R . V R . A A",
      ". . . V Z R . . .",
      " . . . Z Z . . .",
    ],
  },

  // ---- Nivel 5: la serpiente (cada tramo cuelga del de arriba por un lado) ----
  {
    disparosParaBajar: 7,
    filas: [
      "R R Z Z V V A A M",
      " A M M R R Z Z V",
      ". . . . . . . V R",
      " . . . . . . A R",
      "M M R R Z Z A V V",
      " Z Z V V M M R R",
      "A V . . . . . . .",
      " A V . . . . . .",
      "R R Z Z M M A A Z",
      " V V A A R R Z Z",
    ],
  },

  // ---- Nivel 6: la rosquilla (hueca por dentro) ----
  {
    disparosParaBajar: 5,
    filas: [
      ". . R R Z Z V . .",
      " . Z A A R R V .",
      ". Z M . . . Z A .",
      " R M . . . . Z A",
      "R V . . . . . V M",
      " M V . . . . V M",
      ". M R . . . A R .",
      " . A R M M A R .",
      ". . A V V Z Z . .",
    ],
  },

  // ---- Nivel 7: la copa (con su pie y su base; seis colores) ----
  {
    disparosParaBajar: 6,
    filas: [
      "R R Z Z V V A A M",
      " N N R R Z Z V V",
      ". M M N N R R A .",
      " . Z Z V V M A .",
      ". . A A R R M . .",
      " . . N N Z Z . .",
      ". . . V V A . . .",
      " . . . M A . . .",
      ". . . . M . . . .",
      " . . . R R . . .",
      ". . N N R Z Z . .",
    ],
  },

  // ---- Nivel 8: el panal (lleno de agujeros) ----
  {
    disparosParaBajar: 7,
    filas: [
      "R . Z Z . V V . A",
      " R R . M M . A A",
      "N . V V . N N . Z",
      " N N . R R . Z Z",
      "M . A A . M M . R",
      " M M . V V . R R",
      "Z . N N . A A . V",
      " Z Z . R R . V V",
      "A . M M . Z Z . N",
    ],
  },

  // ---- Nivel 9: la jarra de cerveza (con espuma y asa; siete colores) ----
  {
    disparosParaBajar: 7,
    filas: [
      ". C C R R Z Z . .",
      " N C A R M Z V .",
      ". N A A M M V . .",
      " . N Z Z C V R R",
      ". R R Z C C A . R",
      " . R M M N A . Z",
      ". V V M N N A . Z",
      " . V C C R R Z Z",
      ". A A C M R M . .",
    ],
  },

  // ---- Nivel 10: el corazón ----
  {
    disparosParaBajar: 5,
    filas: [
      ". R R . . . R R .",
      " R M M Z Z M M R",
      "A A M V Z V M A A",
      " A N N V V N N A",
      ". C N C C C N C .",
      " . C Z A A Z C .",
      ". . Z R A R Z . .",
      " . . R M M R . .",
      ". . . V M V . . .",
      " . . . V V . . .",
      ". . . . R . . . .",
    ],
  },
];
