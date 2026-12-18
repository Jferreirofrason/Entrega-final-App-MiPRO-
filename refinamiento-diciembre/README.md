# Refinamiento de diciembre 2026 · App MiPRO

Los documentos de diseño de la ronda de refinamiento de diciembre, y el
código del prototipo con el que se armaron, en [`prototipo/`](prototipo).

⚠️ **`prototipo/` no es [`../app/`](../app).** Son dos copias independientes,
con su propio deploy cada una: `prototipo/` es el de esta ronda y `../app/` es
el original, que acá no se tocó.

| | |
|---|---|
| **App de esta ronda** | https://app-mipro-refinamiento-diciembre.vercel.app |
| **Prototipo original** | https://app-mipro-app.vercel.app · código en [`../app/`](../app) |

⚠️ **Los dos links sirven cosas distintas.** El de refinamiento tiene los
ajustes de diciembre; el original quedó como estaba. Antes de mirar una
pantalla, fijate en cuál de los dos estás.

## Qué hay acá

| Archivo | Qué es |
|---|---|
| `login-handoff.pdf` | **Detalles de diseño de la pantalla de acceso** (HU-1594): la pantalla completa, sus diez estados con el de error incluido, el comportamiento con el teclado abierto y los íconos. Es el documento para desarrollo |
| `login-handoff.md` · `.html` | El mismo documento, en fuente y en web |
| `hu-catalogo-navegacion-handoff.pdf` | **Detalles de diseño de la navegación del catálogo**: los tres niveles, la flecha de retroceso, el sistema visual y los íconos. Es el documento para desarrollo |
| `hu-catalogo-navegacion-handoff.md` · `.html` | El mismo documento, en fuente y en web |
| `refinamiento-diciembre.md` | Entrega de toda la ronda: qué cambió en cada pantalla, qué está simulado, qué decisiones quedan abiertas y cómo recorrer la demostración |
| `iconos-login/` | Los 3 íconos de la pantalla de acceso, un SVG por archivo, más la versión con la medida y el color exactos en `uso/` |
| `fuentes/` | **Bebas Neue**, la tipografía de títulos, en `.woff2` y `.ttf`, con su licencia. Helvetica Neue LT Std no está: es paga y no puede redistribuirse |
| `capturas-hu-login/` | Las 10 capturas numeradas del documento de acceso, las 3 con el teclado de iOS encima, y la lámina de íconos |
| `iconos-catalogo/` | Los 19 íconos del catálogo, un SVG por archivo, más la versión con el sello negro en `sello/` |
| `capturas-hu-catalogo/` | Las 8 capturas numeradas del documento de catálogo, y la lámina de íconos |
| `capturas-refinamiento-2026-12-03/` | Las 34 capturas de toda la ronda, a 390 px |
| `scripts/` | Lo que rehace todo esto: los íconos, las capturas y el PDF |
| `prototipo/` | **El código del prototipo de esta ronda**, sin `node_modules/`, sin `dist/` y sin la vinculación de Vercel. Cómo levantarlo y qué mirar primero está en `prototipo/LEEME.md` |

## Los íconos

Cada documento trae los suyos, uno por archivo, a **24 × 24, trazo 2 y color
heredado**. El número del nombre es el mismo que cita el documento: un ícono
se pide por su número, no por su descripción.

- `iconos-catalogo/` · los 19 del catálogo. `sello/` trae la versión que de
  verdad se ve en la pantalla de categorías: el glifo amarillo dentro del
  cuadrado negro de 40, radio 10.
- `iconos-login/` · los 3 de la pantalla de acceso. `uso/` trae cada uno con
  la medida, el trazo y el color exactos con los que la pantalla lo dibuja.

Los dibujos son de [lucide](https://lucide.dev), licencia ISC, que viaja en
el `LICENCIA.txt` de cada carpeta.

## Las fuentes

En [`fuentes/`](fuentes), y también dentro del prototipo, en
`prototipo/public/fonts/`.

- **Bebas Neue**, la de títulos, **está**. Licencia SIL Open Font License 1.1,
  que permite distribuirla con el proyecto. Dos `.woff2` para la web y un
  `.ttf` para diseño.
- **Helvetica Neue LT Std**, la de interfaz y cuerpo, **no está y no puede
  estar todavía**. Es de Monotype, es paga y su licencia no permite
  redistribuir los archivos. Hasta que se compre, la app usa la copia que
  tenga instalada la máquina y, si no hay ninguna, Arial. Las medidas
  tipográficas de los documentos se tomaron con Helvetica Neue presente.

El prototipo ya tiene escritas las declaraciones `@font-face` de los cuatro
pesos de Helvetica que usa la app. Cuando la licencia esté, alcanza con dejar
los archivos en su carpeta y descomentar una línea por peso. El detalle está
en [`fuentes/README.md`](fuentes/README.md).

## Cómo se rehace

Los scripts esperan estar en la carpeta `docs/` del proyecto, con sus
`node_modules` instalados. Para correrlos de verdad: copiarlos a
`prototipo/docs/`, hacer `npm install` en `prototipo/` y levantar el servidor
de desarrollo. Acá están para que se vea cómo se generó cada cosa.

```
node docs/iconos-login.mjs           # los 3 íconos del acceso y su lámina
node docs/capturar-hu-login.mjs      # las 10 capturas del acceso, numeradas
node docs/iconos-catalogo.mjs        # los 19 íconos y la lámina numerada
node docs/capturar-hu-catalogo.mjs   # las 8 capturas, con sus números
node docs/capturar-refinamiento.mjs  # las 34 capturas de la ronda
sh docs/pdf.sh login-handoff                    # Markdown -> HTML -> PDF
sh docs/pdf.sh hu-catalogo-navegacion-handoff
```

Las tres capturas del acceso con el teclado de iOS dibujado encima
(`t1`, `t2`, `t3`) **no** salen de `capturar-hu-login.mjs`: son las `E5`,
`E6` y `E7` de `capturar-refinamiento.mjs`, que es el que tiene el mecanismo
para simular el alto del teclado y dibujarlo.

Las capturas se toman a 390 px y **los números se miden en el DOM**: si una
pantalla cambia, el globo se mueve solo. Ninguna medida del documento está
estimada a ojo.
