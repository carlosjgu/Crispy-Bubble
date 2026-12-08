/* Servidor local de pruebas: enseña la carpeta del juego en
   http://localhost:8123 solo en este ordenador. No forma parte del juego;
   sirve para probarlo antes de publicarlo. Se arranca con:
       node herramientas/servidor.js                                   */

const http = require("http");
const fs = require("fs");
const path = require("path");

// El puerto es el 8123, salvo que se pida otro (por si ese ya está ocupado):
// en PowerShell,  $env:PORT = 8127; node herramientas/servidor.js
const PUERTO = parseInt(process.env.PORT, 10) || 8123;
const RAIZ = path.resolve(__dirname, "..");
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
};

http.createServer((peticion, respuesta) => {
  let ruta = decodeURIComponent(peticion.url.split("?")[0]);
  if (ruta.endsWith("/")) ruta += "index.html";
  const archivo = path.join(RAIZ, ruta);

  // No se sale de la carpeta del juego ni enseña archivos ocultos (.git, .claude)
  const fuera = !archivo.startsWith(RAIZ + path.sep);
  const oculto = ruta.split("/").some((trozo) => trozo.startsWith("."));
  if (fuera || oculto) {
    respuesta.writeHead(403).end("No permitido");
    return;
  }

  fs.readFile(archivo, (error, datos) => {
    if (error) {
      respuesta.writeHead(404).end("No encontrado");
      return;
    }
    respuesta.writeHead(200, {
      "Content-Type": TIPOS[path.extname(archivo).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    respuesta.end(datos);
  });
}).listen(PUERTO, "127.0.0.1", () => {
  console.log("Juego disponible en http://localhost:" + PUERTO);
});
