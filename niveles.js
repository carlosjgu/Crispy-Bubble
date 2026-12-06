/* =====================================================================
   NIVELES DEL JUEGO
   Este es el único archivo que hay que tocar para ajustar los niveles.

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
   la línea límite).
   ===================================================================== */

const NIVELES = [
  {
    nombre: "Nivel 1",
    disparosParaBajar: 8,   // cada cuántos disparos baja el techo (0 = nunca)
    filas: [
      "RRAAZZVV",
      " RRAAZZV",
      "ZZVVRRAA",
      " ZZVVRRA",
      "AARRVVZZ",
    ],
  },
];
