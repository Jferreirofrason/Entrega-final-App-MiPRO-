# MiPRO · Detalles de diseño

## Pantalla de acceso · HU-1594

07-12-2026

Implementación para el app: la pantalla de inicio de sesión completa, con sus
diez estados, el comportamiento con el teclado abierto y el sistema visual
sobre fondo oscuro.

**App publicada:** <https://app-mipro-refinamiento-diciembre.vercel.app/#/login>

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
| 01 · Sistema visual | Tipografía, color, espaciado, estados de los controles e íconos, todo sobre fondo oscuro |
| 02 · La pantalla | La captura numerada con su tabla, elemento por elemento |
| 03 · Estados | Los diez estados: reposo, foco, contraseña a la vista, validación, los tres avisos de fallo, envío en curso y teclado abierto |
| 04 · Comportamiento | Qué hace cada control, a dónde lleva cada salida y cómo se prueba cada estado |
| 05 · Qué falta cerrar | Lo que depende de negocio y de backend |

⚠️ **Esta pantalla no tiene autenticación.** El prototipo no valida
credenciales contra nada, no guarda contraseñas ni token y no toca ninguna
política real de acceso. Lo que está cerrado acá es el diseño: la pantalla,
los estados y los textos. Ver la sección 5.

---

# 01 · Sistema visual

## 1.1 El fondo, que es lo que cambió

La pantalla es **una sola, de punta a punta**. El degradado de acceso
(`.auth-gradient`, el mismo de Bienvenida, Registro y Olvidé mi contraseña)
es todo el fondo, y el formulario va apoyado directo encima.

**No hay hoja blanca, ni tarjeta, ni esquinas redondeadas arriba.** La
versión anterior tenía una hoja blanca que subía desde abajo sobre una franja
oscura, y eso se leía como un panel emergente, no como la pantalla de entrada
de la app.

De ahí sale el resto del sistema de esta pantalla: los campos son blancos
sobre oscuro, las etiquetas van en blanco y los enlaces secundarios en
amarillo de marca.

⚠️ **Las otras tres pantallas de acceso todavía no siguen este sistema.**
Registro y Olvidé mi contraseña conservan la hoja blanca con esquinas de 24 y
los campos de 38 px. En esta ronda solo se pidió el acceso. Ver la sección 5.

## 1.2 Tipografía

Dos fuentes. **Bebas Neue** en mayúsculas para el título de pantalla.
**Helvetica Neue LT Std** para todo lo demás.

| Elemento | Fuente | Cuerpo | Interlínea | Peso | Espaciado | Color |
|---|---|---|---|---|---|---|
| Título «Bienvenido de vuelta» | Bebas Neue | 34 | 35,7 | 400 | 1 px | `--primary-white` |
| Etiqueta de campo | Helvetica | 13 | 19 | 500 | normal | `--primary-white` |
| Texto escrito en el campo | Helvetica | 15 | 22,5 | 400 | normal | `--primary-black` |
| Marca de agua del campo | Helvetica | 15 | 22,5 | 400 | normal | `--gray-60` |
| Error debajo del campo | Helvetica | 12 | normal | 500 | normal | `--error-red` |
| Texto del aviso | Helvetica | 14 | 20 | 500 | normal | `--error-red` o `--primary-black` |
| Segunda línea del aviso | Helvetica | 13 | 19 | 400 | normal | `--gray-80` |
| «¿Olvidaste tu contraseña?» | Helvetica | 13 | 19,5 | 500 | normal | `--primary-yellow` |
| Texto del botón | Helvetica | 15 | 22,5 | 500 | normal | `--primary-black` |
| «¿No tienes cuenta?» | Helvetica | 14 | 21 | 400 | normal | `--gray-20` |
| «Regístrate aquí» | Helvetica | 14 | 21 | 500 | normal | `--primary-white`, subrayado a 2 px de la línea base |

El título va en Bebas y la pantalla lo dibuja en mayúsculas por CSS: en el
código está escrito «Bienvenido de vuelta», en caja normal.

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

### Para qué se usa cada uno en esta pantalla

| Token | Dónde |
|---|---|
| `--primary-white` | Fondo de los dos campos y del recuadro de aviso. Texto del título, de las etiquetas y de «Regístrate aquí» |
| `--primary-yellow` | Fondo del botón principal. Borde del campo enfocado. Texto de «¿Olvidaste tu contraseña?». Barra del aviso cuando el fallo no depende de la persona |
| `--primary-black` | Texto escrito en los campos y texto del botón |
| `--gray-60` | Marca de agua de los campos. Los dos íconos de contraseña. Ícono del aviso cuando el fallo no depende de la persona |
| `--gray-20` | «¿No tienes cuenta?» |
| `--gray-80` | Segunda línea del aviso |
| `--error-red` | Borde de los campos y texto del aviso cuando hay que revisar lo escrito. Mensajes de validación. Barra del aviso |

⚠️ **El amarillo acá sí se usa como texto, y es correcto.** La regla de la app
es que el amarillo no va como color de texto **sobre blanco**, porque no da
contraste; para eso está el oro oscuro `#8A7A00`. Sobre el degradado oscuro de
esta pantalla el amarillo contrasta y es el acento de marca.

**Prohibido el naranja**, como en toda la app.

## 1.4 Espaciado y medidas

Medido a 390 px de ancho.

| Qué | Valor |
|---|---|
| Margen lateral del formulario | 24 px |
| Ancho útil del contenido | 342 px |
| Relleno de arriba del encabezado | 64 px |
| Alto del logo | 44 px, centrado |
| Del encabezado al formulario | 40 px |
| Entre bloques del formulario | 20 px (`gap`) |
| Entre el campo de correo y el de contraseña | 16 px (`gap`) |
| Entre la etiqueta y su campo | 6 px (`gap`) |
| Alto de los campos | 48 px |
| Relleno interno del campo | 10 px arriba y abajo, 14 px a los lados |
| Relleno derecho del campo de contraseña | 46 px, el ancho del botón del ojo |
| Zona tocable del ojo | 46 × 48 px |
| Alto del botón principal | 50 px |
| Radio de campos y botón | 8 px (`--radius`) |
| Radio del recuadro de aviso | 10 px |
| Relleno del recuadro de aviso | 12 px arriba y abajo, 14 px a los lados |
| Barra de color del aviso | 3 px, en el borde izquierdo |

**Nada de márgenes manuales para separar bloques**: todo con `gap`. La única
excepción es el `-4 px` de «¿Olvidaste tu contraseña?», que lo acerca a su
campo para que se lea como parte de ese bloque y no como una fila suelta.

**Toda zona tocable mide 44 px o más**: los campos 48, el ojo 46 × 48 y el
botón 50.

### Lo que no se usa

- No hay sombras. Sobre el degradado no se ven y el blanco del campo ya
  separa lo suficiente.
- No hay bordes visibles en reposo. El borde existe (1 px transparente) solo
  para que al enfocar o al marcar un error no se mueva nada.
- No hay línea divisoria en ninguna parte.

## 1.5 Estados de los controles

| Control | Reposo | Enfocado | Con error | Deshabilitado |
|---|---|---|---|---|
| Campo | Fondo blanco, borde 1 px transparente | Borde 1 px `--primary-yellow` | Borde 1 px `--error-red` | No existe |
| Botón principal | `--primary-yellow`, texto negro | Sin cambio | Sin cambio | Opacidad 50 %, texto «Ingresando...» |
| Enlaces | Texto plano | Sin cambio | No aplica | No existe |

Dos reglas de la app que esta pantalla respeta:

- **El CTA está siempre activo.** No se deshabilita por formulario
  incompleto: al tocarlo se valida y aparece el error. `disabled` se reserva
  para el envío en curso.
- **El color nunca comunica solo.** El borde rojo del campo nunca va sin el
  texto del aviso o el mensaje debajo del campo.

## 1.6 Íconos

Los 3 íconos de esta pantalla son **assets propios**: un archivo SVG por
ícono, más la versión con la medida y el color exactos en `uso/`:

<https://github.com/Jferreirofrason/Entrega-final-App-MiPRO-/tree/main/refinamiento-diciembre/iconos-login>

Cada archivo suelto va a **24 × 24, trazo 2 y color heredado**. El tamaño y
el color de cada uso están en la tabla de abajo.

![Íconos de la pantalla de acceso, numerados](capturas-hu-login/iconos.svg){: .lamina }

| # | Ícono | Nombre | Archivo |
|---|---|---|---|
| 01 | <img class="ico" src="iconos-login/01-eye.svg" alt="Eye"> | `Eye` | `01-eye.svg` |
| 02 | <img class="ico" src="iconos-login/02-eye-off.svg" alt="EyeOff"> | `EyeOff` | `02-eye-off.svg` |
| 03 | <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | `AlertCircle` | `03-circle-alert.svg` |

### Tamaño, trazo y color

| Ícono | # | Dónde se ve | Tamaño | Trazo | Color |
|---|---|---|---|---|---|
| <img class="ico" src="iconos-login/01-eye.svg" alt="Eye"> | 01 `Eye` | Dentro del campo de contraseña, a la derecha, mientras la contraseña está oculta | 18 | 2 | `--gray-60` |
| <img class="ico" src="iconos-login/02-eye-off.svg" alt="EyeOff"> | 02 `EyeOff` | El mismo lugar, cuando la contraseña está a la vista | 18 | 2 | `--gray-60` |
| <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | 03 `AlertCircle` | Dentro del recuadro de aviso, cuando hay que revisar lo escrito | 16 | 2,5 | `--error-red` |
| <img class="ico" src="iconos-login/03-circle-alert.svg" alt="AlertCircle"> | 03 `AlertCircle` | El mismo lugar, cuando el fallo no depende de la persona | 16 | 2,5 | `--gray-60` |

**Ningún ícono se apoya en el fondo oscuro.** Los tres viven sobre blanco: los
dos de contraseña dentro del campo y el del aviso dentro del recuadro. Por eso
no hay una versión clara de ninguno.

⚠️ **Ya no hay flecha de retroceso.** Estaba hasta el 7 de diciembre y se
sacó: el acceso es la puerta de entrada y atrás no hay nada a donde volver.
`ArrowLeft` sigue en Registro y en Olvidé mi contraseña, que sí vuelven acá.

---

# 02 · La pantalla

Estado de reposo, en un iPhone de 390 × 844 y sin el teclado abierto.

![Pantalla de acceso, numerada](capturas-hu-login/p1-pantalla.png){: .numerada }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Logo MiPRO | 44 px de alto, centrado, a 64 px del borde de arriba. Es lo único del encabezado |
| 2 | Título | «Bienvenido de vuelta», Bebas 34, blanco. Sin bajada: el botón amarillo ya dice qué hace la pantalla |
| 3 | Etiqueta del correo | «Correo electrónico», 13 / 500, blanco. Asociada al campo con `htmlFor` |
| 4 | Campo de correo | 48 px, fondo blanco, radio 8. Marca de agua «tu@correo.com». Teclado de correo y autocompletado de correo |
| 5 | Etiqueta de la contraseña | «Contraseña», mismas medidas que la 3 |
| 6 | Campo de contraseña | Igual al de correo, con 46 px de relleno a la derecha para que el texto no pase por debajo del ojo |
| 7 | Mostrar u ocultar | Botón de 46 × 48 con el ícono 01. Cambia a 02 cuando la contraseña está a la vista |
| 8 | ¿Olvidaste tu contraseña? | 13 / 500 en amarillo, alineado a la derecha debajo del campo. Lleva a `/forgot-password` |
| 9 | Botón principal | 50 px de alto, amarillo, radio 8, texto negro 15 / 500. Ancho completo |
| 10 | Registro | «¿No tienes cuenta?» en `--gray-20` más «Regístrate aquí» en blanco subrayado. Lleva a `/signup` |

**Abajo del registro no va nada, y es a propósito.** El contenido termina ahí
y el resto es fondo. Ese vacío es el lugar donde entra el teclado: ver la
sección 3.8.

---

# 03 · Estados

## 3.1 Los campos en reposo

![Los dos campos en reposo](capturas-hu-login/p2-campos-en-reposo.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Etiqueta | Siempre visible, arriba del campo. No se usa marca de agua como etiqueta |
| 2 | Campo vacío | Blanco, sin borde visible, con la marca de agua en `--gray-60` |
| 3 | Etiqueta de contraseña | A 16 px del campo de arriba |
| 4 | Ojo | Dentro del campo, pegado al borde derecho |

## 3.2 Campo enfocado

![Campo de correo enfocado](capturas-hu-login/p3-campo-enfocado.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Borde amarillo | 1 px `--primary-yellow`. Es lo único que cambia: el campo no crece ni se mueve, porque en reposo el borde ya está, transparente |

El foco vuelve a transparente al salir del campo, **salvo que el campo tenga
un error**: ahí queda rojo hasta que se corrige.

## 3.3 Contraseña a la vista

![Contraseña a la vista](capturas-hu-login/p4-contrasena-a-la-vista.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Texto legible | El campo pasa de `password` a `text` |
| 2 | Ícono 02 | `EyeOff`. El rótulo del botón para el lector de pantalla cambia de «Mostrar contraseña» a «Ocultar contraseña» |

## 3.4 Validación, con los campos vacíos

Se toca «Iniciar sesión» sin escribir nada.

![Validación con los campos vacíos](capturas-hu-login/p5-validacion.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campo marcado | Borde `--error-red` |
| 2 | «Ingresa tu correo electrónico» | 12 px, `--error-red`, a 6 px del campo |
| 3 | «Ingresa tu contraseña» | Mismo formato |

El mensaje desaparece en cuanto se escribe en el campo: no hace falta volver a
enviar para que se limpie.

## 3.5 Correo con formato inválido

![Correo con formato inválido](capturas-hu-login/p6-correo-invalido.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | «Correo inválido» | El segundo mensaje del campo de correo. Sale cuando hay texto pero no tiene forma de correo |

## 3.6 Los tres avisos de fallo

Los tres van **arriba del botón**, no al lado de un campo. Con un problema de
conexión o de servicio no hay ningún campo que revisar, y poner el error
siempre en el correo manda a corregir un dato que estaba bien.

El recuadro es **blanco**, igual que los campos, con una barra de 3 px a la
izquierda que cambia de color. Sobre el degradado un fondo gris claro no se
lee, y así no hubo que inventar un rojo oscuro que no está en los tokens.

### 3.6.1 Credenciales incorrectas

![Fallo de credenciales](capturas-hu-login/p7-fallo-credenciales.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campo de correo marcado | Borde `--error-red` |
| 2 | Campo de contraseña marcado | Los dos, porque no se dice cuál de los dos está mal |
| 3 | Barra del aviso | 3 px `--error-red` |
| 4 | Ícono 03 | `AlertCircle` 16 / 2,5 en `--error-red` |
| 5 | Texto | «Revisa tu correo y contraseña e inténtalo nuevamente.» Sin segunda línea: el propio texto ya dice qué hacer |

**No dice cuál de los dos datos está mal, a propósito**: decirlo le confirma a
cualquiera qué correos están registrados.

**Lo escrito se conserva**, contraseña incluida, para poder corregir una letra
sin volver a escribir todo.

### 3.6.2 Conexión o servicio

![Fallo de conexión o de servicio](capturas-hu-login/p8-fallo-servicio.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Campos sin marcar | Borde transparente: no hay nada que revisar ahí |
| 2 | Barra del aviso | 3 px `--primary-yellow` |
| 3 | Texto | «No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.» |

**Conexión y servicio se clasifican aparte pero comparten mensaje.** El
navegador sabe si no hay señal y el backend sabe si se cayó, pero desde el
lado de la persona son lo mismo: algo falló afuera y se reintenta en un rato.

**Sin conexión gana siempre**, aunque el escenario pida otra cosa: si el
teléfono está sin señal, ningún servidor puede haber contestado «credenciales
incorrectas».

### 3.6.3 Cuenta bloqueada

![Cuenta bloqueada](capturas-hu-login/p9-cuenta-bloqueada.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Texto | «Tu cuenta está bloqueada temporalmente.» |
| 2 | Segunda línea | «Inténtalo de nuevo más tarde o recupera tu contraseña.» 13 px, `--gray-80`. Es el único de los tres avisos que la tiene |

⚠️ **Este texto es una propuesta.** El refinamiento pidió el estado pero no dio
el texto, y pidió que se muestre **solo si el backend informa ese estado**: la
app no cuenta intentos fallidos ni bloquea a nadie. Falta validar el texto y
los minutos reales. Ver la sección 5.

## 3.7 Envío en curso

![Envío en curso](capturas-hu-login/p10-ingresando.png){: .detalle }

| # | Elemento | Detalle |
|---|---|---|
| 1 | Botón | Texto «Ingresando...», opacidad 50 %, sin cursor. Es el único caso en que el botón se deshabilita |

En el prototipo dura 1200 ms simulados. Los campos siguen editables.

## 3.8 Con el teclado abierto

Esta pantalla está fuera del `Layout`, así que no recibe el manejo de teclado
que sí tiene el resto de la app. El manejo propio hace dos cosas:

1. **Reserva al pie el alto del teclado**, medido con `visualViewport`, y
   vuelve a traer el campo enfocado.
2. **Contrae el encabezado**, en dos grados, decididos por el alto que queda
   libre y no por modelo de teléfono:
   - Con teclado: el logo se va (alto 0, opacidad 0, con transición de
     180 ms) y el relleno de arriba baja de 64 a 10 px.
   - Si además quedan menos de 460 px visibles: se va también el título.
     Queda con alto 0 y sin opacidad, **no** con `display: none`, para que el
     lector de pantalla lo siga anunciando.

**No hay `mt-auto` en esta pantalla.** Esa era la causa del defecto original:
el enlace de registro iba empujado al borde de abajo del marco, que es
exactamente donde aparece el teclado.

### iPhone de 844 pt, teclado de 336 pt

El título se queda: quedan 508 px visibles, de sobra.

![Teclado abierto, campo enfocado](capturas-hu-login/t1-teclado-844-campo.png){: .numerada }

![Teclado abierto, el botón por encima](capturas-hu-login/t2-teclado-844-boton.png){: .numerada }

### iPhone SE, 375 × 667, teclado de 260 pt

Quedan 407 px visibles: entra en modo compacto y el título se va.

![Teclado abierto en un iPhone SE](capturas-hu-login/t3-teclado-iphone-se.png){: .numerada }

### Lo medido

Distancia entre el borde de abajo de cada elemento y la línea donde empieza el
teclado. Medido en el DOM, con el marco de teléfono desactivado para que el
`zoom` sea 1.

| Teléfono y estado | Línea del teclado | Botón | «Regístrate aquí» |
|---|---|---|---|
| 390 × 844, teclado abierto | 508 | 159 px de aire | 118 px de aire |
| 390 × 844, teclado y aviso de fallo | 508 | 75 px de aire | 34 px de aire |
| 375 × 667, teclado abierto | 407 | 106 px de aire | 64 px de aire |
| 375 × 667, teclado y aviso de fallo | 407 | 21 px de aire | 19 px por debajo |

⚠️ **Un solo caso pide desplazar**: un iPhone SE con el teclado abierto **y**
un aviso de fallo en pantalla. Ahí el aviso y el botón se ven los dos, y el
enlace de registro queda 19 px abajo de la línea. La pantalla se desplaza y se
alcanza.

Antes del rediseño, el botón quedaba a 64 px en un iPhone de 844 y a 51 px en
un SE, y el enlace de registro quedaba cortado en los dos.

---

# 04 · Comportamiento

## 4.1 Qué hace cada control

| Control | Qué hace |
|---|---|
| Campo de correo | Teclado de correo y autocompletado `email` |
| Campo de contraseña | Autocompletado `current-password` |
| Mostrar u ocultar | Alterna el tipo del campo. No toca el valor |
| ¿Olvidaste tu contraseña? | Va a `/forgot-password` |
| Iniciar sesión | Valida; si pasa, simula el envío 1200 ms y va al Inicio |
| Regístrate aquí | Va a `/signup` |

## 4.2 El orden de la validación

1. Se limpia el aviso del intento anterior.
2. Se valida el formulario: correo presente y con forma de correo,
   contraseña presente. Si algo falta, aparecen los mensajes debajo de los
   campos y **no se envía nada**.
3. Si el formulario está completo, el botón pasa a «Ingresando...» por
   1200 ms.
4. Se clasifica el resultado: **primero la conexión**, después el escenario.
5. Con fallo se muestra el aviso y se conserva todo lo escrito. Sin fallo se
   va al Inicio.

## 4.3 Cómo se prueba cada estado

El escenario de fallo se pide por la URL. Sin parámetro, el acceso funciona y
entra con cualquier correo y contraseña de formato válido: **no hay
credenciales de demostración escritas en ninguna parte.**

| Estado | Cómo llegar |
|---|---|
| Reposo | `/#/login` |
| Validación | `/#/login` y tocar «Iniciar sesión» con los campos vacíos |
| Correo inválido | `/#/login`, escribir algo sin arroba y tocar «Iniciar sesión» |
| Credenciales incorrectas | `/#/login?acceso=credenciales` |
| Conexión | `/#/login?acceso=conexion`, o poner el teléfono en modo avión |
| Servicio | `/#/login?acceso=servicio` |
| Cuenta bloqueada | `/#/login?acceso=bloqueada` |
| Teclado abierto | `/#/login` y tocar un campo |

## 4.4 Dónde vive cada cosa en el código

| Qué | Archivo |
|---|---|
| La pantalla | `src/app/pages/Login.tsx` |
| Los cuatro mensajes de fallo y la clasificación | `src/app/logic/acceso.ts` |
| El alto del teclado y el campo visible | `src/app/lib/campoVisibleConTeclado.ts` |
| Los tokens de color y tipografía | `src/styles/theme.css` |
| El degradado de acceso | `src/styles/theme.css`, `.auth-gradient` |

Las capturas numeradas de este documento se vuelven a generar con
`node docs/capturar-hu-login.mjs`, y los íconos con
`node docs/iconos-login.mjs`. Las tres del teclado salen de
`node docs/capturar-refinamiento.mjs E`.

---

# 05 · Qué falta cerrar

| Qué | De quién depende |
|---|---|
| ⚠️ **El texto de «cuenta bloqueada»** y los minutos reales del bloqueo | Negocio |
| ⚠️ **Confirmar que el backend informa el estado de cuenta bloqueada.** La app no cuenta intentos ni bloquea a nadie, y no debe empezar a hacerlo | Backend |
| **Autenticación real**, token y manejo de sesión. Hoy no hay nada de eso y la pantalla no guarda credenciales | Backend |
| **Si la app arranca en el acceso.** Hoy la ruta raíz es el Inicio y al acceso se llega desde Bienvenida, Registro y Olvidé mi contraseña. Con la flecha de retroceso afuera, el camino Bienvenida → Acceso queda sin vuelta | Producto |
| **Llevar este sistema a las otras tres pantallas de acceso.** Registro y Olvidé mi contraseña siguen con la hoja blanca y los campos de 38 px | Diseño |
| **La marca `Obligatorio*`** no llega a ninguna de las cuatro pantallas de acceso, que tienen campos obligatorios | Diseño |
| **Licencia y hosting de Helvetica Neue LT Std.** Hoy se carga con `local()` y, si la máquina no la tiene, cae a Arial | Negocio |

**La pérdida de sesión que se reportó no se pudo reproducir** y no se tocó
nada de sesión en esta ronda. En toda la app no hay un solo escuchador de
`visibilitychange`, `blur` o `focus` que cierre la sesión al cambiar de app, y
parte de ese reporte venía de una versión vieja publicada. Si vuelve a
aparecer, hay que mirarlo con la versión actual a la vista: agregar una
corrección a ciegas sería inventar una causa.
