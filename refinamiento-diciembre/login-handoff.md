# MiPRO · Detalles de diseño

## Pantalla de acceso · HU-1594

17-12-2026

Especificación de diseño de la pantalla de inicio de sesión: el sistema
visual sobre fondo oscuro, la pantalla elemento por elemento y sus diez
estados, incluido el comportamiento con el teclado abierto.

**Pantalla publicada:**
<https://app-mipro-refinamiento-diciembre.vercel.app/#/login>

**Capturas e íconos de esta entrega:**
<https://github.com/Jferreirofrason/Entrega-final-App-MiPRO-/tree/main/refinamiento-diciembre>

**Cómo leerlo.** Cada número al margen de una captura corresponde a una fila
de la tabla que acompaña a esa captura. Todas las medidas están tomadas de la
pantalla a 390 px de ancho; no son propuestas.

| Parte | Contenido |
|---|---|
| 01 · Sistema visual | Fondo, tipografía, color, espaciado, estados de los controles e iconografía |
| 02 · La pantalla | La captura numerada con su tabla, elemento por elemento |
| 03 · Estados | Los diez estados: reposo, foco, contraseña visible, validación, los tres avisos de fallo, envío en curso y teclado abierto |

---

# 01 · Sistema visual

## 1.1 El fondo

La pantalla ocupa el alto y el ancho completos, sin contenedores
intermedios: el fondo oscuro cubre toda la superficie y el formulario se
apoya directamente sobre él. Es el mismo fondo de las cuatro pantallas de
acceso: Bienvenida, Acceso, Registro y Olvidé mi contraseña.

**No hay hoja blanca, tarjeta ni esquinas redondeadas en el borde superior.**
La versión anterior resolvía el acceso con una hoja blanca que subía desde
abajo sobre una franja oscura, y esa composición se percibía como un panel
emergente, no como la pantalla de entrada de la aplicación.

El resto del sistema de esta pantalla se deriva del fondo: campos blancos
sobre oscuro, etiquetas en blanco y enlaces secundarios en amarillo de marca.

### Referencia visual

El fondo sin el formulario, en los dos tamaños de referencia.

<div class="par">
  <figure>
    <img src="capturas-hu-login/fondo-acceso.png" alt="El fondo de acceso sin el formulario, a 390 por 844">
    <figcaption>390 × 844</figcaption>
  </figure>
  <figure>
    <img src="capturas-hu-login/fondo-acceso-se.png" alt="El fondo de acceso sin el formulario, en un iPhone SE">
    <figcaption>375 × 667 · iPhone SE</figcaption>
  </figure>
</div>

### Composición

**Nueve capas, todas de color.** El fondo no utiliza imágenes ni trazados
vectoriales: no hay ningún recurso gráfico que acompañe a esta
especificación.

Las capas se listan de atrás hacia adelante: la capa 1 es la más profunda y
la 9 la superior.

**Capa 1 · Base, degradado lineal a 135°**

El eje va del vértice superior izquierdo al vértice inferior derecho.

| Posición | Color |
|---|---|
| 0 % | `#000000` |
| 25 % | `#111111` |
| 50 % | `#1A1A1A` |
| 75 % | `#2A2A2A` |
| 100 % | `#414141` |

Los dos extremos son tokens de la aplicación: `#000000` es `--primary-black`
y `#414141` es `--gray-80`. Los tres valores intermedios son propios de este
fondo.

**Capas 2 a 7 · Seis manchas circulares**

Cada una es un círculo de color que se atenúa hacia afuera. El centro se
expresa en porcentaje del ancho y del alto de la pantalla, medido desde el
vértice superior izquierdo. El radio también es porcentual: **100 % equivale
a la distancia entre el centro de la mancha y el vértice más lejano de la
pantalla.**

| Capa | Centro | Color | Opacidad | Alcance | Borde |
|---|---|---|---|---|---|
| 2 | 50 % / 50 % | `#2D2D2D` | 20 % | Se atenúa del centro al 60 % | Difuminado |
| 3 | 85 % / 15 % | `#414141` | 30 % | Se atenúa del centro al 50 % | Difuminado |
| 4 | 10 % / 80 % | `#575756` | 30 % | Se atenúa del centro al 40 % | Difuminado |
| 5 | 70 % / 30 % | `#717171` | 6 % | Color uniforme hasta el 10 %, sin color desde el 10,5 % | Definido |
| 6 | 85 % / 80 % | `#575756` | 10 % | Color uniforme hasta el 22 %, sin color desde el 22,5 % | Definido |
| 7 | 15 % / 15 % | `#929292` | 8 % | Color uniforme hasta el 18 %, sin color desde el 18,5 % | Definido |

Las capas 2, 3 y 4 son halos: parten de su color en el centro y se desvanecen
progresivamente. Las capas 5, 6 y 7 son discos de color uniforme con el borde
definido: la opacidad se mantiene constante y se corta en medio punto
porcentual.

**Capas 8 y 9 · Dos círculos desenfocados**

Se sitúan por encima de todas las demás y **se recortan contra el borde de la
pantalla**: el excedente no es visible.

| Capa | Medida | Color | Opacidad | Posición | Desenfoque |
|---|---|---|---|---|---|
| 8 | 400 × 400 px | `#929292` | 5 % | 100 px por encima del borde superior y 150 px a la izquierda del borde izquierdo | 40 px |
| 9 | 500 × 500 px | `#717171` | 6 % | 150 px por debajo del borde inferior y 200 px a la derecha del borde derecho | 60 px |

### Comportamiento según el tamaño de pantalla

- El fondo **cubre siempre el alto y el ancho completos**, en cualquier
  tamaño. No se repite ni deja franjas sin cubrir.
- La base y las seis manchas se definen en **porcentajes**: se adaptan al
  tamaño de la pantalla y conservan su posición relativa. En una pantalla más
  estrecha las manchas se aproximan entre sí, sin cambiar de ubicación.
- Los dos círculos desenfocados se definen en **píxeles fijos**, anclados a
  las esquinas superior izquierda e inferior derecha. En una pantalla pequeña
  ocupan una proporción mayor de la superficie.

⚠️ **Las otras tres pantallas de acceso aún no siguen este sistema.**
Comparten el fondo, pero Registro y Olvidé mi contraseña conservan la hoja
blanca con esquinas de 24 y los campos de 38 px. El alcance de esta entrega
es únicamente la pantalla de acceso.

## 1.2 Tipografía

Dos familias. **Bebas Neue** en mayúsculas para el título de pantalla.
**Helvetica Neue LT Std** para el resto.

| Elemento | Fuente | Cuerpo | Interlínea | Peso | Espaciado | Color |
|---|---|---|---|---|---|---|
| Título «Bienvenido de vuelta» | Bebas Neue | 34 | 35,7 | 400 | 1 px | `--primary-white` |
| Etiqueta de campo | Helvetica | 13 | 19 | 500 | normal | `--primary-white` |
| Texto introducido en el campo | Helvetica | 15 | 22,5 | 400 | normal | `--primary-black` |
| Marca de agua del campo | Helvetica | 15 | 22,5 | 400 | normal | `--gray-60` |
| Mensaje de error del campo | Helvetica | 12 | normal | 500 | normal | `--error-red` |
| Texto del aviso | Helvetica | 14 | 20 | 500 | normal | `--error-red` o `--primary-black` |
| Segunda línea del aviso | Helvetica | 13 | 19 | 400 | normal | `--gray-80` |
| «¿Olvidaste tu contraseña?» | Helvetica | 13 | 19,5 | 500 | normal | `--primary-yellow` |
| Texto del botón | Helvetica | 15 | 22,5 | 500 | normal | `--primary-black` |
| «¿No tienes cuenta?» | Helvetica | 14 | 21 | 400 | normal | `--gray-20` |
| «Regístrate aquí» | Helvetica | 14 | 21 | 500 | normal | `--primary-white`, subrayado a 2 px de la línea base |

El título se presenta **en mayúsculas**: BIENVENIDO DE VUELTA.

### Dónde están los archivos de las fuentes

Las dos familias se cargan en `src/styles/fonts.css`, que se importa desde
`src/styles/index.css`. Ningún componente declara rutas de fuente: todos piden
la familia por su nombre, así que cambiar el origen de un archivo no toca la
interfaz.

| Familia | Situación | Archivos |
|---|---|---|
| Bebas Neue | En el repositorio. Licencia SIL Open Font License 1.1, que permite distribuirla con el proyecto | `public/fonts/bebas-neue/`: dos `.woff2` para la web (latin y latin extendido), un `.ttf` para diseño y el texto de la licencia |
| Helvetica Neue LT Std | Pendiente de licencia. Es de Monotype y es paga: sus archivos no pueden guardarse en el repositorio | `public/fonts/helvetica-neue-lt-std/`, por ahora vacía |

Hasta que la licencia esté, la interfaz usa la copia de Helvetica Neue que
tenga instalada la máquina y, si no hay ninguna, Arial. En Windows y en Android
se ve Arial. **Las medidas de esta tabla se tomaron con Helvetica Neue
presente.**

Las declaraciones `@font-face` de los cuatro pesos que usa la app, 400, 500,
600 y 700, ya están escritas en `fonts.css` con la línea del archivo comentada.
Cuando la licencia llegue, alcanza con dejar los `.woff2` en esa carpeta, con
los nombres que indica `public/fonts/LEEME.md`, y descomentar esa línea.

Bebas Neue se servía desde el CDN de Google Fonts y ahora sale del propio
dominio. La app deja de depender de un tercero y el título ya no parpadea
mientras llega el archivo.

## 1.3 Color

### Diccionario

| Token | Valor |
|---|---|
| `--primary-yellow` | `#FFEE00` |
| `--primary-black` | `#000000` |
| `--primary-white` | `#FFFFFF` |
| `--gray-80` | `#414141` |
| `--gray-60` | `#717171` |
| `--gray-20` | `#D0D0D0` |
| `--error-red` | `#E05263` |

### Aplicación en esta pantalla

| Token | Uso |
|---|---|
| `--primary-white` | Fondo de los dos campos y del recuadro de aviso. Texto del título, de las etiquetas y de «Regístrate aquí» |
| `--primary-yellow` | Fondo del botón principal. Borde del campo enfocado. Texto de «¿Olvidaste tu contraseña?». Barra del aviso cuando el fallo no depende de la persona |
| `--primary-black` | Texto introducido en los campos y texto del botón |
| `--gray-60` | Marca de agua de los campos. Los dos íconos de contraseña. Ícono del aviso cuando el fallo no depende de la persona |
| `--gray-20` | «¿No tienes cuenta?» |
| `--gray-80` | Segunda línea del aviso |
| `--error-red` | Borde de los campos y texto del aviso cuando hay datos que revisar. Mensajes de validación. Barra del aviso |

⚠️ **El amarillo se utiliza como color de texto en esta pantalla, y es
correcto.** La regla general de la aplicación es no usarlo como texto **sobre
blanco**, por contraste insuficiente; para ese caso está el oro oscuro
`#8A7A00`. Sobre el fondo oscuro de acceso alcanza contraste suficiente y
funciona como acento de marca.

**El naranja no forma parte de la paleta**, ni en esta pantalla ni en el
resto de la aplicación.

## 1.4 Espaciado y medidas

Medidas tomadas a 390 px de ancho.

| Elemento | Valor |
|---|---|
| Margen lateral del formulario | 24 px |
| Ancho útil del contenido | 342 px |
| Espacio superior del encabezado | 64 px |
| Alto del logotipo | 44 px, centrado |
| Del encabezado al formulario | 40 px |
| Entre bloques del formulario | 20 px |
| Entre el campo de correo y el de contraseña | 16 px |
| Entre la etiqueta y su campo | 6 px |
| Alto de los campos | 48 px |
| Relleno interno del campo | 10 px superior e inferior, 14 px laterales |
| Relleno derecho del campo de contraseña | 46 px, el ancho del botón de mostrar u ocultar |
| Área táctil del botón de mostrar u ocultar | 46 × 48 px |
| Alto del botón principal | 50 px |
| Radio de campos y botón | 8 px (`--radius`) |
| Radio del recuadro de aviso | 10 px |
| Relleno del recuadro de aviso | 12 px superior e inferior, 14 px laterales |
| Barra de color del aviso | 3 px, en el borde izquierdo |

La separación entre bloques se resuelve siempre con **espacio entre
elementos**, no con márgenes individuales. La única excepción son los 4 px
que aproximan «¿Olvidaste tu contraseña?» a su campo, para que se perciba
como parte de ese bloque.

**Todas las áreas táctiles miden 44 px o más**: los campos 48, el botón de
mostrar u ocultar 46 × 48 y el botón principal 50.

### Recursos que esta pantalla no utiliza

- Sin sombras. Sobre este fondo no resultan visibles y el blanco del campo
  aporta separación suficiente.
- Sin bordes visibles en reposo. El borde existe, de 1 px transparente, para
  que el foco y el estado de error no modifiquen el tamaño ni la posición del
  campo.
- Sin líneas divisorias.

## 1.5 Estados de los controles

| Control | Reposo | Enfocado | Con error | Deshabilitado |
|---|---|---|---|---|
| Campo | Fondo blanco, borde 1 px transparente | Borde 1 px `--primary-yellow` | Borde 1 px `--error-red` | No aplica |
| Botón principal | `--primary-yellow`, texto negro | Sin cambio | Sin cambio | Opacidad 50 %, texto «Ingresando...» |
| Enlaces | Texto plano | Sin cambio | No aplica | No aplica |

Dos reglas generales de la aplicación que esta pantalla respeta:

- **El botón principal permanece habilitado.** No se deshabilita por
  formulario incompleto: al pulsarlo se ejecuta la validación y se muestran
  los errores. Solo se deshabilita mientras el envío está en curso.
- **El color no comunica por sí solo.** El borde rojo del campo nunca aparece
  sin el texto del aviso o el mensaje situado bajo el campo.

## 1.6 Iconografía

Los 3 íconos de esta pantalla son **assets propios**: un archivo SVG por
ícono, más la versión con la medida y el color definitivos en `uso/`:

<https://github.com/Jferreirofrason/Entrega-final-App-MiPRO-/tree/main/refinamiento-diciembre/iconos-login>

Cada archivo individual está exportado a **24 × 24, trazo 2 y color
heredado**. El tamaño y el color de cada uso figuran en la segunda tabla.

![Íconos de la pantalla de acceso, numerados](capturas-hu-login/iconos.svg){: .lamina }

| # | Ícono | Nombre | Archivo |
|---|---|---|---|
| 01 | <img class="ico" src="iconos-login/01-eye.svg" alt="Eye"> | `Eye` | `01-eye.svg` |
| 02 | <img class="ico" src="iconos-login/02-eye-off.svg" alt="EyeOff"> | `EyeOff` | `02-eye-off.svg` |
| 03 | <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | `AlertCircle` | `03-circle-alert.svg` |

### Tamaño, trazo y color

| Ícono | # | Ubicación | Tamaño | Trazo | Color |
|---|---|---|---|---|---|
| <img class="ico" src="iconos-login/01-eye.svg" alt="Eye"> | 01 `Eye` | Dentro del campo de contraseña, a la derecha, con la contraseña oculta | 18 | 2 | `--gray-60` |
| <img class="ico" src="iconos-login/02-eye-off.svg" alt="EyeOff"> | 02 `EyeOff` | La misma posición, con la contraseña visible | 18 | 2 | `--gray-60` |
| <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | 03 `AlertCircle` | Dentro del recuadro de aviso, cuando hay datos que revisar | 16 | 2,5 | `--error-red` |
| <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | 03 `AlertCircle` | La misma posición, cuando el fallo no depende de la persona | 16 | 2,5 | `--gray-60` |

**Ninguno de los tres íconos se sitúa sobre el fondo oscuro.** Los dos de
contraseña se muestran dentro del campo y el del aviso dentro del recuadro,
siempre sobre blanco. Por ese motivo no existe una versión clara de ninguno.

⚠️ **La flecha de retroceso se retiró el 7 de diciembre.** El acceso es la
pantalla de entrada y no tiene un destino previo al que volver. La flecha se
mantiene en Registro y en Olvidé mi contraseña, que sí regresan a esta
pantalla.

---

# 02 · La pantalla

Estado de reposo, en un iPhone de 390 × 844 y sin el teclado abierto.

![Pantalla de acceso, numerada](capturas-hu-login/p1-pantalla.png){: .numerada }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Logotipo MiPRO | 44 px de alto, centrado, a 64 px del borde superior. Es el único elemento del encabezado |
| 2 | Título | «Bienvenido de vuelta», Bebas 34, blanco. Sin texto de apoyo: el botón principal ya indica la acción de la pantalla |
| 3 | Etiqueta del correo | «Correo electrónico», 13 / 500, blanco. Al pulsarla se enfoca el campo |
| 4 | Campo de correo | 48 px, fondo blanco, radio 8. Marca de agua «tu@correo.com». Abre el teclado de correo y ofrece el correo guardado en el dispositivo |
| 5 | Etiqueta de la contraseña | «Contraseña», mismas medidas que la 3 |
| 6 | Campo de contraseña | Igual al de correo, con 46 px de relleno a la derecha para que el texto no quede bajo el botón de mostrar u ocultar. Ofrece la contraseña guardada en el dispositivo |
| 7 | Mostrar u ocultar | Botón de 46 × 48 con el ícono 01. Cambia al ícono 02 con la contraseña visible |
| 8 | ¿Olvidaste tu contraseña? | 13 / 500 en amarillo, alineado a la derecha bajo el campo. Lleva a Olvidé mi contraseña |
| 9 | Botón principal | 50 px de alto, amarillo, radio 8, texto negro 15 / 500. Ancho completo |
| 10 | Registro | «¿No tienes cuenta?» en `--gray-20` y «Regístrate aquí» en blanco subrayado. Lleva a Registro |

**Bajo el enlace de registro no hay más contenido.** El espacio restante es
fondo y está reservado para el teclado: ver la sección 3.8.

---

# 03 · Estados

## 3.1 Los campos en reposo

![Los dos campos en reposo](capturas-hu-login/p2-campos-en-reposo.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Etiqueta | Siempre visible, sobre el campo. La marca de agua no se utiliza como etiqueta |
| 2 | Campo vacío | Blanco, sin borde visible, con la marca de agua en `--gray-60` |
| 3 | Etiqueta de contraseña | A 16 px del campo superior |
| 4 | Mostrar u ocultar | Dentro del campo, junto al borde derecho |

## 3.2 Campo enfocado

![Campo de correo enfocado](capturas-hu-login/p3-campo-enfocado.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Borde amarillo | 1 px `--primary-yellow`. Es el único cambio: el campo no modifica su tamaño ni su posición, porque en reposo el borde ya existe en transparente |

El foco vuelve a transparente al abandonar el campo, **salvo que el campo
tenga un error**: en ese caso permanece rojo hasta que se corrige.

## 3.3 Contraseña visible

![Contraseña a la vista](capturas-hu-login/p4-contrasena-a-la-vista.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Texto legible | La contraseña deja de estar enmascarada |
| 2 | Ícono 02 | `EyeOff`. La etiqueta del botón para el lector de pantalla cambia de «Mostrar contraseña» a «Ocultar contraseña» |

## 3.4 Validación con los campos vacíos

Al pulsar «Iniciar sesión» sin completar ningún campo.

![Validación con los campos vacíos](capturas-hu-login/p5-validacion.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campo marcado | Borde `--error-red` |
| 2 | «Ingresa tu correo electrónico» | 12 px, `--error-red`, a 6 px del campo |
| 3 | «Ingresa tu contraseña» | Mismo formato |

El mensaje desaparece al escribir en el campo; no es necesario volver a
enviar el formulario para que se limpie.

## 3.5 Correo con formato inválido

![Correo con formato inválido](capturas-hu-login/p6-correo-invalido.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | «Correo inválido» | Segundo mensaje del campo de correo. Aparece cuando hay texto pero no tiene formato de correo |

## 3.6 Los tres avisos de fallo

Los tres se sitúan **sobre el botón**, no junto a un campo. Ante un problema
de conexión o de servicio no hay ningún campo que revisar, y situar siempre
el error en el correo induce a corregir un dato que era correcto.

El recuadro es **blanco**, igual que los campos, con una barra de 3 px en el
borde izquierdo que cambia de color. Sobre este fondo un gris claro no
alcanza contraste suficiente, y esta solución evita introducir un rojo oscuro
que no existe en los tokens.

### 3.6.1 Credenciales incorrectas

![Fallo de credenciales](capturas-hu-login/p7-fallo-credenciales.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campo de correo marcado | Borde `--error-red` |
| 2 | Campo de contraseña marcado | Ambos, porque no se indica cuál de los dos es incorrecto |
| 3 | Barra del aviso | 3 px `--error-red` |
| 4 | Ícono 03 | `AlertCircle` 16 / 2,5 en `--error-red` |
| 5 | Texto | «Revisa tu correo y contraseña e inténtalo nuevamente.» Sin segunda línea: el propio texto indica la acción |

**El mensaje no identifica cuál de los dos datos es incorrecto.** Hacerlo
permitiría confirmar qué correos están registrados.

**El contenido introducido se conserva**, contraseña incluida, para corregir
un carácter sin volver a completar los dos campos.

### 3.6.2 Conexión o servicio

![Fallo de conexión o de servicio](capturas-hu-login/p8-fallo-servicio.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campos sin marcar | Borde transparente: no hay datos que revisar |
| 2 | Barra del aviso | 3 px `--primary-yellow` |
| 3 | Texto | «No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.» |

**La falta de conexión y la falta de respuesta del servicio son situaciones
distintas y comparten mensaje.** Desde la perspectiva de la persona el
resultado es el mismo y la acción también: reintentar más tarde.

**La falta de conexión tiene prioridad.** Si el dispositivo está sin señal se
muestra este aviso y no el de credenciales, porque ningún servidor pudo
validar los datos.

### 3.6.3 Cuenta bloqueada

![Cuenta bloqueada](capturas-hu-login/p9-cuenta-bloqueada.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Texto | «Tu cuenta está bloqueada temporalmente.» |
| 2 | Segunda línea | «Inténtalo de nuevo más tarde o recupera tu contraseña.» 13 px, `--gray-80`. Es el único de los tres avisos que la incluye |

⚠️ **Este texto es una propuesta pendiente de validación**, junto con los
minutos reales del bloqueo. El estado se muestra **únicamente cuando el
sistema informa que la cuenta está bloqueada**: la pantalla no contabiliza
intentos fallidos ni bloquea cuentas.

## 3.7 Envío en curso

![Envío en curso](capturas-hu-login/p10-ingresando.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Botón | Texto «Ingresando...», opacidad 50 %, sin respuesta al toque. Es el único caso en que el botón se deshabilita |

El estado se mantiene mientras el envío está en curso. Los campos siguen
siendo editables.

## 3.8 Con el teclado abierto

Al enfocar un campo aparece el teclado y la pantalla ejecuta dos ajustes:

1. **Reserva en la parte inferior el alto que ocupa el teclado** y devuelve a
   la vista el campo enfocado.
2. **Contrae el encabezado**, en dos grados, determinados por el alto
   disponible y no por el modelo de dispositivo:

    - Con el teclado abierto: el logotipo deja de mostrarse, con una
      transición de 180 ms, y el espacio superior pasa de 64 a 10 px.
    - Si además quedan menos de 460 px visibles: el título también deja de
      mostrarse. Permanece disponible para el lector de pantalla.

**El contenido no se extiende hasta el borde inferior.** Termina tras el
enlace de registro, y el espacio restante es fondo: exactamente el que ocupa
el teclado. La versión anterior situaba ese enlace contra el borde inferior,
donde el teclado aparece.

<div class="par">
  <figure>
    <img src="capturas-hu-login/t1-teclado-844-campo.png" alt="Teclado abierto en un iPhone de 390 por 844">
    <figcaption>390 × 844, teclado de 336 pt. Quedan 508 px visibles: el título se mantiene, y el botón y el enlace de registro permanecen por encima del teclado sin desplazar la pantalla.</figcaption>
  </figure>
  <figure>
    <img src="capturas-hu-login/t3-teclado-iphone-se.png" alt="Teclado abierto en un iPhone SE">
    <figcaption>375 × 667, teclado de 260 pt. Con 407 px visibles la pantalla entra en modo compacto y el título deja de mostrarse.</figcaption>
  </figure>
</div>

### Medidas

Distancia entre el borde inferior de cada elemento y la línea donde comienza
el teclado. Medido en pantalla, a tamaño real.

| Dispositivo y estado | Línea del teclado | Botón | «Regístrate aquí» |
|---|---|---|---|
| 390 × 844, teclado abierto | 508 | 159 px libres | 118 px libres |
| 390 × 844, teclado y aviso de fallo | 508 | 75 px libres | 34 px libres |
| 375 × 667, teclado abierto | 407 | 106 px libres | 64 px libres |
| 375 × 667, teclado y aviso de fallo | 407 | 21 px libres | 19 px por debajo de la línea |

⚠️ **Un único caso requiere desplazamiento**: un iPhone SE con el teclado
abierto **y** un aviso de fallo en pantalla. El aviso y el botón permanecen
visibles, y el enlace de registro queda 19 px por debajo de la línea del
teclado, alcanzable al desplazar la pantalla.

Antes del rediseño, el botón quedaba a 64 px en un iPhone de 844 y a 51 px en
un iPhone SE, y el enlace de registro quedaba cortado en ambos dispositivos.
