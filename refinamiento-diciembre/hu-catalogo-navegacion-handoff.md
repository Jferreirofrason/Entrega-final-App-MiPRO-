# MiPRO · Detalles de diseño

## Navegación del catálogo de servicios · HU por numerar

04-12-2026

Implementación para el app: los tres niveles del catálogo, la flecha de
retroceso y el sistema visual de las listas.

**App publicada:** <https://app-mipro-refinamiento-diciembre.vercel.app/#/catalogo>

**Repositorio:** <https://github.com/Jferreirofrason/Entrega-final-App-MiPRO-/tree/main/refinamiento-diciembre>

Este documento, las capturas y los íconos están ahí, en
`refinamiento-diciembre/`. ⚠️ **No es la carpeta `app/`**: esa tiene el
prototipo original, que en esta ronda no se tocó y sirve otra versión.

**Cómo leerlo.** Cada número al margen de una captura es una fila de la tabla
que viene abajo. Las medidas están tomadas del código y del DOM a 390 px, no
son propuestas. Cuando este documento y el código no coincidan, manda el
código.

| Parte | Qué hay |
|---|---|
| 01 · Sistema visual | Tipografía, color, espaciado, íconos y los componentes que usan los tres niveles |
| 02 · Navegación | Las rutas de cada nivel y a dónde lleva la flecha |
| 03 · Pantallas | Una captura numerada por nivel, con su tabla, más los dos componentes de fila en detalle |
| 04 · Contenido | De dónde sale cada número y cada texto, y qué falta cerrar con negocio |

⚠️ **Esta HU todavía no tiene número.** Las dos anteriores son HU-1594
(teclado en el acceso) y HU-1595. En cuanto esté el número va en el título y
en el nombre del archivo.

---

# 01 · Sistema visual

## 1.1 Tipografía

Dos fuentes. **Bebas Neue** en mayúsculas para el título de pantalla y para
el nombre de la categoría. **Helvetica Neue LT Std** para todo lo demás, con
Arial de respaldo. Tamaños en px, sin escalado propio: siguen el ajuste del
sistema.

Los nombres de la primera columna son **de este documento**, para poder
citarlos en las tablas. Hoy no existen como estilos con nombre: el tamaño se
escribe en cada lugar.

| Nombre | Muestra | Fuente | Tamaño |
|---|---|---|---|
| `titulo/pantalla` | SERVICIOS | Bebas Neue 400, mayúsculas, interletra 1 | 20 |
| `titulo/contador` | 9 categorías | Helvetica 400 | 12 |
| `rotulo/seccion` | Explora por categoría | Helvetica 400 | 13 |
| `fila/categoria` | INSTALACIÓN | Bebas Neue 400, mayúsculas, interletra 1 | 17 / 21 |
| `fila/tipo` | Instalación de línea blanca | Helvetica 500 | 15 / 20 |
| `fila/cantidad` | 165 servicios | Helvetica 400 | 12 / 17 |
| `tarjeta/nombre` | Aire acondicionado de 18,000 - 24,000 BTU | Helvetica 500 | 14 / 19 |
| `tarjeta/descripcion` | Servicio de aire acondicionado, dentro de… | Helvetica 400 | 12 / 17 |
| `tarjeta/precio` | Desde | Helvetica 400 | 12 |
| `tarjeta/monto` | $140 | Helvetica 700 | 14 |
| `tarjeta/badge` | Requiere inspección | Helvetica 500 | 14 / 18 |
| `campo/busqueda` | ¿Qué servicio necesitas? | Helvetica 400 | 14 |
| `vacio/titulo` | No encontramos «lavadra» | Helvetica 500 | 15 |
| `vacio/ayuda` | Prueba con otras palabras | Helvetica 400 | 13 / 19 |
| `boton` | Ver listado completo | Helvetica 500 | 14 |

**Bebas Neue nunca lleva el texto en mayúsculas en el dato.** El nombre de la
categoría se guarda como «Instalación» y la fuente lo dibuja en caja alta. Es
importante para quien busque por texto: en el DOM dice `Instalación`.

## 1.2 Color

### Diccionario de colores

| Token | Valor |
|---|---|
| `--primary-yellow` | `#FFEE00` |
| `--primary-black` | `#000000` |
| `--primary-white` | `#FFFFFF` |
| `--card` | `#FFFFFF` |
| `--gray-80` | `#414141` |
| `--gray-60` | `#717171` |
| `--gray-40` | `#929292` |
| `--gray-20` | `#D0D0D0` |
| `--gray-8` | `#ECECEC` |
| `--gray-3` | `#F6F6F5` |

### Para qué se usa cada uno

| Color | Dónde |
|---|---|
| `--primary-black` | Texto principal, fondo del sello de categoría, fondo del cuadro de «sin resultados» |
| `--primary-yellow` | El glifo del sello, sobre negro. Fondo del botón de «sin resultados». Borde del buscador con texto escrito |
| `--gray-60` | Contadores, descripciones, rótulo de sección, lupa |
| `--gray-40` | La flecha `>` de avanzar de nivel |
| `--gray-20` | Borde del botón Volver. Fondo del círculo que borra la búsqueda |
| `--gray-8` | Borde del contenedor de lista, separador entre filas, fondo de la miniatura sin foto |
| `--gray-3` | Fondo del buscador. Fondo de una fila mientras se toca |

**El amarillo no se usa como color de texto.** Sobre blanco no da contraste.
En esta pantalla aparece solo como fondo (el sello, el botón) o como borde.

⚠️ **El badge de inspección es el único amarillo translúcido de la pantalla:**
`rgba(255, 238, 0, 0.18)` con borde `rgba(0, 0, 0, 0.08)`. No está
tokenizado, se escribe a mano en la fila. Es el mismo caso que los otros dos
avisos amarillos de la app y entra en el pendiente de tokenizar.

## 1.3 Espaciado y medidas

### Márgenes de pantalla

| Zona | Medida |
|---|---|
| Margen lateral, en todo | 24 |
| Encabezado, arriba | 20 |
| Encabezado, abajo | 12 |
| Contenido, arriba | 24 |
| Contenido, abajo | 32 más el alto de la barra inferior |

### Rellenos

Altos medidos en el DOM a 390 px, con el zoom del navegador en 1.

| Elemento | Relleno | Alto |
|---|---|---|
| Encabezado completo | 20 / 24 / 12 | **130** en los niveles 1 y 3, que llevan buscador · **76** en el nivel 2, que no |
| Botón Volver | — | 44 × 44 |
| Buscador | 8 / 14 | 44 |
| Fila de categoría | 12 / 16 | **65** (mínimo declarado 64) |
| Fila de tipo | 12 / 16 | **62** con el nombre en una línea · **82** con dos (mínimo declarado 56) |
| Tarjeta de servicio | 12 / 16 | **161** con badge · **121** sin badge |
| Badge de inspección | 6 / 10 | 32 |

### Radios

| Radio | Dónde |
|---|---|
| 14 | El contenedor de la lista |
| 12 | El cuadro de «sin resultados» y su botón |
| 10 | El botón Volver, el buscador, el sello de categoría, la miniatura |
| 8 | El badge. La esquina superior izquierda del sello de la miniatura |

### Bordes y líneas

| Línea | Dónde |
|---|---|
| 1 `--gray-20` | Borde del botón Volver |
| 1 `--gray-8` | Borde del contenedor de lista y del buscador |
| 1 `--gray-8` | Separador entre filas. **Solo entre dos filas**: la primera lleva un borde transparente del mismo grosor, para que no salte un píxel |
| 1 `--primary-yellow` | Borde del buscador cuando hay texto escrito |

### Sombras

| Sombra | Dónde |
|---|---|
| `0 2px 10px rgba(0,0,0,0.05)` | El encabezado, que queda fijo arriba al desplazar |
| `0 1px 2px rgba(0,0,0,0.04)` | El contenedor de la lista |

### Lo que no se usa

- **Ni una sola flecha dibujada con texto.** La `>` de las filas es el ícono
  04, no el carácter.
- **Ningún margen manual para separar bloques.** Todo con `gap`.
- **Ningún alto fijo en las filas de categoría y de tipo**: llevan alto
  mínimo, así un nombre de dos líneas crece sin romper nada. La tarjeta de
  servicio es la excepción y se explica en 1.6.

## 1.4 Estados de los controles

| Control | Reposo | Al tocar | Foco |
|---|---|---|---|
| Botón Volver | Borde `--gray-20` sobre blanco | Opacidad 80 % | El del sistema |
| Fila de categoría, de tipo y tarjeta | Transparente | Fondo `--gray-3` | El del sistema |
| Buscador | Borde `--gray-8` | — | Borde `--primary-yellow` cuando hay texto |
| Botón de «sin resultados» | Amarillo | Escala 99 % | El del sistema |

**Ninguna de las tres listas tiene estado deshabilitado,** y ninguna tiene
estado vacío propio: hoy las nueve categorías y todos los tipos traen al
menos un artículo. ⚠️ **La pantalla no filtra una categoría vacía**: si el
PIM deja una en cero, se va a ver con «0 servicios». Está en los pendientes
de la parte 04.

## 1.5 Íconos

Los 19 íconos de esta entrega son **assets propios**: un archivo SVG por
ícono, más la versión con el sello negro en `sello/`:

<https://github.com/Jferreirofrason/Entrega-final-App-MiPRO-/tree/main/refinamiento-diciembre/iconos-catalogo>

Cada archivo suelto va a **24 × 24, trazo 2 y color heredado**. El tamaño y
el color de cada uso están más abajo, en la tabla de usos: el mismo archivo
sirve para el negro del encabezado y para el amarillo del sello.

![Íconos de la entrega, numerados](capturas-hu-catalogo/iconos.svg){: .lamina }

### Navegación

| # | Ícono | Nombre | Archivo |
|---|---|---|---|
| 01 | <img class="ico" src="iconos-catalogo/01-arrow-left.svg" alt="ArrowLeft"> | `ArrowLeft` | `01-arrow-left.svg` |
| 02 | <img class="ico" src="iconos-catalogo/02-chevron-right.svg" alt="ChevronRight"> | `ChevronRight` | `02-chevron-right.svg` |
| 03 | <img class="ico" src="iconos-catalogo/03-search.svg" alt="Search"> | `Search` | `03-search.svg` |
| 04 | <img class="ico" src="iconos-catalogo/04-search-x.svg" alt="SearchX"> | `SearchX` | `04-search-x.svg` |
| 05 | <img class="ico" src="iconos-catalogo/05-x.svg" alt="X"> | `X` | `05-x.svg` |

### Los nueve de categoría

Uno por categoría, en el orden en que la pantalla las lista. **La categoría
no elige su ícono en la pantalla**: sale de un mapa único
(`ICONO_CATEGORIA`), y por eso la misma categoría se ve igual acá, en el
historial y en cualquier listado que la nombre.

| # | Ícono | Sello | Nombre | Categoría |
|---|---|---|---|---|
| 06 | <img class="ico" src="iconos-catalogo/06-wrench.svg" alt="Wrench"> | <img class="chip" src="iconos-catalogo/sello/06-wrench.svg" alt=""> | `Wrench` | Instalación |
| 07 | <img class="ico" src="iconos-catalogo/07-settings.svg" alt="Settings"> | <img class="chip" src="iconos-catalogo/sello/07-settings.svg" alt=""> | `Settings` | Mantenimiento |
| 08 | <img class="ico" src="iconos-catalogo/08-hammer.svg" alt="Hammer"> | <img class="chip" src="iconos-catalogo/sello/08-hammer.svg" alt=""> | `Hammer` | Reparación |
| 09 | <img class="ico" src="iconos-catalogo/09-bug.svg" alt="Bug"> | <img class="chip" src="iconos-catalogo/sello/09-bug.svg" alt=""> | `Bug` | Fumigación |
| 10 | <img class="ico" src="iconos-catalogo/10-sparkles.svg" alt="Sparkles"> | <img class="chip" src="iconos-catalogo/sello/10-sparkles.svg" alt=""> | `Sparkles` | Limpieza |
| 11 | <img class="ico" src="iconos-catalogo/11-paintbrush.svg" alt="Paintbrush"> | <img class="chip" src="iconos-catalogo/sello/11-paintbrush.svg" alt=""> | `Paintbrush` | Pintura |
| 12 | <img class="ico" src="iconos-catalogo/12-armchair.svg" alt="Armchair"> | <img class="chip" src="iconos-catalogo/sello/12-armchair.svg" alt=""> | `Armchair` | Mobiliario |
| 13 | <img class="ico" src="iconos-catalogo/13-leaf.svg" alt="Leaf"> | <img class="chip" src="iconos-catalogo/sello/13-leaf.svg" alt=""> | `Leaf` | Jardinería |
| 14 | <img class="ico" src="iconos-catalogo/14-truck.svg" alt="Truck"> | <img class="chip" src="iconos-catalogo/sello/14-truck.svg" alt=""> | `Truck` | Mudanza |

### Los cinco de tipo de servicio

Aparecen **solo en el sello de 22 de la miniatura**, en el nivel 3, y solo
en los SKU que están vinculados a un servicio enriquecido. Los demás SKU
llevan ahí el ícono de su categoría, de la tabla de arriba.

| # | Ícono | Sello | Nombre | Tipo |
|---|---|---|---|---|
| 15 | <img class="ico" src="iconos-catalogo/15-wind.svg" alt="Wind"> | <img class="chip" src="iconos-catalogo/sello/15-wind.svg" alt=""> | `Wind` | Aire acondicionado |
| 16 | <img class="ico" src="iconos-catalogo/16-fan.svg" alt="Fan"> | <img class="chip" src="iconos-catalogo/sello/16-fan.svg" alt=""> | `Fan` | Ventilación |
| 17 | <img class="ico" src="iconos-catalogo/17-zap.svg" alt="Zap"> | <img class="chip" src="iconos-catalogo/sello/17-zap.svg" alt=""> | `Zap` | Electricidad |
| 18 | <img class="ico" src="iconos-catalogo/18-droplets.svg" alt="Droplets"> | <img class="chip" src="iconos-catalogo/sello/18-droplets.svg" alt=""> | `Droplets` | Plomería |
| 19 | <img class="ico" src="iconos-catalogo/19-flame.svg" alt="Flame"> | <img class="chip" src="iconos-catalogo/sello/19-flame.svg" alt=""> | `Flame` | Gas |

**El número manda.** Es el mismo en la lámina, en el nombre del archivo y en
la columna «Icono» de las tablas de la Parte 03. Un ícono se pide por su
número, no por su descripción.

**Los archivos son la fuente.** Los dibujos se leen de `lucide-react`, del
mismo paquete y la misma versión que compila la app
(`node docs/iconos-catalogo.mjs`). Si la librería cambia de versión, la
lámina y los archivos cambian con ella.

### Tamaño y trazo

| Trazo | Dónde | Por qué |
|---|---|---|
| 2.2 | El glifo de 12 del sello de la miniatura | A ese cuerpo, con trazo 2 se desarma sobre el negro |
| 2 | Todo lo demás | Es el trazo base |

| Ícono | # | Dónde se ve | Tamaño | Trazo | Color |
|---|---|---|---|---|---|
| <img class="ico" src="iconos-catalogo/01-arrow-left.svg" alt="ArrowLeft"> | 01 `ArrowLeft` | Volver, en el encabezado de los tres niveles | 20 | 2 | `--primary-black` |
| <img class="ico" src="iconos-catalogo/02-chevron-right.svg" alt="ChevronRight"> | 02 `ChevronRight` | Avanzar, al final de cada fila de los tres niveles | 18 | 2 | `--gray-40` |
| <img class="ico" src="iconos-catalogo/03-search.svg" alt="Search"> | 03 `Search` | Dentro del buscador, niveles 1 y 3 | 18 | 2 | `--gray-60` |
| <img class="ico" src="iconos-catalogo/05-x.svg" alt="X"> | 05 `X` | Borrar la búsqueda, dentro del círculo de 20 | 12 | 2.5 | `--gray-80` |
| <img class="ico" src="iconos-catalogo/04-search-x.svg" alt="SearchX"> | 04 `SearchX` | Cuadro de «sin resultados», dentro del cuadrado negro de 48 | 24 | 2 | `--primary-yellow` |
| <img class="chip" src="iconos-catalogo/sello/06-wrench.svg" alt=""> | 06 a 14 | Sello de la fila de categoría, nivel 1 | 19 en un cuadrado de 40 | 2 | `--primary-yellow` sobre `--primary-black` |
| <img class="chip" src="iconos-catalogo/sello/15-wind.svg" alt=""> | 06 a 19 | Sello de la miniatura, nivel 3, **cuando el SKU tiene foto** | 12 en un cuadrado de 22 | 2.2 | `--primary-yellow` sobre `--primary-black` |
| <img class="ico" src="iconos-catalogo/15-wind.svg" alt="Wind"> | 06 a 19 | El mismo lugar, **cuando el SKU no tiene foto**: el ícono reemplaza a la miniatura | 24 | 2 | `--gray-60` sobre `--gray-8` |

**El nivel 2 no tiene ningún ícono propio**, solo la flecha de avanzar. Es
deliberado: un tipo de servicio no tiene un símbolo que lo distinga de los
otros siete de su categoría, y poner el de la categoría en las ocho filas
repite el mismo dibujo ocho veces sin informar nada.

## 1.6 Componentes

Controles que usan dos o más niveles.

### Encabezado

Igual en los tres niveles: **el mismo componente, con otro texto**. Es lo que
hace que la flecha esté siempre en el mismo lugar.

| Parte | Medida |
|---|---|
| Alto | 130 con buscador (niveles 1 y 3) · 76 sin él (nivel 2) |
| Posición | Fijo arriba al desplazar, con sombra `0 2px 10px rgba(0,0,0,0.05)` |
| Botón Volver | 44 × 44, radio 10, borde 1 `--gray-20`, ícono 01 de 20 |
| Separación botón ↔ título | 12 |
| Título | `titulo/pantalla`, se corta con `…` si no entra |
| Contador | `titulo/contador`, **nunca se corta**: el que cede es el título |
| Alineación | Las dos líneas de texto comparten la línea base, con 8 entre ellas |

### Contenedor de lista

Las tres listas van dentro de la misma caja: borde 1 `--gray-8`, radio 14,
fondo `--card`, sombra `0 1px 2px rgba(0,0,0,0.04)` y recorte en los bordes,
para que la primera y la última fila respeten la curva.

### Buscador

| Parte | Medida |
|---|---|
| Alto | 44, radio 10, fondo `--gray-3` |
| Borde | 1 `--gray-8` vacío · 1 `--primary-yellow` con texto |
| Relleno | 8 / 14, con 8 entre ícono, campo y botón |
| Ícono | 03 de 18, `--gray-60` |
| Botón de borrar | Círculo de 20 `--gray-20` con el ícono 05 de 12. **Solo con texto escrito** |
| Teclado | `enterKeyHint="search"`, tipo `search` |

**El buscador del nivel 1 y el del nivel 3 no hacen lo mismo.** El del nivel
1 busca en todo el catálogo y devuelve servicios agrupados por categoría. El
del nivel 3 filtra dentro de los servicios de ese tipo. Los dos devuelven
servicios: nunca categorías ni tipos.

### Fila de categoría, fila de tipo y tarjeta de servicio

Las tres son un botón de ancho completo, con `padding: 12 / 16`, el
separador de 1 `--gray-8` arriba (salvo la primera) y la flecha 02 al final.
Lo que cambia es el contenido, y está en la parte 03.

⚠️ **La tarjeta de servicio tiene tres altos reservados por dentro**: 38 para
el nombre, 34 para la descripción y 20 para el precio. Es a propósito, para
que todas las tarjetas del listado midan lo mismo con textos cortos y
largos. Las filas de categoría y de tipo **no** lo hacen: ahí el alto crece
con el contenido.

---

# 02 · Navegación

Los tres niveles son **la misma ruta**. Lo que cambia es la query: sin
parámetros se ven las categorías, con `cat` los tipos de esa categoría, y
con `cat` y `sub` los servicios de ese tipo.

| Nivel | Ruta | Qué se ve | En esta entrega |
|---|---|---|---|
| 1 | `/catalogo` | Las 9 categorías | 3.1 |
| 2 | `/catalogo?cat=Instalación` | Los tipos de esa categoría | 3.2 |
| 3 | `/catalogo?cat=Instalación&sub=instalacion-de-linea-blanca` | Los servicios de ese tipo | 3.3 |
| — | `/catalogo?q=aire` | Resultado de la búsqueda global, agrupado por categoría | Estado del nivel 1 |
| — | `/catalogo/{id}` | Ficha del servicio | Destino de la tarjeta, sin cambios en esta HU |

Todas las rutas van con `#`: el router es `createHashRouter`. El valor de
`cat` es el **nombre** de la categoría, con tilde y codificado
(`Instalaci%C3%B3n`); el de `sub` es el **id** del tipo
(`instalacion-de-linea-blanca`), que no lleva tilde ni mayúsculas.

**Lo que se escribe en el buscador también va a la URL**, en `q`, y vuelve
escrito al abrir ese link.

**Los tres niveles se comparten por link.** Pegar la URL del nivel 3 abre el
listado de ese tipo, no el catálogo desde cero. Es lo que no pasaba antes,
cuando la categoría era estado interno de la pantalla.

⚠️ **Un `cat` o un `sub` que no resuelven se ignoran** y queda el nivel que
de verdad se está mostrando. Con `?cat=fumigacion` (sin tilde) el encabezado
decía FUMIGACION y abajo se veían las nueve categorías: el título mentía
sobre lo que había en pantalla.

## La flecha de retroceso

Está en los tres niveles, en el mismo lugar del encabezado, y **lleva al
nivel inmediatamente anterior**, no a la pantalla de la que se venía.

| Desde | La flecha lleva a | Comprobado |
|---|---|---|
| Nivel 3 | `/catalogo?cat=Instalación` | ✅ |
| Nivel 2 | `/catalogo` | ✅ |
| Nivel 1 | `/` (Inicio) | ✅ |

Es **destino, no historial**: entrar al nivel 3 por un link compartido y
tocar la flecha lleva al nivel 2 de ese tipo igual, aunque nunca se haya
pasado por ahí. El gesto de volver del teléfono sí recorre el historial, y
como cada nivel es una navegación propia, en el camino normal los dos hacen
lo mismo.

**La barra inferior queda visible en los tres niveles**, con sus 64 px más
el área segura, y el tab de Servicios marcado. Comprobado en los tres.

**No se toca nada más.** Inicio, Garantía, Productos, Perfil y la ficha del
servicio quedan como están.

---

# 03 · Pantallas

Cada número al margen de la captura es una fila de la tabla.

## 3.1 Nivel 1 · Categorías

Raíz del catálogo. Se llega desde el tab Servicios de la barra inferior y
desde el Home.

![Las nueve categorías](capturas-hu-catalogo/p1-categorias.png){: .numerada }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Volver | Encabezado · botón 44 × 44 | 01 | — | `--primary-black` |
| 2 | Título «SERVICIOS» | Encabezado | — | `titulo/pantalla` | `--primary-black` |
| 3 | «9 categorías» | Encabezado | — | `titulo/contador` | `--gray-60` |
| 4 | «¿Qué servicio necesitas?» | Buscador · global | 03 | `campo/busqueda` | fondo `--gray-3` · borde `--gray-8` |
| 5 | «Explora por categoría» | Rótulo de sección | — | `rotulo/seccion` | `--gray-60` |
| 6 | Una categoría | Fila de categoría | 06 a 14 + 02 | ver 3.1.1 | ver 3.1.1 |

La captura muestra los primeros 844 px, que entran las nueve filas.

### 3.1.1 La fila de categoría, en detalle

![Una fila de categoría](capturas-hu-catalogo/p2-fila-categoria.png){: .detalle }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Sello | Cuadrado 40 × 40 · radio 10 | 06 a 14, de 19 | — | glifo `--primary-yellow` sobre `--primary-black` |
| 2 | «INSTALACIÓN» | Fila de categoría | — | `fila/categoria` | `--primary-black` |
| 3 | «165 servicios» | Fila de categoría | — | `fila/cantidad` | `--gray-60` |
| 4 | Avanzar | Fila de categoría | 02 | — | `--gray-40` |

El nombre se corta con `…` si no entra en una línea. Hoy ninguno de los
nueve llega a cortarse.

**Rótulo para el lector de pantalla:** `Instalación, 165 servicios. Ver los
tipos de servicio de esta categoría.` El sello y la flecha son
`aria-hidden`: lo que se anuncia es el botón entero.

## 3.2 Nivel 2 · Tipos de servicio

![Los tipos de Instalación](capturas-hu-catalogo/p3-tipos.png){: .numerada }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Volver | Encabezado · botón 44 × 44 | 01 | — | `--primary-black` |
| 2 | Título «INSTALACIÓN» | Encabezado | — | `titulo/pantalla` | `--primary-black` |
| 3 | «8 tipos» | Encabezado | — | `titulo/contador` | `--gray-60` |
| 4 | «Elige el tipo de servicio» | Rótulo de sección | — | `rotulo/seccion` | `--gray-60` |
| 5 | Un tipo | Fila de tipo | 02 | ver 3.2.1 | ver 3.2.1 |

**Este nivel no lleva buscador.** El de arriba busca servicios, no tipos, y
ponerlo acá haría que escribir en él saque al usuario de la categoría en la
que acaba de entrar.

### 3.2.1 La fila de tipo, en detalle

![Una fila de tipo de servicio](capturas-hu-catalogo/p4-fila-tipo.png){: .detalle }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | «Instalación de línea blanca» | Fila de tipo | — | `fila/tipo` | `--primary-black` |
| 2 | «45 servicios» | Fila de tipo | — | `fila/cantidad` | `--gray-60` |
| 3 | Avanzar | Fila de tipo | 02 | — | `--gray-40` |

El nombre va a **dos líneas como máximo**, y ahí la fila crece de 62 a 82.
No se corta en una sola línea: los nombres del PIM son descriptivos y
cortarlos deja «Instalación de sistema de…» sin lo que distingue a uno de
otro.

**Rótulo para el lector de pantalla:** `Instalación de línea blanca, 45
servicios. Ver los servicios de este grupo.`

## 3.3 Nivel 3 · Servicios del tipo

![El listado de un tipo](capturas-hu-catalogo/p5-listado.png){: .numerada }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Volver | Encabezado · botón 44 × 44 | 01 | — | `--primary-black` |
| 2 | Título del tipo | Encabezado | — | `titulo/pantalla` | `--primary-black` |
| 3 | «45 servicios» | Encabezado | — | `titulo/contador` | `--gray-60` |
| 4 | «Busca por nombre» | Buscador · dentro de la lista | 03 | `campo/busqueda` | fondo `--gray-3` · borde `--gray-8` |
| 5 | Un servicio | Tarjeta de servicio | 06 a 19 + 02 | ver 3.3.1 | ver 3.3.1 |

### 3.3.1 La tarjeta de servicio, en detalle

![Una tarjeta de servicio](capturas-hu-catalogo/p6-tarjeta-servicio.png){: .detalle }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Miniatura | 64 × 64 · radio 10 | — | — | fondo `--gray-8` |
| 2 | Sello del tipo | 22 × 22 en la esquina · radio 8 arriba a la izquierda | 06 a 19, de 12 | — | glifo `--primary-yellow` sobre `--primary-black` |
| 3 | Nombre del servicio | Tarjeta · 2 líneas, alto reservado 38 | — | `tarjeta/nombre` | `--primary-black` |
| 4 | Descripción | Tarjeta · 2 líneas, alto reservado 34 | — | `tarjeta/descripcion` | `--gray-60` |
| 5 | «Desde $140» | Tarjeta · alto reservado 20 | — | `tarjeta/precio` + `tarjeta/monto` | «Desde» `--gray-60` · monto `--primary-black` |
| 6 | Avanzar | Tarjeta | 02 | — | `--gray-40` |
| 7 | «Requiere inspección» | Badge · ancho completo | — | `tarjeta/badge` | fondo `rgba(255,238,0,0.18)` · borde `rgba(0,0,0,0.08)` · texto `--primary-black` |

**El badge no está en todas.** Aparece cuando el servicio necesita
inspección, y entonces la tarjeta pasa de 121 a 161 de alto. En los 45 de
Instalación de línea blanca lo llevan 40.

**El precio siempre se escribe «Desde $N»**, salvo que el negocio haya
confirmado que es cerrado. La palabra «Desde» va en gris y chica, el monto
en negro y en negrita: lo que se lee primero es el número.

### 3.3.2 El título que no entra

![El encabezado con el nombre más largo](capturas-hu-catalogo/p7-titulo-largo.png){: .detalle }

| # | Elemento | Qué pasa |
|---|---|---|
| 1 | Título | «Instalación de sistema de construcción liviano» mide 359 y el hueco es 217: se corta con `…` |
| 2 | «7 servicios» | **No se corta nunca.** Tiene prioridad sobre el título |

Es el nombre más largo del catálogo de hoy, así que es el peor caso real.

### 3.3.3 La búsqueda dentro del tipo

![Buscando dentro del listado](capturas-hu-catalogo/p8-busqueda-en-la-lista.png){: .numerada }

| # | Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|---|
| 1 | Campo con texto | Buscador | 03 | `campo/busqueda` | borde `--primary-yellow` |
| 2 | Borrar la búsqueda | Círculo 20 | 05 | — | `--gray-80` sobre `--gray-20` |
| 3 | Contador | Encabezado | — | `titulo/contador` | `--gray-60` |

**El contador sigue a la búsqueda**: con «aire» escrito dice «9 servicios»,
no «45». Es la única forma de saber cuánto filtró sin contar las tarjetas.

**Qué compara.** El nombre, la categoría, el tipo, el SKU y las palabras
clave del servicio. **La descripción no entra**, aunque se vea en la
tarjeta. Ignora mayúsculas y tildes, descarta las palabras de menos de tres
letras y una lista corta de palabras vacías («el», «la», «tengo»,
«necesito»…), y alcanza con que **una** de las palabras coincida.

Si lo escrito son solo palabras vacías, no hay coincidencias y aparece el
cuadro de la 3.4. Los resultados salen **ordenados alfabéticamente**, igual
que la lista sin filtrar.

## 3.4 Sin resultados

Mismo cuadro en la búsqueda global del nivel 1 y en la del nivel 3.

| Elemento | Componente | Icono | Fuente | Color |
|---|---|---|---|---|
| Cuadrado | 48 × 48 · radio 12 | 04, de 24 | — | glifo `--primary-yellow` sobre `--primary-black` |
| «No encontramos …» | Cuadro de vacío | — | `vacio/titulo` | `--primary-black` |
| Ayuda | Cuadro de vacío | — | `vacio/ayuda` | `--gray-60` |
| «Ver listado completo» | Botón 44 de alto · radio 12 | — | `boton` | `--primary-yellow` |

El botón **borra el término**, no navega: deja a la vista la lista completa
del nivel en el que se estaba.

---

# 04 · Contenido

## 4.1 De dónde sale cada número

Los tres contadores se calculan, no se cargan a mano. Todos cuentan
**artículos (SKU)**, nunca categorías ni tipos, salvo el del nivel 1 y el del
nivel 2, que cuentan lo que se ve en esa pantalla.

| Contador | Qué cuenta | Hoy |
|---|---|---|
| «9 categorías» | Las categorías del departamento MiPRO | 9 |
| «165 servicios», en la fila de categoría | Todos los artículos de la categoría, sumando sus tipos | ver tabla |
| «8 tipos» | Los tipos **visibles** de esa categoría | ver 4.2 |
| «45 servicios», en la fila de tipo | Los artículos de ese tipo | — |
| «45 servicios», en el encabezado del nivel 3 | Los que se están mostrando: baja al buscar | — |

### El catálogo de hoy

| Categoría | Tipos | Servicios |
|---|---|---|
| Instalación | 8 | 165 |
| Mantenimiento | 3 | 4 |
| Reparación | 2 | 2 |
| Fumigación | 5 | 10 |
| Limpieza | 6 | 24 |
| Pintura | 1 | 2 |
| Mobiliario | 10 → 9 | 119 |
| Jardinería | 1 | 1 |
| Mudanza | 1 | 1 |

**Singular y plural salen de la cantidad**: «1 categoría» y «9 categorías»,
«1 tipo» y «8 tipos», «1 servicio» y «45 servicios». Jardinería y Mudanza
tienen uno solo, así que el caso se ve en la primera pantalla.

## 4.2 El tope de nueve tipos

Una categoría muestra **hasta 9 tipos**. Con más, quedan los **8 primeros** y
todos los demás se juntan en un tipo residual al final, que suma sus
artículos en el orden original.

| Categoría | Nombre del residual |
|---|---|
| Instalación | «Otros tipos de instalación» |
| Mobiliario | «Otros tipos de armado» |
| Cualquier otra | «Otros servicios» |

⚠️ **Hoy el tope se activa en una sola categoría, Mobiliario**, que trae 10
tipos del PIM y muestra 9. En Instalación, «Otros servicios de instalación»
no es el residual: es un tipo que viene con ese nombre desde el documento
del negocio.

**Para Producto:** el tope es una decisión de diseño, no un límite técnico.
Está para que el nivel 2 entre en una pantalla sin desplazar. Si el PIM
crece, hay que decidir si se sube el tope o si el residual se queda.

## 4.3 Vocabulario

| En la interfaz | Qué es |
|---|---|
| **Categoría** | El primer nivel. Nueve. «Instalación», «Fumigación» |
| **Tipo de servicio** | El segundo. En el PIM se llama subcategoría, pero al cliente nunca se le dice así |
| **Servicio** | El tercero, y lo que se contrata. En el PIM es un artículo o SKU |

El rótulo del nivel 2 dice «Elige el tipo de servicio» y el aria-label de la
fila de categoría, «Ver los tipos de servicio de esta categoría»: las dos
palabras del usuario, en el mismo orden.

## 4.4 Accesibilidad

- **Toda zona tocable llega a 44.** El botón Volver mide 44 × 44 exactos; las
  filas pasan los 60.
- **Cada fila se anuncia entera**, con su nombre, su cantidad y lo que va a
  pasar al tocarla. El sello, la miniatura y la flecha son `aria-hidden`.
- **El color nunca comunica solo.** El badge de inspección dice «Requiere
  inspección» con todas las letras; el amarillo es el fondo, no el mensaje.
- **El buscador tiene rótulo propio** («Buscar en el catálogo de servicios» y
  «Buscar dentro de estos servicios»), distinto del texto de ayuda.

## 4.5 Lo que hay que cerrar antes de construirlo

1. **El ícono de cada categoría es una propuesta de diseño.** Los nueve
   salen de un mapa en el código, no del PIM. Si el negocio quiere otro
   dibujo para alguna, se cambia en un solo lugar. Lo que no puede pasar es
   que cada pantalla elija el suyo.
2. **Las fotos de las miniaturas son de demostración** (Unsplash, por tipo
   de servicio, no por SKU). Las productivas son del PIM. Mientras no estén,
   un SKU sin foto muestra el ícono de su tipo sobre gris: la app **nunca**
   dice que falta contenido del negocio.
3. **Más de la mitad del catálogo no tiene precio cargado**: 186 de 328
   artículos caen en el valor base de referencia. Se nota en Fumigación, con
   tres servicios que se distinguen solo por los metros cuadrados y muestran
   los tres el mismo monto.
4. **Una categoría vacía se vería con «0 servicios».** Hoy no pasa, pero la
   pantalla no la filtra. Hay que decidir si una categoría sin artículos se
   oculta o se muestra apagada.
5. **El tope de 9 tipos**, del punto 4.2.
6. **El orden de las categorías y de los tipos es el del documento del
   negocio**, no alfabético ni por cantidad. Los servicios del nivel 3 sí
   van alfabéticos. Conviene confirmar que ese orden es el que negocio
   quiere mostrar.

---

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| La pantalla, los tres niveles | `src/app/pages/CatalogoServicios.tsx` |
| El mapa de íconos de categoría | `src/app/data/catalogo.ts`, `ICONO_CATEGORIA` |
| El tope de 9 tipos y el residual | `src/app/logic/catalogoMipro.ts`, `subcategoriasVisibles` |
| El filtro de búsqueda | `src/app/logic/catalogo.ts`, `filtrarCatalogo` |
| Los textos | `src/app/i18n/strings.ts`, bloque `catalogo` |
| Los tokens de color y tipografía | `src/styles/theme.css` |
| Los íconos sueltos | `docs/iconos-catalogo/` |
| Las capturas numeradas | `docs/capturas-hu-catalogo/` |
| Cómo se rehacen | `node docs/iconos-catalogo.mjs` y `node docs/capturar-hu-catalogo.mjs` |
