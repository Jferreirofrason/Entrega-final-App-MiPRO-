# Fuentes · App MiPRO

Las dos familias del sistema visual. Una viaja acá; la otra no puede hasta
que se compre su licencia.

## Bebas Neue · títulos

Está en esta carpeta. Licencia **SIL Open Font License 1.1** (`bebas-neue/OFL.txt`),
que permite distribuirla con el proyecto y usarla en un producto comercial.

| Archivo | Para qué | Tamaño |
|---|---|---|
| `bebas-neue/BebasNeue-Regular.woff2` | la web, subconjunto latin, que cubre el castellano entero | 8,6 KB |
| `bebas-neue/BebasNeue-Regular-latin-ext.woff2` | la web, subconjunto latin extendido | 5,7 KB |
| `bebas-neue/BebasNeue-Regular.ttf` | diseño, apps nativas, documentos | 61 KB |
| `bebas-neue/OFL.txt` | el texto de la licencia | 4,3 KB |

**Un solo peso, 400.** La familia no tiene cursiva ni otros grosores. En la
app va siempre en caja alta con `letter-spacing: 1px`.

Origen: [Bebas Neue en Google Fonts](https://fonts.google.com/specimen/Bebas+Neue).
Los dos `.woff2` son los subconjuntos que sirve Google; el `.ttf` es el
archivo completo del proyecto original.

## Helvetica Neue LT Std · interfaz y cuerpo

**No está acá y no puede estar todavía.** Es de Monotype, es paga y su
licencia no permite redistribuir los archivos. Conseguirla es uno de los
pendientes abiertos del proyecto.

Mientras tanto el prototipo usa la copia que tenga instalada la máquina y,
si no hay ninguna, Arial. En Windows y en Android se ve Arial. **Las medidas
tipográficas de los documentos se tomaron con Helvetica Neue presente.**

### Los cuatro pesos que usa la app

| Peso en CSS | Corte | Dónde se usa |
|---|---|---|
| 400 | Roman | cuerpo de texto, valores de campo |
| 500 | Medium | etiquetas, botones, estados |
| 600 | Bold | énfasis |
| 700 | Bold | cifras destacadas |

### Cuando la licencia esté

1. Dejar los tres `.woff2` en `helvetica-neue-lt-std/`, con estos nombres:
   `HelveticaNeueLTStd-Roman.woff2`, `HelveticaNeueLTStd-Medium.woff2` y
   `HelveticaNeueLTStd-Bold.woff2`.
2. En `prototipo/src/styles/fonts.css`, descomentar la línea `src:` de cada
   bloque de `Helvetica Neue LT Std` y borrar la que quedó activa.

No hay que tocar ningún componente: las cuatro declaraciones `@font-face` ya
están escritas con los pesos de arriba.

## Cómo las carga el prototipo

Todo está en `prototipo/src/styles/fonts.css`, que se importa desde
`src/styles/index.css`. Los archivos viven en `prototipo/public/fonts/` y se
sirven desde la raíz del sitio.

**Ningún componente declara rutas de fuente**: todos piden la familia por su
nombre, así que cambiar el origen de un archivo no toca la interfaz.

Las dos pilas terminan en una fuente del sistema, así que la app nunca queda
sin texto:

- Títulos: `'Bebas Neue', Arial, sans-serif`
- Interfaz: `'Helvetica Neue LT Std', -apple-system, BlinkMacSystemFont, Arial, sans-serif`
