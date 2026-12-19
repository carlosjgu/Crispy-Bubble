/* =====================================================================
   NIVELES DEL JUEGO
   Este es el único archivo que hay que tocar para ajustar los niveles.
   Se juegan en el orden en que están escritos: el primero es el nivel 1.

   CÓMO SE DIBUJA UN NIVEL
   Cada línea de "filas" es una fila de burbujas, de arriba abajo.
   Cada letra es una burbuja:

       R = rojo        Z = azul        V = verde      A = amarillo
       M = morado      N = naranja     C = celeste    . = hueco vacío
       X = piedra: no explota con nada y nunca sale por el cañón. Solo
           cae si se corta lo que la sujeta. Ojo: una piedra unida a la
           fila de arriba solo por otras piedras no se puede quitar, y
           baja con el techo (el nivel se gana igual al quitar los colores).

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
   - Con piedras, mejor pocos colores (5 o 6): con 7 y colores
     salteados sale casi imposible.

   Los niveles 11 a 30 son un extra: el regalo sale al superar el 10.
   Del 21 en adelante el decorado es el espacio (se pinta en dibujo.js).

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

  // ==== NIVELES EXTRA (11-20) ====
  // Se abren después del regalo, que sale al superar el nivel 10.
  // Traen piedras (X): no explotan; solo caen si se corta lo que las sujeta.

  // ---- Nivel 11: la muralla (primeras piedras, entre las almenas) ----
  {
    disparosParaBajar: 6,
    filas: [
      "R R Z Z V V A A M",
      " N N R R Z Z V M",
      "X M M X A A X N N",
      " V V R N N Z Z A",
      "Z Z . R A . V V .",
      " M . . A . . R .",
    ],
  },

  // ---- Nivel 12: el reloj de arena (cuello de piedra) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R Z Z V V A A M",
      " N N R R Z Z V M",
      ". A A M M N N Z .",
      " . V V R R A A .",
      ". . M M N Z Z . .",
      " . . X V X . . .",
      ". . . A V R . . .",
      " . . Z Z M M . .",
      ". R R N N A A V .",
    ],
  },

  // ---- Nivel 13: el peine (cuelga de una viga de piedra: nada cae de golpe) ----
  {
    disparosParaBajar: 5,
    filas: [
      "X X X X X X X X X",
      " R R V A M N C C",
      "Z Z A A N N R Z V",
      " A . N . R . V V",
      "M . C . Z . A . N",
      " M . C . Z . A .",
    ],
  },

  // ---- Nivel 14: los péndulos (tres racimos con lastre de piedra) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R Z Z V V A A M",
      " A . . R . . V .",
      ". A . . Z . . M .",
      " V Z . M A . R M",
      "R X A M X Z V X R",
      " R Z . V V . A Z",
      ". M . . R . . A .",
    ],
  },

  // ---- Nivel 15: el zigzag (serpiente con codos de piedra) ----
  {
    disparosParaBajar: 7,
    filas: [
      "R R Z Z V A M M N",
      " N C C R R A V X",
      ". . . . . . . C A",
      " . . . . . . V N",
      "Z Z A R C N N M R",
      " X V V Z M A R C",
      "A R . . . . . . .",
      " C Z . . . . . .",
      "M M V A A Z C C N",
    ],
  },

  // ---- Nivel 16: el paraguas (lo de arriba solo se alcanza rebotando) ----
  {
    disparosParaBajar: 4,
    filas: [
      "R R V A M N N Z Z",
      " M V V Z R A N N",
      "Z A A . M . R V V",
      " . . . M M . . .",
      ". . . . Z . . . .",
      " . . X X X X . .",
    ],
  },

  // ---- Nivel 17: la raspa (espina de piedra que baja con el techo) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R V A X M M Z Z",
      " . . . X . . . .",
      ". . Z Z X V V . .",
      " . . . X . . . .",
      ". . R A X A M . .",
      " . . . X . . . .",
      ". . V V R Z Z . .",
    ],
  },

  // ---- Nivel 18: las cortinas (dos muros de piedra; los lados, de rebote) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R X V A A X M Z",
      " Z R X V V X M Z",
      "A A X Z M M X V V",
      " V A X Z R X R A",
      "Z Z . . R . . R A",
    ],
  },

  // ---- Nivel 19: la caja fuerte (se entra por un lado, rebotando en la pared) ----
  {
    disparosParaBajar: 4,
    filas: [
      "R R V V M M Z Z A",
      " . . . A Z . . .",
      ". . . . R . . . .",
      " . . X X X X . .",
      ". . X Z V V X . .",
      " . . . M M R X .",
      ". . X R Z Z X . .",
      " . . X X X X . .",
    ],
  },

  // ---- Nivel 20: el corazón de piedra ----
  {
    disparosParaBajar: 7,
    filas: [
      ". R R . . . V V .",
      " M N Z . . Z R M",
      "Z A R R M N N V A",
      " Z V N A A M Z R",
      ". M Z Z V A N N .",
      " . A A M M R X .",
      ". . Z V V Z X . .",
      " . . R R Z X . .",
      ". . . M X X . . .",
    ],
  },

  // ==== NIVELES DEL ESPACIO (21-30) ====
  // Otro extra, con decorado propio (el espacio) y siluetas de allí arriba.

  // ---- Nivel 21: el cohete (morro de piedra: nada cae de golpe) ----
  {
    disparosParaBajar: 4,
    filas: [
      ". . . X X X . . .",
      " . . R R Z Z . .",
      ". . V A A M V . .",
      " . . M Z Z R . .",
      ". . V R R A A . .",
      " . X M M V V X .",
      ". X . A Z A . X .",
      " . . . A A . . .",
    ],
  },

  // ---- Nivel 22: el satélite (dos paneles de piedra tapan lo de arriba) ----
  {
    disparosParaBajar: 4,
    filas: [
      "R R Z Z V V A A M",
      " . . . M R R . .",
      ". . . A Z Z . . .",
      " X X X V V X X X",
      ". . . R M M . . .",
      " . . . A A . . .",
    ],
  },

  // ---- Nivel 23: el cinturón de asteroides (una hilera de piedras con huecos) ----
  {
    disparosParaBajar: 4,
    filas: [
      "R R Z Z V V A A M",
      " M M R R A A Z Z",
      "X . X . X . X . X",
      " V V . A A . R R",
      ". M . . Z . . V .",
    ],
  },

  // ---- Nivel 24: el cometa (la cabeza de piedra cuelga de la cola) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R Z Z V V A A M",
      " M N N A R R Z .",
      ". . . . . V N Z .",
      " . . . . . M M R",
      ". . . . . . A R N",
      " . . . . . X X X",
      ". . . . . . X X X",
      " . . . . . Z X X",
    ],
  },

  // ---- Nivel 25: la luna creciente (lomo de piedra que baja con el techo) ----
  {
    disparosParaBajar: 5,
    filas: [
      ". . X R R Z Z . .",
      " . X V V A A . .",
      ". X M M R . . . .",
      " X Z Z A . . . .",
      ". X V V M . . . .",
      " . X A A R R . .",
      ". . X M M Z Z . .",
    ],
  },

  // ---- Nivel 26: la estación (eje de piedra; los brazos tapan lo de arriba) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R Z X X X A M M",
      " . . . X X . . .",
      ". . . . X . . . .",
      " R R Z X X A V V",
      ". Z Z . X . M M .",
      " . . . X X . . .",
      ". . . A X V . . .",
    ],
  },

  // ---- Nivel 27: el planeta con anillo (el anillo de piedra tapa media bola) ----
  {
    disparosParaBajar: 6,
    filas: [
      "R R Z Z V V A A M",
      " . . M N R R . .",
      ". . A A Z N V . .",
      " X X V R R M X X",
      ". . M N A A Z . .",
      " . . Z V V N . .",
    ],
  },

  // ---- Nivel 28: el ovni (el platillo tapa la cúpula: hay que rebotar) ----
  {
    disparosParaBajar: 5,
    filas: [
      "R R Z Z V V A A M",
      " . . M R R A . .",
      ". . Z Z V V M . .",
      " . X X X X X X .",
      ". . . A R A . . .",
      " . . V R Z . . .",
      ". . M V . Z M . .",
    ],
  },

  // ---- Nivel 29: el agujero negro (núcleo de piedra dentro de un anillo) ----
  {
    disparosParaBajar: 6,
    filas: [
      "R R Z N V V A N M",
      " . . R Z V A . .",
      ". . V X X X A . .",
      " . N X X X X M .",
      ". . M X X X Z . .",
      " . . N M Z N . .",
    ],
  },

  // ---- Nivel 30: la galaxia (núcleo de piedra entre dos brazos) ----
  {
    disparosParaBajar: 4,
    filas: [
      "R R Z Z V V A A M",
      " N N M M R R Z Z",
      "A A . . V . . N N",
      " Z . . X X . . M",
      "Z . . X X X . . M",
      " V . . X X . . A",
      "V R R . N . Z Z A",
      " . A A N N M M .",
    ],
  },
];
