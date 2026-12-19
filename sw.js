/* =====================================================================
   "Ayudante" que permite instalar el juego como app y abrirlo sin
   conexión. El navegador lo pone en marcha solo; no hay que tocarlo.

   Cómo funciona: si hay internet, se usa siempre la versión más nueva
   del juego (y se guarda una copia). Si no hay internet, se usa la copia.

   El audio del regalo no se guarda en la copia: los móviles lo piden a
   trocitos y es más seguro dejar que lo descarguen directamente. Sin
   conexión, por tanto, el audio no suena (el vale sí se ve).
   ===================================================================== */

const COPIA = "juego-burbujas-v10";

const ARCHIVOS = [
  ".",
  "index.html",
  "estilo.css",
  "textos.js",
  "niveles.js",
  "sonido.js",
  "dibujo.js",
  "juego.js",
  "manifest.webmanifest",
  "iconos/icono-180.png",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "regalo/vale.png",
];

// Al instalarse: guardar una copia de todo
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(COPIA)
      .then((copia) => copia.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

// Al activarse: borrar copias de versiones anteriores
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== COPIA).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// En cada petición: primero internet; si falla, la copia guardada
self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  const esDeEsteSitio = new URL(peticion.url).origin === self.location.origin;
  if (peticion.method !== "GET" || !esDeEsteSitio || peticion.headers.has("range")) return;

  evento.respondWith(
    fetch(peticion)
      .then((respuesta) => {
        if (respuesta.ok) {
          const duplicado = respuesta.clone();
          caches.open(COPIA).then((copia) => copia.put(peticion, duplicado));
        }
        return respuesta;
      })
      .catch(() => caches.match(peticion, { ignoreSearch: true })
        .then((guardada) => guardada || Response.error()))
  );
});
