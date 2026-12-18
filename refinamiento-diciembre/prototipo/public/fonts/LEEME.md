# Tipografías de la app MiPRO

Las dos familias del sistema visual, con sus archivos y su situación de licencia.
La carga está en [`src/styles/fonts.css`](../../src/styles/fonts.css), que se
importa desde `src/styles/index.css`. Ningún componente declara rutas de fuente:
todos piden la familia por nombre.

---

## Bebas Neue (títulos)

**Está en el repositorio.** Licencia SIL Open Font License 1.1 (`bebas-neue/OFL.txt`),
que permite distribuirla junto con el proyecto y usarla en productos comerciales.

| Archivo | Para qué | Peso |
|---|---|---|
| `bebas-neue/BebasNeue-Regular.woff2` | la web, subconjunto latin | 8,6 KB |
| `bebas-neue/BebasNeue-Regular-latin-ext.woff2` | la web, subconjunto latin extendido | 5,7 KB |
| `bebas-neue/BebasNeue-Regular.ttf` | diseño, apps nativas, documentos | 61 KB |
| `bebas-neue/OFL.txt` | el texto de la licencia | 4,3 KB |

Un solo peso, 400. La familia no tiene cursiva ni otros grosores.

En la app va siempre en caja alta con `letter-spacing: 1px`.

Antes se pedía al CDN de Google Fonts con un `@import`. Ahora se sirve desde el
propio dominio: la app no depende de un tercero y el título ya no parpadea
mientras llega el archivo.

Origen: https://fonts.google.com/specimen/Bebas+Neue

---

## Helvetica Neue LT Std (interfaz y cuerpo)

**No está en el repositorio y no puede estarlo todavía.** Es de Monotype, es paga
y su licencia no permite redistribuir los archivos. Conseguirla es uno de los
pendientes abiertos del proyecto.

Mientras tanto, `fonts.css` usa la copia que tenga instalada la máquina
(`local('Helvetica Neue')`) y, si no hay ninguna, cae en Arial, que es lo que
pasa en Windows y en Android. Las medidas del handoff se tomaron con Helvetica
Neue presente.

### Cuando se compre la licencia

1. Dejar los cuatro cortes en `helvetica-neue-lt-std/`, en formato `.woff2`, con
   estos nombres exactos:

   | Archivo | Peso en CSS | Dónde se usa |
   |---|---|---|
   | `HelveticaNeueLTStd-Roman.woff2` | 400 | cuerpo de texto, valores de campo |
   | `HelveticaNeueLTStd-Medium.woff2` | 500 | etiquetas, botones, estados |
   | `HelveticaNeueLTStd-Bold.woff2` | 600 y 700 | énfasis y cifras destacadas |

2. En `src/styles/fonts.css`, descomentar la línea `src:` de cada bloque de
   `Helvetica Neue LT Std` y borrar la que quedó activa.

No hay que tocar ningún componente: las cuatro declaraciones ya están escritas
con los pesos que la app usa.

---

## Qué pasa si falta una fuente

Las dos pilas terminan en una fuente del sistema, así que la app nunca queda sin
texto:

- Títulos: `'Bebas Neue', Arial, sans-serif`
- Interfaz: `'Helvetica Neue LT Std', -apple-system, BlinkMacSystemFont, Arial, sans-serif`
