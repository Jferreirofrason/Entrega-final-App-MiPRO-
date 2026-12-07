# Refinamiento diciembre 2026 — App MiPRO

Copia independiente del prototipo, hecha para la ronda de refinamiento de
diciembre. Documento de entrega: qué estaba hecho, qué cambió, qué está
simulado, qué decisiones quedan abiertas y cómo recorrer la demostración.

Última actualización: **3 de diciembre de 2026**.

**Regla de lectura:** las reglas de negocio que no estaban resueltas quedan acá
como **propuestas**, no como decisiones aprobadas. Donde dice PROPUESTA, hay que
validarlo con Producto y Operaciones antes de tomarlo como cerrado.

---

## 1. Dónde está todo

| | |
|---|---|
| **Link de la app** | https://app-mipro-refinamiento-diciembre.vercel.app |
| **Proyecto de Vercel** | `app-mipro-refinamiento-diciembre`, cuenta `jferreiro-3430s-projects` |
| **Código** | `~/Downloads/Nuevo | Proyecto/AppMiPRO-refinamiento-diciembre` |

Es una **copia independiente**, no una rama. Tiene su propio proyecto de Vercel,
su propia vinculación `.vercel` y su propio alias de producción. El prototipo
original (`app-mipro-app.vercel.app`) **no se tocó**: sirve otro bundle y sigue
publicado como estaba.

```bash
for u in https://app-mipro-app.vercel.app https://app-mipro-refinamiento-diciembre.vercel.app; do
  printf "%s -> %s\n" "$u" "$(curl -s $u/ | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -1)"
done
```

Dev server local: `npm run dev` en el puerto **5197** (`.claude/launch.json`
propio, nombre `mipro-refinamiento`, para no chocar con el 5199 del original).

Estado al 3 de diciembre de 2026: `npm run lint` sin errores, **394 pruebas,
todas pasan**. Las capturas a 390 px están en
`docs/capturas-refinamiento-2026-12-03/` y se rehacen con
`node docs/capturar-refinamiento.mjs`.

**Sobre las capturas con el teclado de iOS** (`E5`, `E6`, `E7`): el teclado
está **dibujado**, es un gráfico que se inyecta encima para que se vea qué
zona ocupa. Lo que NO está simulado es el comportamiento: en iOS el teclado
no achica la ventana, achica el `visualViewport`, y el script achica
exactamente eso y avisa con su mismo evento, así que corre el código real de
la app (`lib/campoVisibleConTeclado.ts`). El navegador sigue siendo Chrome,
no Safari de iOS. **Para verlo en un iPhone de verdad hace falta Xcode
completo instalado en la máquina** (ver sección 6).

### Links para probar cada ajuste

Todos cuelgan de https://app-mipro-refinamiento-diciembre.vercel.app

| Ajuste | Link |
|---|---|
| Login, credenciales incorrectas | `/#/login?acceso=credenciales` |
| Login, conexión o servidor | `/#/login?acceso=servicio` |
| Login, cuenta bloqueada | `/#/login?acceso=bloqueada` |
| Login con el teclado abierto | se mira en las capturas `E5`, `E6` y `E7`; en el navegador se reproduce abriendo `/#/login` y tocando el campo de contraseña |
| Servicio que necesita inspección, el caso de la reunión (aire) | `/#/catalogo/instalacion-aire` |
| Elegir pago básico o pago total | en esa misma ficha, bloque "Cómo quieres pagar"; capturas `A1` (básico) y `A5` (total) |
| Preguntas previas del lugar (**fuera del recorrido**, solo por URL) | `/#/catalogo/instalacion-aire/revisar-lugar` |
| Servicio que el PIM ya marcaba como obligatorio | `/#/catalogo/renovacion-bano` |
| Listado con el badge "Requiere inspección" | `/#/catalogo?cat=Instalaci%C3%B3n&sub=instalacion-de-linea-blanca` |
| Servicio con precio cerrado, sin inspección | `/#/catalogo/mantenimiento-aire` |
| Fumigación (sin inspección, precio referencial) | `/#/catalogo/sku-y059-000084` |
| Navegación: categorías | `/#/catalogo` |
| Navegación: subcategorías | `/#/catalogo?cat=Fumigaci%C3%B3n` |
| Navegación: listado de una subcategoría | `/#/catalogo?cat=Fumigaci%C3%B3n&sub=fumigacion-residencial` |
| Alta de dirección (buscar lugar o pin) | `/#/catalogo/instalacion-aire/direccion/nueva` |
| Garantía desde una compra | `/#/mis-productos` |
| Garantía desde el flujo general | `/#/garantia/producto` |
| Garantía, la consulta de factura falla | `/#/garantia/producto?factura=error` |

Los escenarios de factura se eligen escribiendo el número (sección 4).

---

## 2. Qué estaba hecho y qué cambió

### 2.1 Login: teclado

**Estaba:** nada. Las cuatro pantallas de acceso van fuera del `Layout` (ver
`routes.tsx`), así que no recibían el manejo de teclado que sí tiene el resto de
la app, y el contenido medía justo el alto del marco: tampoco había scroll con el
que escapar.

**Se cambió:** la pantalla reserva al pie el alto del teclado
(`useAltoDelTeclado`, que mide `visualViewport`) y vuelve a traer el campo
enfocado (`useCampoVisibleConTeclado`, el mecanismo que ya existía). Con el
teclado abierto el contenido se desplaza y el botón se alcanza; al cerrarlo la
reserva vuelve a cero y la pantalla se ve igual que siempre.

**Medido:** con el campo de contraseña enfocado y la ventana a 320 × 300 px (más
corta que cualquier teléfono con el teclado abierto), el contenedor de la
pantalla tiene 275 px de scroll y el botón "Iniciar sesión" queda dentro de la
pantalla. Captura `E4_login_con_teclado.png`.

**Segunda vuelta, 7 de diciembre: el rediseño.** La reserva del teclado alcanzó
para el botón, pero no para todo. La pantalla seguía armada para llenar el alto
del marco, y el enlace "¿No tienes cuenta? Regístrate aquí" iba empujado al
borde de abajo con `mt-auto`, que es exactamente donde aparece el teclado. Julieta
lo marcó con la pantalla de acceso del Banco General como referencia: ahí todo
vive en la mitad de arriba y abajo no hay nada, así que el teclado no tapa nada.

**La pantalla es una sola, de punta a punta.** El degradado de acceso es todo el
fondo y el formulario va apoyado directo encima. No hay hoja blanca, ni tarjeta,
ni esquinas redondeadas arriba. Esto fue pedido explícito, dos veces: con la hoja
blanca sobre la franja oscura la pantalla se leía como un popup o un panel que
sube, y lo que se quiere es la pantalla completa de una app de banco.

Qué cambió, en concreto:

- **No hay más `mt-auto`.** El contenido arranca arriba, termina donde termina y
  lo que queda abajo es fondo vacío. Ahí entra el teclado.
- **Campos blancos sobre el degradado**, de 48 px de alto (antes 38, que era una
  desviación del `estiloInput` del sistema, de 44). Sin borde en reposo: el
  borde se usa solo para el foco, en amarillo, y para el error, en rojo.
- **Etiquetas en blanco** y enlaces secundarios en amarillo de marca. El amarillo
  como texto está permitido acá porque el fondo es oscuro; sobre blanco sigue
  prohibido y va `#8A7A00`.
- **"¿Olvidaste tu contraseña?" alineado a la derecha, abajo del campo**, no en
  la fila de la etiqueta.
- **El aviso de fallo es un recuadro blanco** con una barra de 3 px a la
  izquierda, roja si hay que revisar los campos y amarilla si no. Sobre el
  degradado un fondo gris claro no se lee, y así no hubo que inventar un rojo
  oscuro que no está en los tokens.
- **Las etiquetas quedaron asociadas** con `htmlFor`/`id`, que antes no lo
  estaban.
- **Se sacó la flecha de volver.** Esta es la puerta de entrada: si abrís la app
  sin sesión, lo primero que ves es este formulario, y atrás no hay nada a donde
  volver. El encabezado quedó con el logo centrado y nada más. Las otras tres
  pantallas de acceso (registro, olvido de contraseña) sí la conservan, porque de
  ahí se vuelve acá. Pedido de Julieta el 7 de diciembre.

**Dos grados de contracción con el teclado abierto**, y no se deciden por modelo
de teléfono sino por el alto que queda libre, que es el dato real:

1. **Siempre que hay teclado:** el logo se va (alto 0, opacidad 0, con
   transición), el padding de arriba baja de 64 a 10 px y el formulario sube.
2. **Si además quedan menos de 460 px visibles** (modo compacto, que es donde cae
   un iPhone SE): se va también el saludo "Bienvenido de vuelta". Queda con alto
   0 y sin opacidad, no con `display: none`, para que el lector de pantalla lo
   siga anunciando.

Nada de esto se resuelve con `min-height` ni con espacios vacíos: cambia el
padding.

**No se agregó** el banner de promoción que tiene la referencia del banco: no hay
contenido de campaña aprobado y la app nunca muestra un espacio de negocio vacío
ni inventado.

### 2.2 Login: mensajes de error

**Estaba:** un solo final posible. Cualquier tropiezo se leía igual, y por eso
una contraseña equivocada contestaba con el error de servidor.

**Se cambió:** `src/app/logic/acceso.ts` clasifica cuatro estados y cada uno
tiene su mensaje. Los textos son los del refinamiento, literales:

| Estado | Mensaje |
|---|---|
| Credenciales incorrectas | "Revisa tu correo y contraseña e inténtalo nuevamente." |
| Conexión o servidor | "No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos." |
| Cuenta bloqueada | "Tu cuenta está bloqueada temporalmente." + "Inténtalo de nuevo más tarde o recupera tu contraseña." (PROPUESTA de copy, ver sección 5) |

Conexión y servidor se **clasifican** aparte (el navegador sabe si no hay señal,
el backend sabe si se cayó) pero muestran el mismo mensaje: desde el lado de la
persona son el mismo problema. Solo credenciales marca los dos campos en rojo;
los otros no son culpa de lo que se escribió. La cuenta bloqueada se muestra
**únicamente si el backend informa ese estado**: la app no cuenta intentos
fallidos ni bloquea a nadie. Y sin conexión el fallo es de conexión aunque el
escenario diga otra cosa, porque sin señal nadie pudo contestar nada.

La recuperación de contraseña quedó donde estaba.

> ⚠️ Estos textos **reemplazan** a los de la versión anterior del brief
> ("El correo o la contraseña no son correctos"). Si los de la primera versión
> eran los buenos, se vuelven a cambiar en un renglón de `logic/acceso.ts`.

### 2.3 Persistencia de sesión

**Estaba y sigue:** la app **no tiene autenticación**. No guarda token ni
credenciales, y en todo el código no hay un solo `visibilitychange`, `blur` ni
`focus` que cierre la sesión al cambiar de aplicación.

**No se cambió nada**, a propósito: la pérdida de sesión que se reportó no se
pudo reproducir, parte de ese reporte venía de una versión publicada vieja, y
agregar una "corrección" sin causa sería inventar el problema. Tampoco se simuló
una persistencia que no existe.

**Para desarrollo:** hay que revisar expiración del token, renovación, y qué hace
el sistema operativo con la app en segundo plano, **por dispositivo y versión**.
Si el caso vuelve a aparecer, hace falta el modelo, la versión de la app y la del
sistema; con eso se mira, no antes.

### 2.4 Navegación de Servicios

**Estaba resuelto** y se mantuvo: Servicios → categoría → subcategoría → listado
→ detalle, con flecha de volver visible en cada nivel que no es raíz, el contexto
en la URL (`?cat=`, `&sub=`, `&q=`) y la posición del listado recuperada al
volver. No se reemplazó por el diseño de la app anterior.

**Se cambió una cosa:** con un `cat` que no resuelve (por ejemplo
`?cat=fumigacion`, sin tilde, o una categoría que ya no existe) el encabezado
decía "FUMIGACION" y debajo se veía la lista de las nueve categorías: el título
mentía sobre lo que había en pantalla. Ahora el título sale de la categoría
resuelta y un parámetro que no resuelve se ignora.

### 2.5 Servicio o inspección

> ⚠️ **La inspección que un servicio necesita se compra primero.**
> Decisión del 3 de diciembre, de Julieta: "si el servicio sale 20 por
> revisión, primero se compra eso". Un servicio que necesita inspección se
> contrata **como inspección**: se paga la visita, y el servicio se cotiza y
> se cobra después, cuando el cliente acepta. Vive en una sola constante,
> `INSPECCION_SE_COMPRA_PRIMERO`
> (`src/app/logic/recorridoContratacion.ts`).
>
> **A qué servicios alcanza:** a los 22 artículos que el PIM marca
> `obligatoria` (ya era así) **y a los 39 que marca `depende`**, que son los
> que antes dependían de las preguntas del lugar. Los 267 marcados `nunca`
> no cambian: se siguen comprando como servicio.
>
> **Qué resuelve.** Sin las preguntas, el caso `depende` quedaba comprando el
> servicio completo, y la ficha tenía que prometer que un agente coordinaría
> la inspección después, fuera de la app y sin forma de cobrarla. Ese hueco
> ya no existe: o el servicio necesita inspección y se compra la inspección,
> o no la necesita y se compra el servicio. No hay caso intermedio.
>
> **Dónde se nota**, todo leyendo la misma función (`determinaInspeccion`):
>
> - La ficha del aire dice "Requiere inspección" y el botón, **"Agendar
>   inspección"**. Antes el botón miraba `inspeccionObligatoria` por su
>   cuenta, así que un servicio que se contrata como inspección podía
>   ofrecer "Agendar servicio" y cobrar una inspección dos pantallas
>   después.
> - El badge del listado dice "Requiere inspección" y no "Puede requerir
>   inspección", que ya no era cierto.
> - El bloque del resumen se rotula **"Lo agendado"** y no "Servicio",
>   porque su valor es "Inspección de X". Es el mismo arreglo que la
>   confirmación ya tenía.
>
> Para revertirlo, esa constante en `false`.

> ⚠️ **Y en la ficha se elige cómo pagar esa inspección: básico o total.**
> Pedido del 3 de diciembre: "tiene que estar la opción de pago total o pago
> básico que es de 20 usd, pero si pone pago básico tiene que salirle una
> alerta diciendo que el precio total puede modificarse".
>
> Las dos opciones **contratan lo mismo y agendan la misma visita**. Lo único
> que cambia es cuándo se cobra el servicio:
>
> | | Se paga ahora | Se paga después |
> |---|---|---|
> | **Pago básico** (lo que viene elegido) | la inspección, $20 | el servicio, cuando el cliente acepta la cotización |
> | **Pago total** | la inspección y el servicio, "Desde $120", con la inspección adentro | nada, salvo el ajuste si la cotización cambia el alcance |
>
> **El aviso es obligatorio y cambia con la opción.** Con básico dice que el
> precio total del servicio puede modificarse, porque sale de la inspección.
> Con total dice que el monto es una referencia y que la diferencia se ajusta
> con la cotización, que es lo mismo que ya decía la ficha del precio.
>
> **Ninguna de las dos saltea la inspección**, que es la restricción del
> brief. Por eso la decisión sigue siendo binaria en el código
> (`concepto.tipo`) y el pago total se expresa como un atributo,
> `incluyeInspeccion`: las siete pantallas que ya leían el concepto siguen
> funcionando sin cambios.
>
> **Dónde vive:** `formaDePagoEfectiva` y `puedePagarTotal`, en el mismo
> módulo (`src/app/logic/recorridoContratacion.ts`). El pago total **no se
> ofrece** cuando el servicio no tiene monto que cobrar (`precioCotizable` o
> sin precio): ahí la ficha explica que primero hace falta la cotización, y la
> forma de pago vuelve a básico sola, aunque el borrador dijera otra cosa.
>
> **Lo que cambió en las pantallas de atrás**, de la misma reunión:
>
> - **El botón dice "Agendar cita"**, no "Agendar inspección". Con la
>   elección hecha arriba, el botón no tiene que repetir qué se compra: la
>   cita es la misma con las dos formas de pago. ⚠️ Solo donde hay elección;
>   un servicio sin inspección sigue diciendo "Agendar servicio", y uno que
>   no puede ofrecer pago total sigue diciendo "Agendar inspección", porque
>   ahí el botón es el único lugar donde se dice qué se agenda.
> - **La etapa 1 ya no muestra el costo.** "Acá ya no estaría el costo porque
>   lo eligió anteriormente". En su lugar queda una fila con **"Forma de pago
>   elegida · Pago básico"** y un **"Cambiar"** que vuelve a la ficha sin
>   perder lo cargado. El monto reaparece en el resumen, que es la pantalla de
>   revisar antes de confirmar. En un servicio que nunca ofreció la elección
>   el desglose sigue donde estaba.
> - **El aviso aparece dos veces: al elegir y al pagar.** "Lo podemos poner
>   cuando lo está eligiendo el disclaimer, y acá cuando voy a pagar". En la
>   pantalla de pago va arriba de "Confirmar pago", con el mismo texto de la
>   ficha para que se reconozca.
> - **"Cantidad de equipos para revisar"** en un recorrido de inspección. La
>   cantidad no multiplica ningún monto ahí: dimensiona la visita.
>
> **Sobre el color del aviso.** La reunión dijo "en rojo, en azul, en algo que
> le llame la atención". Quedó en **amarillo con ícono de alerta**, que es el
> patrón que la app ya usa para avisar: el rojo está reservado a los errores
> y usarlo acá diría que algo salió mal, cuando lo que hay es una condición
> del precio.
>
> **El rediseño del bloque**, que es la otra mitad del pedido: las dos
> opciones son tarjetas de radio de 93 px, con el monto a la derecha y el
> detalle debajo del título; la elegida va en blanco con borde negro y la otra
> en gris, y el borde se refuerza con una sombra interior para que cambiar de
> opción no mueva el layout. **El amarillo quedó reservado para el aviso**: la
> primera versión pintaba de amarillo la tarjeta elegida y competía con la
> alerta que está justo abajo. El costo de inspección pasó a fila de dos
> columnas, con el `$20` a la derecha, alineado con los montos del selector.

> ⚠️ **Las preguntas previas del lugar están apagadas en esta copia.**
> Pedido del 3 de diciembre: "las preguntas se van solo del app mipro
> refinamiento, no del otro vercel". Revierte lo que pedía el brief del 2 de
> diciembre, que era no sacarlas; manda lo último. El otro Vercel
> (`app-mipro-app`) **sigue sin tocar** y allá las preguntas nunca existieron.
>
> **No se borró nada.** Los cuestionarios
> (`src/app/data/cuestionarioLugar.ts`), la pantalla y la ruta
> `/catalogo/:id/revisar-lugar` siguen enteros y se entra por URL. El
> interruptor es una sola constante, `PREGUNTAS_PREVIAS_ACTIVAS`: en `true`
> vuelven, sin tocar nada más.
>
> **Qué cambia con las preguntas apagadas:**
>
> - La inspección la determina **únicamente el SKU**
>   (`inspeccionObligatoria`). Renovación de baño la sigue exigiendo desde la
>   ficha; el aire pasó a ser un servicio común de "Desde $120".
> - La ficha de un servicio que *puede* necesitar inspección ya no dice
>   "revisaremos algunas condiciones del lugar", porque la app no revisa
>   nada. Dice que podría necesitarla y que **un agente de MiPRO la coordina
>   después de enviar la solicitud**.
> - **El adicional de desinstalación dejó de ofrecerse**: vivía en esa misma
>   pantalla y era el único adicional con precio real del recorrido.
> - Queda abierto quién decide la inspección del caso "depende" y en qué
>   momento (sección 5, punto 1).

**Estaba hecho** el grueso: un módulo único
(`src/app/logic/recorridoContratacion.ts`) decide qué se está contratando, y la
ficha, la configuración, el resumen, el pago y la confirmación leen de ahí (y
también las preguntas, mientras estuvieron en el recorrido). Ninguna pantalla calcula el monto por su cuenta, así que ninguna
puede contradecir a otra.

**Se cambió en esta ronda:**

- **Los tres rótulos, literales del refinamiento, y juntos en el mismo
  desglose**, que es lo que faltaba para que se vea la diferencia:

  ```
  Costo de inspección               $20
  Precio estimado del servicio      Desde $120     (en gris, es una referencia)
  ───────────────────────────────────────
  Total a pagar ahora               $20
  ```

- **El rótulo del precio en la ficha** dice "Precio estimado del servicio" cuando
  el monto es de referencia, y "Precio del servicio" solo cuando es cerrado.
- **El resumen de un servicio con precio cerrado** decía "Costo estimado del
  servicio" mientras la ficha del mismo servicio decía "Precio cerrado. No cambia
  con la cotización". Ahora dice "Costo del servicio".
- **La ficha dice qué se contrata, y ahora puede afirmarlo.** El texto "Lo que
  agendas y pagas en este recorrido es la inspección" era condicional mientras
  existía el caso intermedio. Con la inspección comprada primero ya no hay
  condición: se muestra en los 61 servicios que la necesitan.
- **"Qué sigue"** en el resumen de una inspección, con el paso que nadie puede
  adivinar: la cotización llega después de la visita y recién entonces se decide.
  Reemplaza al aviso genérico, que decía la mitad.
- **El rótulo de la etapa 1** dice "Configura la inspección" en un recorrido de
  inspección.
- **Un defecto de datos:** el único SKU marcado con precio cerrado igual mostraba
  "Desde $45", porque el catálogo arma el servicio desde el PIM y le hereda los
  datos del servicio enriquecido, y `precioFijo` no estaba en esa herencia. Tiene
  prueba (`pruebas/catalogo.test.ts`).

**Sin cambios, a propósito:** no hay ningún selector que permita saltear una
inspección necesaria. La decisión la toma el SKU, no el cliente
(ver sección 5, punto 1).

### 2.6 Dirección

**Estaba hecho:** se llenan solo los campos que la ubicación trae, al cambiar de
lugar se limpian los datos de zona del anterior, y si falta algo aparece el aviso
"Completa los datos que faltan de tu dirección" con esos campos editables. Nunca
se inventa un distrito ni un corregimiento.

**Se cambió en esta ronda:**

- **El rótulo y el ejemplo del campo de detalles**, literales del refinamiento:
  "Detalles adicionales de la ubicación", con el ejemplo "Ej.: entrada por el
  ascensor de servicio o indicaciones para llegar.". El campo de número de casa o
  apartamento sigue aparte y el ejemplo ya no lo repite. Está marcado
  **Opcional** y no bloquea el guardado (PROPUESTA, ver sección 5).
- **Búsqueda de lugar y pin, distinguidos en el modelo.** `LugarSimulado` ahora
  lleva `origen: "busqueda" | "pin"`, y hay un escenario de pin que trae la zona
  pero no la calle ni el barrio, que es la diferencia que describió el equipo.

### 2.7 Garantía: factura y datos de compra

**Estaba hecho:** la precarga desde Mis productos y la búsqueda por número de
factura con sus seis situaciones (un producto, varios, no encontrada, ninguno
elegible, datos incompletos, la consulta falla), más los errores por campo en vez
de un solo mensaje debajo del número de factura.

**Se validó, y es el hallazgo lindo de la ronda:** los dos caminos se componen.
Entrando desde una compra de Mis productos se precargan producto, SKU, comercio,
fecha y número de factura, y queda sin completar el modelo; como el número de
factura ya viene cargado, "Buscar los datos de esta compra" completa el modelo
sin escribir nada. Medido en el recorrido, no supuesto.

**Sin cambios:** la app no dice en ningún momento que la garantía está aprobada o
cubierta.

### 2.8 Preferencias

**No existe** ninguna sección, pantalla, ruta ni opción llamada "Preferencias" en
el prototipo, ni nada que funcione como preferencias del usuario (notificaciones,
idioma, tema, canal de contacto). Se revisó `Configuracion.tsx`, `Perfil.tsx`,
`routes.tsx` y todo `src/`. No se agregó ni se quitó nada.

Lo que sí hay, en Perfil → Configuración, son tres filas: Información personal,
Direcciones y Cambiar contraseña. Notificaciones es una bandeja (`/notificaciones`),
no un ajuste.

### 2.9 Lo anterior sigue en pie

Nada de las rondas anteriores se perdió: las preguntas previas de inspección
(**apagadas en el recorrido por el pedido del 3 de diciembre, pero enteras en el
código**, ver 2.5), tarjetas y carrusel del
historial, alta y administración de tarjetas con predeterminada, Yappy, cuotas
CMF, cupones y gift card, dirección de facturación, aceptación de términos,
procesando, éxito y confirmación, y el flujo de garantía con revisión antes de
enviar.

---

## 3. Resultados de validación

Todo medido sobre el recorrido, a 375 px de ancho, salvo donde se indica.

| Qué se probó | Resultado |
|---|---|
| Login con el teclado abierto en contraseña | 275 px de scroll disponibles y botón dentro de la pantalla a 320 × 300 px |
| Login con el teclado de iOS, iPhone de 844 pt (14/15/16) | Teclado de 336 pt, línea en 508. Entra todo, enlace de registro incluido, y el saludo se queda. "Iniciar sesión" termina en 349,2 (**159 px de aire**, antes del rediseño eran 64) y "Regístrate aquí" en 390,2 (118 px) |
| Login con el teclado de iOS, iPhone SE (375 × 667) | Teclado de 260 pt, línea en 407. Modo compacto: el saludo se va. "Iniciar sesión" termina en 301,5 (**106 px de aire**, antes eran 51) y "Regístrate aquí" en 342,5 (64 px). Antes el registro quedaba cortado |
| Login con el teclado y además un aviso de fallo, iPhone de 844 pt | Entra todo: aviso, botón en 433,2 (75 px de aire) y registro en 474,2 (34 px) |
| Login con el teclado y además un aviso de fallo, iPhone SE | Único caso que todavía pide desplazar. Aviso en 315,5 y botón en 385,5, los dos a la vista (21 px de aire); el registro queda en 426,5, unos 19 px abajo de la línea |
| Login, credenciales incorrectas | "Revisa tu correo y contraseña e inténtalo nuevamente." y los dos campos en rojo (`rgb(224, 82, 99)`) |
| Login, servidor | "No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.", campos sin marcar (`rgb(208, 208, 208)`) |
| Login, cuenta bloqueada | Su mensaje propio, campos sin marcar |
| Login, sin conexión | Clasifica conexión aunque el escenario pida otra cosa (prueba automatizada) |
| Vuelta desde categoría, subcategoría y detalle | Flecha "Volver" en los tres niveles, contexto en la URL, scroll recuperado |
| Categoría inexistente en la URL | Ya no deja un título que miente |
| Aire (`depende`): ficha → configuración → resumen → pago | Ficha "Requiere inspección" y CTA **"Agendar cita"**. Etapa "Configura la inspección". Las tres cifras juntas: **Costo de inspección $20 · Precio estimado del servicio Desde $120 · Total a pagar ahora $20**. El concepto dice "Inspección de Aire acondicionado de 9,000 - 12,000 BTU" en las cuatro pantallas, y el pago dice "La inspección" |
| Listado de Instalación de línea blanca (45 servicios) | 40 badges "Requiere inspección", **ninguno** "Puede requerir inspección" |
| Los servicios sin inspección no se tocaron | Mantenimiento de aire: "Agendar servicio", "Configura el servicio", "Costo del servicio $45". Fumigación: "Costo estimado del servicio $99" |
| Renovación de baño (`obligatoria`) | El mismo recorrido, con $20 y "Desde $99" de referencia |
| La pantalla de preguntas por URL | Sigue abriendo y funcionando; no se llega a ella desde ningún botón del recorrido |
| Servicio sin inspección (precio cerrado) | Ficha "$45 · Precio cerrado", resumen "Costo del servicio $45" |
| Fumigación | Sin bloque de inspección, CTA "Agendar servicio", precio referencial (ver sección 5, punto 3) |
| Dirección con datos completos (Punta Pacífica) | Cuatro campos de zona llenos, sin aviso |
| Dirección con faltantes (Nuevo Chorrillo) | Corregimiento y barrio **vacíos**, no los del lugar anterior, y aparece el aviso |
| Dirección por pin | Provincia, distrito y corregimiento; calle y barrio vacíos, con el aviso |
| Detalles adicionales vacíos y completados | Guarda en los dos casos |
| Garantía desde una compra | Precarga producto, SKU, comercio, fecha y factura; el modelo lo completa la búsqueda |
| Factura con un producto / varios / no encontrada / sin elegibles / incompleta / error | Las seis, cada una con su mensaje |
| Errores por campo en el paso 1 | Van al campo que falta, con foco en el primero |
| Ficha del aire con **pago básico** (el que viene elegido) | Las dos tarjetas, el aviso **"El precio total del servicio puede modificarse. Sale de la inspección, y lo pagas recién cuando aceptes la cotización."** y el CTA **"Agendar cita"** |
| Ficha del aire con **pago total** | El aviso cambia a "El monto de arriba es una referencia. Si la inspección cambia el alcance del trabajo, la diferencia se ajusta con la cotización."; el CTA sigue siendo "Agendar cita", porque la cita es la misma |
| Etapa 1 después de elegir | **Sin costo**: queda el concepto, la fila "FORMA DE PAGO ELEGIDA · Pago básico" con "Cambiar", y "Cantidad de equipos para revisar" |
| "Cambiar" en la etapa 1 | Vuelve a la ficha y **conserva lo cargado**: con 4 equipos puestos, el borrador guarda `cantidad: 4` |
| El aviso en la pantalla de pago | Aparece arriba de "Confirmar pago", con el texto de la forma elegida: el de pago básico con $20, el de pago total con $120 |
| Servicios sin elección | Mantenimiento de aire y fumigación: CTA "Agendar servicio", "Cantidad de equipos" y **el desglose sigue en la etapa 1** ("Costo del servicio $45"), porque ahí no se eligió nada antes |
| Renovación de baño | No ofrece pago total (el PIM no le carga monto): CTA "Agendar inspección", desglose en la etapa 1 y la ficha explica por qué solo se paga la visita |
| Pago total, recorrido completo | Etapa "Configura el servicio", "Costo estimado del servicio $120", "Incluye la inspección del lugar, de $20.", resumen rotulado "Servicio" y pago "Total a pagar $120" |
| Pago básico, recorrido completo | Sin cambios respecto de antes: "Lo agendado", "Total a pagar ahora $20", el concepto "La inspección" |
| Las dos tarjetas del selector | 93 px de alto las dos; la elegida en blanco con borde negro, la otra en `rgb(246,246,245)` con borde `rgb(208,208,208)`. Cambiar de opción no mueve el layout un píxel |
| Servicio sin monto (`precioCotizable`) | No ofrece pago total y la ficha explica por qué; la forma de pago vuelve a básico sola |
| Pruebas y tipos | 394 pruebas, todas pasan; `tsc --noEmit` sin errores |

34 capturas en `docs/capturas-refinamiento-2026-12-03/`, cuatro de ellas del
pago total (`A5` a `A8`). Las 7 del recorrido
anterior, con las preguntas todavía en el flujo, quedaron en
`_antes-de-apagar-las-preguntas/` dentro de esa misma carpeta: **no se borró
ninguna**, se movieron para que la entrega no muestre dos recorridos distintos
como si los dos estuvieran vigentes.

---

## 4. Lo que está simulado

Nada de esto es una integración. Todo sale de archivos del prototipo.

| Qué | Dónde | Qué pasa cuando exista de verdad |
|---|---|---|
| **Búsqueda de facturas** | `src/app/data/facturas.ts` | Se reemplaza `buscarFacturaDemo` por el endpoint real. La pantalla no se entera |
| **Ubicaciones del mapa** | `src/app/data/lugaresSimulados.ts` | **No es geolocalización ni geocodificación.** Es una lista fija. Qué devuelve cada punto, y si cambia entre buscar un lugar y soltar un pin, lo contesta el proveedor |
| **Fallos de acceso** | `?acceso=credenciales` / `servicio` / `conexion` / `bloqueada` | Los informa el servicio de autenticación. No hay ninguna contraseña escrita en el repositorio |
| **Sesión** | — | No hay autenticación ni token. Nada persiste más allá de la pestaña |
| **Latencia y error de la factura** | `?factura=error` / `cargando` | Los informa la integración |
| **Precios del catálogo** | `src/app/data/catalogo.ts` y `catalogoMipro.ts` | Vienen del catálogo real |
| **Pago** | Todo el checkout | No hay pasarela |

### Los escenarios de dirección

- **Punta Pacífica:** la ubicación trae provincia, distrito, corregimiento y
  barrio. No falta nada.
- **Nuevo Chorrillo:** trae **solo** provincia (Panamá Oeste) y distrito
  (Arraiján). Corregimiento y barrio quedan vacíos y aparece el aviso.
- **Punto en el mapa** (se busca escribiendo "punto"): un pin suelto. Trae la
  zona pero no la calle ni el barrio.

### Los números de factura de la demostración

| Número | Qué muestra |
|---|---|
| `FAC-2025-884512` | Un solo producto (es la compra del aire que está en Mis productos) |
| `FAC-2024-447902` | La lavadora que también está en Mis productos |
| `FAC-2026-100045` | Tres productos, uno no admite garantía por la app |
| `FAC-2026-100046` | Ninguno admite garantía por la app |
| `FAC-2026-100047` | El producto viene con datos incompletos |
| cualquier otro | No se encuentra |

El número se compara sin guiones, espacios ni mayúsculas.

---

## 5. Decisiones pendientes

Están como propuestas. Ninguna se dio por aprobada.

**1. Quién determina que hace falta una inspección.** **Resuelto en el
prototipo, falta confirmarlo con negocio.** La regla es: la necesita el
servicio, no el cliente ni una pregunta. Los 61 artículos que el PIM marca
`obligatoria` o `depende` se contratan como inspección y se paga la visita
primero; los 267 marcados `nunca` se compran como servicio. No hay selector
libre y no hay caso intermedio.

Lo que queda por confirmar, y es de negocio:

- **Que los 39 artículos marcados `depende` de verdad requieran inspección
  siempre.** Esa marca venía de un cuestionario que ya no se usa. Si para
  alguno de los 39 la inspección no corresponde, hay que pasarlo a `nunca` en
  el PIM: la app lo refleja sin tocar código.
- **Qué pasa cuando el técnico llega y no hacía falta inspección.** Hoy el
  cliente ya pagó los $20 y se descuentan de la cotización si la acepta. Si no
  la acepta, queda pagada una visita que no necesitaba. Falta la regla.
- **Si el costo de la inspección es siempre $20.** Mientras el negocio no
  cargue el monto por SKU, se aplica el general (sección 5, punto 4).

En la reunión se propuso que el cliente pudiera elegir entre inspección y
servicio básico, y se cuestionó que esa elección debería depender del
especialista. Esta regla toma la segunda postura: la decisión no es del
cliente. Para Producto y Operaciones.

**2. Qué pasa con un pago total cuando la cotización sale distinta.** Es la
pregunta que abre la opción nueva, y no tiene respuesta todavía. El cliente que
elige pago total paga hoy "Desde $120", que es un monto de referencia. Si la
inspección cotiza $180, falta la regla: se le cobra la diferencia, se le pide
que acepte el nuevo monto, o el pago total queda tomado como un anticipo. Y si
cotiza $90, falta saber si se devuelve la diferencia o queda a favor. **La app
hoy solo avisa que el monto puede ajustarse** (`pagoTotalAviso`), que es lo
máximo que se puede prometer sin esa definición. Para Producto y Finanzas.

**Y el nombre.** "Pago básico" se puede leer como un servicio más chico, y no lo
es: las dos opciones contratan el mismo servicio y agendan la misma visita, lo
único que cambia es cuándo se cobra. Las alternativas que se consideraron son
"Pagar solo la inspección" y "Pagar todo ahora", que dicen qué hace cada una
pero son más largas para una tarjeta. Queda para validar con Producto.

**3. Más de la mitad del catálogo no tiene precio.** 186 de los 328 artículos del
PIM no traen monto, así que caen en el precio base referencial de $99. Se ve
clarísimo en fumigación: tres servicios que se diferencian solo por los metros
cuadrados (hasta 200 m², 201 a 399 m², 400 m² o más) muestran los tres
"Desde $99". El rótulo ahora dice "precio estimado", pero el número no es del
servicio. **Hace falta el dato real del PIM**, o la decisión de no mostrar precio
cuando no hay.

**4. Qué servicios tienen precio cerrado.** Hay un solo SKU marcado
(`mantenimiento-aire`, $45) para poder mostrar la diferencia entre "$45" y
"Desde $45". El PIM no trae el dato: lo marca a mano el servicio enriquecido.
Cargarlo SKU por SKU es decisión de negocio.

**5. "Cantidad de equipos" en un recorrido de inspección.** La pregunta sigue
apareciendo y no afecta el monto, porque el monto es el de la inspección. Hay que
decidir si en ese recorrido sirve para algo (dimensionar la visita) o si no
corresponde mostrarla.

**6. Que los detalles de la ubicación sean opcionales es una PROPUESTA.** Los
once campos de dirección eran todos obligatorios por decisión cerrada. En la
reunión se discutió pero no quedó confirmado como regla operativa. No se tocó
ninguna validación de backend. Si Producto dice que es obligatorio, se revierte
en `logic/solicitudServicio.ts` y en el `Campo`.

**7. El copy de "cuenta bloqueada" es una PROPUESTA.** El refinamiento pidió el
estado pero no dio el texto, y falta saber cuánto dura el bloqueo para poder
decirlo.

**8. La validación de propiedad de la factura.** Con el número solo, cualquiera
que lo tenga ve qué compró otra persona. Hace falta una regla (cuenta, documento,
teléfono del ticket) y **la define negocio**. Es la decisión que bloquea la
integración.

**9. Qué productos de una factura admiten garantía por la app**, y **cuánto
tiempo atrás se puede consultar.**

**10. Qué devuelve el proveedor de mapas**, en especial distrito y corregimiento,
y si cambia entre búsqueda de lugar y pin suelto. Hay que investigarlo; el modelo
ya distingue los dos orígenes para poder probarlo.

**11. La pérdida de sesión al cambiar de app.** No se reprodujo y no hay código
que la cause. Hace falta dispositivo, versión de la app y del sistema.

**12. Mostrarle al usuario sus compras** en lugar de pedirle el número de factura
queda como evolución pendiente: necesita la misma integración más la validación
de propiedad.

**13. Pendiente de rondas anteriores:** el vocabulario del stepper, "Cita
programada" y "Por programar" contra "Por coordinar".

**14. Fotos del catálogo.** El SKU de aire acondicionado muestra la foto de su
subcategoría ("Instalación de línea blanca"), que es una lavadora. Las fotos se
definen por subcategoría y faltan las de varios SKUs.

---

## 6. Dependencias técnicas

| Dependencia | Para qué | Quién |
|---|---|---|
| **Endpoint de facturación** de Cochez y de Novey (son dos sistemas) | La búsqueda por número de factura | Desarrollo y negocio |
| **Regla de validación de propiedad** de la factura | Lo mismo, y es lo que la bloquea | Negocio |
| **Catálogo real** con precios, costo de evaluación y qué exige inspección | Que el monto que se muestra y se cobra sea el verdadero | Negocio |
| **Proveedor de mapa y geocodificación** | Que la precarga de dirección deje de ser una lista fija | Desarrollo |
| **Autenticación real** con códigos de error distinguibles, incluido el bloqueo | Los cuatro mensajes de acceso | Desarrollo |
| **Política de sesión**: expiración, renovación y segundo plano por sistema | El caso reportado de pérdida de sesión | Desarrollo |
| **Pasarela de pago** (y Yappy, y cuotas CMF) | El checkout | Negocio y desarrollo |
| **Listas reales** de comercios, marcas y tipos de producto | La precarga y el formulario de garantía | Negocio |
| Licencia y hosting de **Helvetica Neue LT Std** | Tipografía de interfaz | Negocio |
| **Xcode completo** en la máquina de diseño (gratis en la Mac App Store), más `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer` | Probar el teclado y los gestos en el simulador de iPhone de verdad, en vez de reproducir el mecanismo en Chrome | Diseño |

---

## 7. Recorrido de demostración

Cuatro tramos cortos. Cada uno muestra una cosa y se entiende sin explicación
previa. Todos arrancan en https://app-mipro-refinamiento-diciembre.vercel.app

### A · La inspección se compra primero (5 minutos)

Es el tramo central: en cada pantalla se lee qué se contrata y cuánto se paga
hoy. La regla a mostrar es una sola, **si el servicio necesita inspección, la
inspección es lo que se compra**, y se ve igual en los dos caminos.

1. **Servicios → Instalación → Instalación de línea blanca.** En el listado,
   los servicios que necesitan inspección lo dicen en el badge: **"Requiere
   inspección"**.
2. Abrir **Aire acondicionado de 9,000 - 12,000 BTU**, que es el caso de la
   reunión. El precio dice "PRECIO ESTIMADO DEL SERVICIO · Desde $120" y el
   bloque "Importante" dice que el servicio comienza con una inspección, que
   cuesta $20, y que **lo que se agenda y se paga en este recorrido es la
   inspección**. El CTA dice **"Agendar cita"**: la cita es la misma con las
   dos formas de pago, y cuál se cobra ya se eligió arriba.
3. **Antes de tocar el CTA, mostrar el bloque "CÓMO QUIERES PAGAR".** Viene
   elegido **Pago básico, $20**: se paga solo la inspección y el servicio se
   cotiza después. Debajo, el aviso en amarillo: **"El precio total del
   servicio puede modificarse. Sale de la inspección, y lo pagas recién cuando
   aceptes la cotización."** Tocar **Pago total, Desde $120** y mostrar las dos
   cosas que cambian solas: el aviso pasa a hablar del ajuste por cotización y
   el CTA pasa a **"Agendar servicio"**. Volver a **Pago básico** para seguir
   el recorrido.
4. Tocar el CTA. El encabezado dice **"Paso 1 de 4 · Configura la inspección"**
   y el concepto, **INSPECCIÓN DE AIRE ACONDICIONADO DE 9,000 - 12,000 BTU**.
   **Acá ya no hay costo**: queda la fila "FORMA DE PAGO ELEGIDA · Pago
   básico" con su **Cambiar**, y **"Cantidad de equipos para revisar"**, que
   es la pregunta de esta etapa. Las tres cifras juntas (**Costo de inspección
   $20 · Precio estimado del servicio Desde $120 · Total a pagar ahora $20**)
   se ven en el resumen, que es donde se revisa antes de confirmar.
5. Seguir hasta el resumen. Mismas tres cifras, el bloque se rotula **LO
   AGENDADO** (no "Servicio", porque lo agendado es la inspección) y abajo
   **QUÉ SIGUE** explica el paso que nadie puede adivinar: la cotización llega
   después de la visita y recién ahí se decide.
6. Ir al pago: **"La inspección"** y **"Total a pagar ahora $20"**, y arriba
   del botón **el mismo aviso de la ficha**, que es lo que pidió la reunión:
   que el precio puede cambiar se dice al elegir y otra vez al pagar. Pagar:
   la confirmación dice **TOTAL PAGADO $20** y **Lo agendado**.

**El pago total, en 40 segundos.** Volver a la ficha del aire, elegir **Pago
total** y recorrer lo mismo: la etapa dice "Configura el servicio", el monto es
**Costo estimado del servicio $120** con la línea **"Incluye la inspección del
lugar, de $20."**, el bloque del resumen se rotula **SERVICIO** y el pago dice
**Total a pagar $120**. La visita es la misma; lo único que cambió es cuándo se
cobra el servicio.

**El otro camino, en 20 segundos.** Abrir **Renovación de baño**
(`/#/catalogo/renovacion-bano`): es un servicio que el PIM ya marcaba como
obligatorio, y se ve exactamente igual, con $20 y "Desde $99" de referencia. La
diferencia entre los dos casos existe en el dato, no en la pantalla.

**Para contrastar.** Repetir con **Mantenimiento de aire acondicionado**: $45
sin "Desde", precio cerrado, sin bloque de inspección, CTA "Agendar servicio" y
el resumen dice "Costo del servicio". Es el recorrido de los 267 artículos que
no necesitan inspección.

Acá es donde conviene abrir el punto 1 de la sección 5: la regla está tomada,
pero **que los 39 artículos marcados "depende" de verdad necesiten inspección
siempre** lo tiene que confirmar negocio, y falta la regla de qué pasa si el
técnico llega y no hacía falta. Y el punto 2: **qué pasa con un pago total
cuando la cotización sale más alta**, que es la pregunta que abre la opción
nueva.

### B · Navegación y vuelta (1 minuto)

Servicios → Fumigación → Fumigación residencial → una ficha, y volver con la
flecha en cada nivel. Mostrar que la URL lleva la categoría y la subcategoría, y
que al volver el listado está donde estaba.

Acá conviene abrir el punto 3 de la sección 5: los tres servicios de fumigación
se diferencian por metros cuadrados y los tres dicen "Desde $99".

### C · Dirección y acceso (2 minutos)

1. **Agregar dirección**, buscar **Punta Pacífica**: se llenan los cuatro campos
   de zona, no aparece ningún aviso.
2. Sin salir, buscar **Nuevo Chorrillo**: corregimiento y barrio quedan
   **vacíos**, no con los datos de Punta Pacífica, y aparece **Completa los datos
   que faltan de tu dirección**.
3. Buscar **punto**: un pin suelto, que trae la zona pero no la calle.
4. Mostrar **Detalles adicionales de la ubicación**, marcado Opcional, y guardar
   sin llenarlo. Aclarar que la opcionalidad es una propuesta a validar.
5. Acceso: abrir `/#/login?acceso=credenciales` y tocar Iniciar sesión. Después
   `?acceso=servicio` y `?acceso=bloqueada`: tres mensajes distintos, y solo el
   primero marca los campos.

### D · Garantía (3 minutos)

1. **Productos → Solicitar garantía** en el aire acondicionado: el paso 1 llega
   con producto, SKU, comercio, fecha y número de factura.
2. Tocar **Buscar los datos de esta compra**: completa el modelo, que era el
   único que faltaba.
3. Volver a empezar desde **Garantía** y escribir **FAC-2026-100045**: aparece
   "Compra en Novey, 14 nov. 2026" y hay que elegir entre dos productos, con la
   nota de que hay uno más por el que no se pide garantía desde la app.
4. Probar **FAC-2026-100047**: se precarga el código y la descripción, y marca,
   tipo y modelo quedan **vacíos** con su error cada uno. La app no completa con
   algo parecido.
5. Cerrar con **FAC-0000-000000** (no se encuentra), **FAC-2026-100046** (existe,
   pero por nada de esa factura se pide garantía acá) y `?factura=error` con
   **Volver a intentar**.

### Lo que conviene decir al abrir la demo

- Es un prototipo: no hay backend, ni autenticación, ni pasarela, ni acceso a
  facturas de nadie. Los datos son ficticios.
- La precarga por factura es una **exploración de la interacción**. Lo que falta
  para que exista está en la sección 6.
- La precarga de la dirección **no es geolocalización**.
- Las dos decisiones que conviene cerrar en esta reunión: **si los 39 artículos
  marcados "depende" de verdad necesitan inspección siempre** (la app ya los
  trata así, y es un dato del PIM, no código) y **la validación de propiedad de
  la factura**. La tercera, que también es de datos: **los precios que faltan en
  el PIM**.
