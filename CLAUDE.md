# CLAUDE.md — Videojuego de cumpleaños (bubble shooter)

## Qué es
Juego para móvil tipo "bubble shooter" (disparar burbujas hacia arriba; tres o
más del mismo color explotan), hecho como regalo de cumpleaños.
**Fecha límite: 8 de diciembre de 2026.**

## Reglas de trabajo
1. **La versión más simple primero.** Primero que funcione, luego que quede
   bonito. No añadir nada que no se haya pedido.
2. **Commit de Git antes de cada cambio grande**, para poder volver atrás.
3. **Explicar todo en lenguaje sencillo.** Carlos no es programador: nada de
   jerga sin traducir, y decir siempre qué se ha hecho y cómo probarlo.
4. Trabajar en español.
5. Preguntar antes de borrar o sobrescribir nada, antes de instalar nada y
   antes de publicar o subir nada a internet.
6. Nada de datos inventados: si hay duda, decir «no estoy seguro».

## Requisitos del juego
- Android (Chrome) en vertical y con el dedo; también iPhone (Safari).
  Instalable como app (PWA).
- 10 niveles de dificultad creciente: más colores y un techo que baja cada
  cierto número de disparos.
- Los niveles viven en un archivo aparte, fácil de ajustar a mano.
- El progreso se guarda en el móvil: al volver, sigue en su nivel.
  Reintentos ilimitados.
- Al completar el nivel 10: pantalla final con un botón que reproduce un
  audio y, cuando termina, muestra un vale con botón para descargarlo.
- Atajo oculto: tocar cinco veces el título salta a la pantalla final.

## Límite legal
Se copia el género (mecánicas comunes de los bubble shooter), no un juego
concreto. Nombre, personajes, gráficos, sonidos y niveles son propios: nada
tomado ni calcado de Puzzle Bobble / Bust-a-Move ni de ningún otro juego.

## Técnica (decisiones)
- HTML + CSS + JavaScript puro, sin instalar nada y sin librerías externas.
- Publicación gratuita con GitHub Pages. Publicado el 6 de diciembre de
  2026 en https://carlosjgu.github.io/Crispy-Bubble/ (la dirección
  distingue mayúsculas: con «crispy-bubble» en minúsculas no funciona).
  Repositorio público: https://github.com/carlosjgu/Crispy-Bubble
- Para publicar una versión nueva (siempre con el visto bueno de Carlos):
  `git push origin main main:gh-pages`. La web sale de la rama `gh-pages`,
  que debe ir siempre igual que `main`; tarda alrededor de un minuto.

## Cómo está montado
- El juego se llama «Crispy Bubble» (nombre elegido por Carlos: guiño a
  «Cris» y al juego que ella jugaba, sin usar «Bobble», que es la marca).
  Tema: bar; estilo recreativa. Las burbujas son bolas sólidas y brillantes
  de un solo color, sin dibujos dentro (así las prefiere Carlos). Hay dos
  mascotas, una a cada lado del barril: Caña (pingüino camarero) y Tapa
  (gata cocinera). Son propias: nada de dragones.
- Ajustes pedidos por Carlos tras probarlo en el móvil (6-dic-2026): tablero
  de 9 burbujas de ancho (con 8 le parecían gordas); guía de apuntado corta
  a propósito (flecha y tres puntos: marca la dirección, no el destino; se
  regula con `LARGO_GUIA` en `juego.js`); y cada nivel con una silueta
  distinta (columnas, farolillos, serpiente, rosquilla, copa, panal, jarra,
  corazón), no bloques macizos a los que solo se añaden colores.
- Más ajustes pedidos por Carlos (7-dic-2026): la burbuja va sobre un
  mecanismo propio de dos «chapas» de botellín que engranan y giran al
  apuntar (encima del barril); la burbuja cargada y la «siguiente» NO
  cambian de color aunque ese color desaparezca del tablero (hay que
  gastarlas; las que salen después sí son solo de colores que quedan); cada
  nivel tiene su fondo (color y azulejos distintos, lista `FONDOS` en
  `dibujo.js`), suave y con algo de profundidad; y el tablero no ocupa toda
  la pantalla: va dentro de un marco con otra textura (un poste a cada
  lado, la viga del marcador arriba y un listón abajo). El marco también
  cambia en cada nivel, de material y de color (madera, piedra, ladrillo,
  metal, azulejo: lista `MARCOS` en `dibujo.js`). El ancho de los postes es
  `LADO` en `juego.js`: cuanto más anchos, más pequeñas las burbujas. Al
  estrecharlas hubo que dar una fila más de margen (`FILAS_MAX = 14`) para
  que los últimos niveles no se endurecieran. Lo que sobra de pantalla
  fuera del juego se rellena con el color del marco de ese nivel
  (`estilo.css`).
- Cambio de diseño pedido por Carlos (8-dic-2026), que sustituye al aspecto
  de bar-recreativa de los puntos anteriores (fondos `FONDOS`, marcos
  `MARCOS`, barril y chapas ya no existen; las medidas `LADO`, `ARRIBA` y
  `FILAS_MAX` siguen igual). Ahora hay dos decorados que se alternan: los
  niveles impares son una «terraza de verano» (pared clara, azulejos, toldo
  de rayas con el marcador en placas, maceta de barro y platos de cerámica
  como ruedas; cuando baja el techo, baja el toldo) y los pares una «pizarra
  de colegio» (marco de madera, todo escrito a tiza, burbujas pintadas a
  tiza, libros como base y «Profe Cris» en una esquina, de broma: Cris es
  profe). Cada nivel tiene sus colores: lista `DECORADOS` en `dibujo.js`.
  La frase de la pizarra está en `textos.js` (`pizarra`). La letra de tiza
  es la que tenga cada móvil (`FUENTE_TIZA`), no un archivo propio. Los
  carteles (portada, avisos, final) siguen con el estilo anterior.
- Niveles extra pedidos por Carlos (13-dic-2026, porque Cris se pasó los 10
  muy rápido): ahora hay 20. El regalo sigue saliendo al superar el nivel
  10 (`NIVEL_DEL_REGALO` en `juego.js`); los niveles 11-20 son un extra
  que se abre después, y al acabar el 20 sale un cartel de enhorabuena
  (frases `extra...` en `textos.js`). Traen una pieza nueva, la piedra
  (letra `X` en `niveles.js`): no explota, nunca sale por el cañón y solo
  cae si se corta lo que la sujeta; el nivel se gana al quitar todos los
  colores, aunque queden piedras. Carlos descartó las burbujas «con
  candado». En los últimos niveles hay zonas tapadas por piedra a las que
  se llega rebotando en la pared. Los decorados se repiten (el 11 usa el
  del 1, etc.). Dificultad medida con el jugador automático: del 20-30 %
  en los niveles 11-14 al 3 % o menos en los 18-20 (Carlos pidió «decenas
  de intentos» en los tres últimos). Con piedras, usar 5-6 colores y
  parejas: con 7 colores salteados el jugador automático no gana nunca.
- Selector de nivel pedido por Carlos (19-dic-2026): en la portada hay un
  botón «Elegir nivel» (sale cuando ya se ha superado al menos un nivel)
  que abre una cuadrícula con los 20 niveles; los que no se han alcanzado
  salen con candado y no se pueden pulsar. Para que funcione, el progreso
  guardado es ahora «el nivel más alto alcanzado» y solo sube: rejugar un
  nivel anterior no hace perder lo avanzado, y «Jugar otra vez» (tras
  acabar los 20) empieza en el 1 sin borrar nada.
- Diez niveles más pedidos por Carlos (19-dic-2026): ahora hay 30. Los
  niveles 21-30 tienen un tercer decorado, el «espacio» (cielo de estrellas
  con nebulosas, marco de metal, marcador en pantallas, suelo de luna y un
  astro distinto al fondo en cada nivel: lista `ESPACIOS` en `dibujo.js`;
  qué decorado toca a cada nivel lo decide `decoradoDe`). Carlos lo pidió
  para que el fondo no fuera repetitivo. Siluetas del espacio (cohete,
  satélite, cinturón de asteroides, cometa, luna, estación, planeta con
  anillo, ovni, agujero negro, galaxia), todas con piedras. Dificultad
  pedida: parecida a la de los niveles 15-20; con el jugador automático
  salen entre el 3 % y el 13 % aproximadamente.
- `index.html` (página), `estilo.css` (aspecto de carteles y botones),
  `juego.js` (reglas), `dibujo.js` (todo lo que se pinta: burbujas, fondo,
  barril, mascotas) y `sonido.js` (efectos de sonido, fabricados al
  momento, sin archivos).
- Archivos que Carlos puede ajustar a mano: `niveles.js` (los 10 niveles) y
  `textos.js` (todas las frases del juego, incluido el título).
- App instalable: `manifest.webmanifest` (nombre e icono de la app),
  `iconos/` y `sw.js` (copia para abrir sin conexión; el audio del regalo
  no se guarda en esa copia). Si se añade un archivo nuevo al juego, hay
  que apuntarlo en la lista de `sw.js`. Si cambia el título, cambiarlo
  también en `manifest.webmanifest` y en `index.html`.
- Probar en el ordenador: doble clic en `index.html`, o
  `node herramientas/servidor.js` y abrir http://localhost:8123 (si ese
  puerto está ocupado, admite otro con la variable `PORT`; la vista previa
  de Claude usa el 8127).
- Saltar a un nivel suelto para probarlo: añadir `?nivel=7` a la dirección
  (no toca el progreso guardado).
- Calibrar dificultad: `node herramientas/probar-niveles.js 80` hace que un
  jugador automático juegue 80 partidas de cada nivel y da el % ganado.
  Es una referencia aproximada, no sustituye a probarlo una persona.
  Curva buscada con ese jugador: niveles 1-4 cerca del 100 %, luego bajando
  poco a poco hasta alrededor del 35 % en el nivel 10.
- `herramientas/` no forma parte del juego.

## Archivos que pone Carlos
En la carpeta `regalo/`, con estos nombres exactos. Desde el 7-dic-2026 ya
son los definitivos que mandó Carlos (el audio dura 5,4 s; el vale es un PNG
vertical de 1122 × 1402), no los de prueba:
- `regalo/audio.m4a` — el mensaje de audio (grabado con un iPhone).
- `regalo/vale.png` — la imagen del vale.

Si el vale llega en otro formato (JPG, PDF), hay que cambiar el nombre en
`index.html` (aparece dos veces: la imagen y el botón de descarga).
