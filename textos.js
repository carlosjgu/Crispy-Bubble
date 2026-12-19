/* =====================================================================
   TEXTOS DEL JUEGO
   Todas las frases que salen en pantalla están aquí, para poder
   cambiarlas a mano sin tocar nada más.

   Cambia solo lo que va entre comillas, a la derecha de los dos puntos.
   Lo que va entre llaves, como {nivel} o {total}, lo rellena el juego
   con el número que toque: no lo borres ni lo traduzcas.

   (El nombre que sale bajo el icono al instalar la app no está aquí:
   está en el archivo manifest.webmanifest.)
   ===================================================================== */

const TEXTOS = {
  // ---- Pantalla de inicio ----
  titulo: "Crispy Bubble",
  subtitulo: "El juego de Cristina",
  inicioNuevo: "{total} rondas te esperan",
  inicioContinuar: "Vas por el nivel {nivel} de {total}",
  inicioCompletado: "¡Te has pasado los {total} niveles!",
  jugar: "Jugar",
  continuar: "Continuar",
  jugarOtraVez: "Jugar otra vez",
  verRegalo: "Ver mi regalo",

  // ---- Selector de nivel (se abre desde la pantalla de inicio) ----
  elegirNivel: "Elegir nivel",
  nivelesTitulo: "Elige nivel",
  nivelesTexto: "Los que tienen candado se abren al llegar a ellos.",

  // ---- Marcador de arriba, durante la partida ----
  marcadorNivel: "NIVEL",
  marcadorTecho: "TECHO BAJA EN",
  siguiente: "SIGUIENTE",

  // ---- Lo que hay escrito a tiza en una esquina, en los niveles de pizarra ----
  // (si se deja vacío, "", no se escribe nada)
  pizarra: "Profe Cris",

  // ---- Al superar un nivel ----
  superadoTitulo: "¡Nivel {nivel} superado!",
  superadoTexto: "¡Marchando el nivel {siguiente} de {total}!",
  superadoBoton: "Siguiente nivel",

  // ---- Al superar el último nivel extra (el regalo sale antes, en el nivel 10) ----
  extraTitulo: "¡Matrícula de honor!",
  extraTexto: "Te has pasado los {total} niveles. Ya no queda nada que enseñarte, profe.",
  extraBoton: "Volver al inicio",

  // ---- Al perder ----
  perdidoTitulo: "¡Se nos fue la olla!",
  perdidoTexto: "Las burbujas han cruzado la línea.",
  perdidoBoton: "Otra ronda",

  // ---- Pantalla final (el regalo) ----
  finalTitulo: "¡Feliz cumpleaños, Cristina!",
  finalTexto: "La casa invita: tienes un mensaje esperándote.",
  escuchar: "▶ Escuchar mensaje",
  sonando: "Sonando…",
  escucharOtraVez: "▶ Escuchar otra vez",
  valeTexto: "Y esto es para ti:",
  valeSinAudio: "No se ha podido reproducir el mensaje, pero aquí tienes tu vale:",
  descargar: "Descargar vale",
  volver: "Volver al inicio",
};
