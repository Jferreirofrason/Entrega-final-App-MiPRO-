# CLAUDE.md — Traspaso del proyecto MiPRO app

Documento de traspaso. Si sos un Claude que abre este repositorio por primera vez, leé esto completo antes de tocar nada. Está escrito el **28 de septiembre de 2026**.

**Regla base:** cuando este documento y el código no coincidan, manda el código. Si encontrás una diferencia, corregila acá y avisá.

**Segunda regla, sobre los datos que caducan.** La sección 2 es una **foto de un momento**, no un estado permanente: el deployment de Vercel, los commits sin pushear, el PR abierto y lo que sirve cada link cambian sin que este archivo se entere. Cada dato de ahí lleva su fecha y hora de comprobación y el comando con el que se comprobó. **Antes de apoyarte en cualquiera de esos datos, volvé a verificarlo.** Lo mismo vale para los conteos de la sección 10 y para las pruebas: se miden corriendo los comandos, no leyendo este archivo.

---

## 1. Qué es el proyecto

App móvil de **MiPRO**, la marca de servicios para el hogar de **Cochez y Cía.** (Panamá). Es el prototipo de producto con el que el equipo valida el alcance del MVP con negocio y con desarrollo.

Dos cosas que la app resuelve para el cliente final:

1. **Contratar un servicio para el hogar**: buscar en el catálogo, configurar, elegir dirección y fecha, y enviar la solicitud. MiPRO coordina y cotiza después, fuera de la app.
2. **Pedir ayuda por garantía** sobre un producto comprado en Cochez o Novey: cargar el comprobante y el producto, describir la falla, confirmar contacto y dirección, y seguir el caso.

**Objetivo del prototipo:** que se pueda recorrer completo, con datos creíbles, para cerrar decisiones de producto y entregarle a desarrollo una referencia sin ambigüedades. **No es una app productiva**: no hay backend, no hay autenticación real y ningún dato persiste más allá de la pestaña.

Quien trabaja en esto es **Julieta Ferreiro**, Product Designer. El interlocutor del proyecto es el equipo de Cochez.

---

## 2. Estado actual

⚠️ **Todo lo de esta sección se comprobó el 28 de septiembre de 2026 a las 10:56 (UTC−3) y puede haber cambiado.** Debajo de cada bloque está el comando para volver a verificarlo.

### Lo estable

| | |
|---|---|
| **Repositorio** | `Jferreirofrason/AppMiPRO` (privado) |
| **Proyecto en Vercel** | `app-mipro-app`, cuenta `jferreiro-3430s-projects` |
| **App publicada** | https://app-mipro-app.vercel.app |

### La foto del 28 de septiembre de 2026, 10:56 UTC−3

| | Comprobado |
|---|---|
| Rama de trabajo | `docs/handoff-diseno` |
| Árbol de trabajo | sin cambios, salvo este `CLAUDE.md` |
| Deployment en producción | `app-mipro-19f8nkjx4`, `dpl_DdczEaAtH3yJHyificb25Sh4kEFs`, creado el 22 de septiembre, estado Ready |
| PR abierto | [#2](https://github.com/Jferreirofrason/AppMiPRO/pull/2), `docs/handoff-diseno` a `main`, mergeable, con dos commits: `3f49c3e` y `7347117` |
| Pruebas | 188, todas pasan |
| Tipos | `tsc --noEmit` sin errores |

```bash
git status --short && git branch --show-current
git log --oneline origin/docs/handoff-diseno..HEAD    # commits sin pushear de esta rama
git log --oneline origin/main..main                    # commits locales de main
gh pr view 2 --json number,state,mergeable,commits
vercel inspect https://app-mipro-app.vercel.app        # cuál deployment sirve producción
npm run lint && npm test
```

### Commits sin pushear, al 28 de septiembre de 2026

⚠️ **Dos commits en `docs/handoff-diseno` que no están en el remoto:** `db3575f` (espaciado del Home) y `8c2e536` (handoff al día). El PR #2 **no los incluye**: quedó armado con los dos anteriores. Julieta todavía no decidió si estos dos se suman a ese PR o van en otro.

⚠️ **Un commit en `main` local que no está en `origin/main`:** `3f49c3e` (ajustes de copy). Ojo con la lectura: ese commit **sí está en el remoto**, en `origin/docs/handoff-diseno`, porque forma parte del PR #2. Le falta llegar a `origin/main`, y llega cuando el PR se mergee.

**No pushear, mergear, rebasear ni deployar sin preguntarle a Julieta.**

### Producción y `main` no están alineados

⚠️ Al 28 de septiembre, **lo que está publicado es más nuevo que lo que está en `main`**. Los deploys se hacen con la CLI desde una copia local, no desde Git, así que producción ya tiene el espaciado del Home y `main` todavía no. Para saber qué hay realmente publicado, `vercel inspect` y medir contra la app, no mirar `main`.

### Los dos links de Vercel no son lo mismo

Comprobado el 28 de septiembre de 2026: los dos responden HTTP 200 pero **sirven bundles distintos**, así que son deployments distintos.

- **https://app-mipro-app.vercel.app** es el bueno, el que se le pasa a cualquiera. Servía `index-B5BJGU3d.js`.
- **https://app-mipro.vercel.app** es **otro proyecto de Vercel con un build más viejo**. Servía `index-Dfjkzroi.js`. No lo uses como referencia ni lo deployes sin preguntar.

Para volver a distinguirlos, comparar el bundle que sirve cada uno:

```bash
for u in https://app-mipro-app.vercel.app https://app-mipro.vercel.app; do
  printf "%s -> %s\n" "$u" "$(curl -s $u/ | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -1)"
done
```

El handoff publicado se sirve desde producción en `/docs/mipro-design-handoff.html`, que respondía 200. Ojo: **eso no sale del repo**, se copia a `public/docs/` en la copia de deploy. Ver la sección 14.

---

## 3. Qué ya está terminado

**Los dos flujos completos, recorribles de punta a punta.**

- Agendar un servicio: catálogo, ficha, revisión del lugar, configuración, dirección, fecha, resumen y confirmación.
- Solicitar ayuda por garantía: cuatro pasos más la confirmación, con alta de dirección incluida.

**Las 21 pantallas** que documenta el handoff, con sus estados de carga, error y vacío.

**El vocabulario de estados unificado.** Estados de cita en `src/app/logic/estadosCita.ts` y estados de caso de garantía en `src/app/logic/reclamos.ts`, cada uno con una sola función que decide color e ícono (`src/app/utils/statusConfig.ts`).

**El formulario de dirección, uno solo para los dos flujos.** Antes había dos, uno de once campos y otro de cuatro.

**La marca de campo obligatorio, `Obligatorio*`, aplicada en los flujos** de servicio, garantía y producto.

**La pantalla de Notificaciones rediseñada** como registro continuo, sin cards.

**El ritmo vertical del Home** con la escala de 8, 16, 24 y 32, sin un solo margen manual.

**El handoff de diseño**: `docs/mipro-design-handoff.md`, 11 secciones, con las 21 capturas y los 32 pendientes numerados. Se publica en HTML y PDF con `sh docs/pdf.sh` y queda accesible en `/docs/mipro-design-handoff.html` de la app.

**Un paquete de entrega** en `~/Downloads/Entrega final — App MiPRO` (fuera del repo): el proyecto en ZIP, los 80 íconos que usa la app en SVG, las imágenes con su inventario, un README y un manifest con hashes. ⚠️ Ese paquete quedó armado **antes** del ajuste de espaciado del Home, así que está una versión atrás.

---

## 4. Qué se estaba trabajando

Lo último cerrado fue el **espaciado vertical del Home** (commit `db3575f`), en dos rondas que hay que entender juntas porque la segunda revirtió parte de la primera:

1. **Primera ronda:** igualar el alto del encabezado de las secciones. Se agregó una segunda línea reservada de 19px para que "Mis servicios" y "Servicios para tu hogar" midieran lo mismo.
2. **Segunda ronda:** hacer el Home más compacto, sin espacios vacíos ni márgenes manuales. **Esto sacó la reserva de la primera ronda**, porque era espacio vacío empujando contenido.

**El resultado vigente es el de la segunda ronda.** Los encabezados de sección **ya no miden lo mismo** entre sí, y eso es deliberado: cada uno mide lo que su contenido necesita. Si alguien pide "igualar los encabezados", hay que recordarle que eso choca con la regla de no dejar espacios vacíos.

No hay nada a medio hacer en el código. El árbol está limpio.

---

## 5. Qué queda pendiente

El detalle completo son **32 puntos numerados en la sección 10.7 de `docs/mipro-design-handoff.md`**, cada uno con el archivo donde vive. Los que más pesan:

### Huecos de interfaz

- **`/productos` no tiene ningún acceso en la app.** Las tres rutas (`/productos`, `/productos/agregar`, `/productos/:id`) están implementadas y solo se llega escribiendo la URL. Ni Perfil, ni Home, ni Garantía llevan ahí.
- **Provincia, distrito y corregimiento son texto libre** en el formulario de dirección, aunque el proyecto ya tenga `SelectorBuscable` y datos geográficos.
- **La vista de una categoría del catálogo no tiene ruta propia**: es estado interno de `CatalogoServicios.tsx`, así que no se comparte por link ni se entra directo.
- **La marca `Obligatorio*` no llega** a "Enviar sugerencia" ni a las cuatro pantallas de acceso, que también tienen campos obligatorios.
- **"Mis productos" usa un lenguaje visual propio** que no aparece en el resto de la app: chips con forma de píldora y categoría en azul.

### Decisiones de producto abiertas

- El **catálogo de estados de caso** de garantía hay que cerrarlo con el backoffice y confirmar quién los emite.
- **`"En pausa"`** existe en `statusConfig.ts` pero no está mapeado en `EQUIVALENCIAS` de `estadosCita.ts`, porque no está definido qué significa para el cliente.
- Cuándo se considera confirmado el plan de visitas (`totalVisitasConfirmado`), que es lo que habilita "Próxima visita".
- **"Técnico en camino"** no lo emite el modelo: hoy sale solo de un fixture.
- **El límite de caracteres** de notas y de sugerencias sigue sin definir, por decisión expresa de Julieta. No lo cierres por tu cuenta.
- El **intervalo del carrusel** de promociones (5000 ms, marcado provisional) y el mapeo de promoción a servicio, pendiente del Product Owner.
- Elegir entre **"visita" y "cita"**, que hoy se usan como sinónimos parciales.
- La **taxonomía de problemas** de garantía es una propuesta, no la lista productiva. Hay que validarla con operaciones.
- Qué hacen **"Cancelar solicitud"** y **"Agregar fotos"**: hoy la primera abre el canal de contacto y la segunda no abre selector de archivos.

### Dependencias externas que faltan

- Licencia y hosting de **Helvetica Neue LT Std**.
- **Fotos reales del catálogo** (las actuales son de Unsplash, de demostración) y el catálogo real de servicios.
- Listas reales de comercios, marcas y tipos de producto.
- **Proveedor de mapa y geocodificación**.
- Texto legal definitivo de Términos y Privacidad.
- **Backend, autenticación real y notificaciones push.**

### Alcance no cubierto

- No hay diseño de tablet ni de escritorio.
- No hay modo oscuro.
- No se probó con el tamaño de letra del sistema aumentado.

---

## 6. Decisiones de producto ya tomadas

Estas están cerradas. No las reabras sin preguntar.

| Decisión | Por qué |
|---|---|
| **El precio siempre se presenta como `Desde $N`**, nunca como monto cerrado | El precio final depende de la visita. Vive en `presentarPrecio()` |
| **La visita de evaluación no se suma al estimado** | Se paga antes y se descuenta de la cotización si se acepta. Se muestra aparte, con esa aclaración |
| **El pago se coordina fuera de la app** | No hay pasarela ni monto a pagar. Un agente contacta |
| **La app no confirma la cita**, solo toma la preferencia | "Un agente de MiPRO se contactará contigo para confirmar la fecha y el horario" |
| **La app no promete cobertura de garantía** | Dice que va a revisar si está cubierto |
| **Los once campos de dirección son obligatorios** | Con uno faltando la dirección puede no alcanzar para llegar, y la app no tiene cómo pedirlo después |
| **"Número de serie" es el único campo opcional de garantía** | Es el dato más difícil de encontrar; exigirlo dejaría a alguien sin poder pedir su garantía |
| **El contacto alternativo es el único bloque opcional del flujo** | — |
| **Cancelar no cancela**: abre el canal de contacto | No se definió la cancelación autogestionada |
| **Mis productos existe pero sin acceso** | Se construyó y quedó sin entrada; ver pendientes |
| **La app nunca le dice al cliente que falta contenido del negocio** | Los flags `imagenProvisional` y `descripcionProvisional` son marcas internas y **no se renderizan nunca** |
| **El vocabulario del cliente es cita, visita, servicio, reclamo, caso, solicitud, técnico** | Nunca turno, ticket, orden, operario ni handyman |

---

## 7. Decisiones UX/UI y criterios de diseño

### El sistema visual

**`src/styles/theme.css` es la fuente de verdad de los tokens.** Nunca se escribe un color a mano: todo con `var(--token)`.

- **Amarillo de marca `#FFEE00` y negro `#000000`.** **Prohibido el naranja**: todo destaque va en amarillo.
- **El amarillo no se usa como color de texto sobre blanco** (no da contraste). Para eso está el oro oscuro `#8A7A00`, que está hardcodeado en `statusConfig.ts` y en dos avisos, y es un pendiente de tokenizar.
- **Bebas Neue** para títulos, siempre en caja alta con `letter-spacing: 1px`. **Helvetica Neue LT Std** para interfaz y cuerpo.
- Radio base 8. Inputs de **44px de alto**, radio 8, borde 1px `--gray-20`.
- Toda zona tocable, **mínimo 44px**.

### Criterios que se aplicaron y conviene mantener

**El color nunca comunica solo.** Cada estado lleva ícono y texto. El tab activo suma peso tipográfico al color.

**Validación al enviar, no botón deshabilitado.** El CTA está siempre activo; al tocarlo se valida y aparece el primer error con `role="alert"`, en lenguaje claro, nunca "campo inválido". `disabled` se reserva para el envío en curso.

**No se muestra un rótulo con su valor vacío.** `debeMostrarFecha()` y `debeMostrarTecnico()` deciden qué metadato aparece.

**Estado antes que fecha.** Se lee `"Cita confirmada · 12 de marzo"`, no al revés.

**Las cards de un listado miden todas lo mismo**, con filas de alto fijo. Las imágenes de un listado, el mismo tamaño exacto.

**El isotipo de la mano nunca va oscuro.** Palma blanca, rayos amarillos. El color **no es un parámetro** del componente, a propósito: ya pasó una vez que una de las cuatro pantallas lo pintó de negro y desapareció contra el fondo.

**Espaciado del Home: solo 8, 16, 24 y 32**, siempre con `gap` de flex. **Nada de márgenes manuales, espacios vacíos ni `min-height` para empujar contenido.** Los bordes que piden otra distancia se resuelven agrupando, no con márgenes propios de cada sección. Las quince distancias están medidas en la sección 9.5 del handoff.

**El contenido scrollea por detrás de la barra inferior**, con 16px de padding abajo sumados al alto de la barra que reserva `Layout`. **Está prohibido el espacio muerto antes de la barra.**

### Cómo se escribe el copy

- Español **neutro**, tuteo, con el léxico del mercado de Panamá. Sin localismos argentinos.
- Tono directo. Nada poético, ni metáforas, ni diminutivos.
- **Nunca usar el guion largo, ni las comillas angulares, ni la flecha en texto visible.** Coma o punto.
- Los mensajes de error en lenguaje claro y en primera persona del plural: `"Falta elegir la dirección."`, no "campo requerido".

---

## 8. Flujos principales

### Agendar un servicio

```
Home o tab Servicios
  /catalogo                       9 categorías, o buscador
  /catalogo/:id                   ficha: qué incluye, Desde $N, aviso de inspección
  /catalogo/:id/revisar-lugar     solo si el servicio lo necesita
  /catalogo/:id/configurar        paso 1 de 4: cantidad, fotos y notas opcionales
  /catalogo/:id/direccion         paso 2, con alta de dirección aparte
  /catalogo/:id/fecha             paso 3: día y franja preferidos
  /catalogo/:id/resumen           paso 4: revisar y confirmar
  /solicitud-enviada?id=...       confirmación
```

Después se sigue en `/proyectos` (Mis servicios) y `/servicios/:id` (detalle con sus visitas).

### Pedir ayuda por garantía

```
Home o tab Garantía
  /garantia                       hub: iniciar, más los casos en curso y finalizados
  /garantia/producto              paso 1: compra y producto
  /garantia/problema              paso 2: qué está pasando, taxonomía cerrada
  /garantia/revisar               paso 3: contacto y dirección
  /garantia/confirmar             paso 4: revisar y enviar
  /garantia/enviada               confirmación
```

Después se sigue en `/reclamos/:id`.

### Los dos flujos guardan borrador

Volver atrás **no pierde** lo cargado (`logic/solicitudServicio.ts` y `logic/solicitudGarantia.ts`, en `sessionStorage`). Después de confirmar se navega con `replace: true` para que el botón de volver no regrese al formulario. Al recargar la pestaña se pierde todo: no hay backend.

---

## 9. Arquitectura y tecnologías

| | |
|---|---|
| Framework | React 18.3.1 |
| Build | Vite 6.3.5 |
| Lenguaje | TypeScript 6 |
| Estilos | Tailwind CSS 4.1.12 más tokens propios en `src/styles/theme.css` |
| Ruteo | react-router 7.13.0 con **`createHashRouter`** |
| Componentes base | Radix UI, con las primitivas de shadcn en `src/app/components/ui/` |
| Íconos | **lucide-react 0.487.0, la única librería de íconos** |
| Paquetes | npm, con `package-lock.json` |
| Pruebas | el runner de Node, `node --test pruebas/*.test.ts` |

**No es Next.js.** Es una SPA de Vite que se sirve como estático.

**Todas las URL llevan `#`**: `https://app-mipro-app.vercel.app/#/garantia`. Se eligió hash para que el hosting estático no necesite reescrituras, y por eso no hay `vercel.json`.

**El proyecto nació en Figma Make.** De ahí quedan el `name` del `package.json` (`@figma/my-make-file`), el `README.md` original, `metadata.json`, la carpeta `src/imports/` y el volcado completo de primitivas de shadcn en `src/app/components/ui/`, de las que la app usa once.

**El shell tiene dos modos** (`src/app/App.tsx` y `src/styles/index.css`): fluido por defecto, y a partir de `min-width: 640px` y `min-height: 520px` un marco de teléfono fijo de 393 × 852. El umbral de alto es 520 y no 700 a propósito: con 700 una ventana de laptop de 1280×650 quedaba sin marco y la app se veía estirada de borde a borde. Y se usa `100dvh`, no `100vh`, para que la barra del navegador no descentre el marco.

---

## 10. Estructura del proyecto

```
src/
├── main.tsx                    punto de entrada
├── styles/
│   ├── theme.css               TOKENS, la fuente de verdad del sistema visual
│   ├── fonts.css               carga de Bebas Neue y Helvetica Neue LT Std
│   ├── index.css               movimiento reducido y el marco de teléfono
│   └── tailwind.css
├── app/
│   ├── App.tsx                 shell, ErrorBoundary y los dos modos responsive
│   ├── routes.tsx              LAS 34 RUTAS, createHashRouter
│   ├── components/             33 componentes propios
│   │   ├── Layout.tsx          contenedor, scroll y rutas sin barra inferior
│   │   ├── TabBar.tsx          barra inferior y su alto exportado
│   │   ├── ManoMiPRO.tsx       el isotipo
│   │   ├── LegalSheet.tsx      Términos y Privacidad, con el texto embebido
│   │   ├── agendar/            encabezado de etapas, dirección, mapa simulado
│   │   ├── garantia/           Campo, SelectorBuscable, AyudaSheet, ReciboAyuda
│   │   ├── home/               secciones del Home y el encabezado de sección
│   │   ├── reclamos/           cards de reclamo e historial de citas
│   │   ├── servicios/          cards de servicio, desglose de costo, contacto
│   │   ├── figma/              ImageWithFallback
│   │   └── ui/                 46 primitivas de shadcn; la app usa 11
│   ├── data/                   18 archivos de fixtures y escenarios de QA
│   ├── logic/                  16 archivos: TODA la regla de negocio visible
│   ├── i18n/                   strings.ts (464 claves) y estados.ts
│   ├── lib/                    campoVisibleConTeclado.ts y navegacion.ts
│   ├── pages/                  38 pantallas
│   └── utils/statusConfig.ts   color e ícono de cada estado
├── imports/                    restos de Figma Make: paths SVG y logos
├── assets/                     dos PNG que la app no usa
└── services/mapsService.ts     sin uso, ver integraciones
docs/                           el handoff de diseño, sus capturas y scripts
guidelines/Guidelines.md        el sistema de diseño documentado, ver contradicciones
pruebas/                        16 archivos, 188 pruebas de la lógica
```

De **117 componentes y páginas, 74 se alcanzan** desde `src/main.tsx`. Los otros 43 son 8 componentes y páginas reemplazados y 35 primitivas de shadcn que nadie importa. **No los borres**: está anotado como pendiente y es decisión de Julieta.

---

## 11. Componentes y archivos clave

Si tenés que entender o cambiar algo, empezá por acá.

| Tema | Archivo |
|---|---|
| **Tokens de color, tipografía, radios, sombras** | `src/styles/theme.css` |
| **Rutas** | `src/app/routes.tsx` |
| Contenedor, scroll y rutas sin barra | `src/app/components/Layout.tsx` |
| Barra inferior y su alto (`TABBAR_HEIGHT`) | `src/app/components/TabBar.tsx` |
| **Campos, marca de obligatorio y `estiloInput`** | `src/app/components/garantia/Campo.tsx` |
| Formulario de dirección, único para los dos flujos | `src/app/components/agendar/FormularioDireccion.tsx` |
| Selector predictivo con detección de colisión | `src/app/components/garantia/SelectorBuscable.tsx` |
| **Encabezado de sección y el ritmo del Home** | `src/app/components/home/TituloSeccion.tsx` |
| Isotipo | `src/app/components/ManoMiPRO.tsx` |
| **Color e ícono de cada estado** | `src/app/utils/statusConfig.ts` |
| Vocabulario de estados de cita | `src/app/logic/estadosCita.ts` |
| Estados de caso de garantía | `src/app/logic/reclamos.ts` |
| Precio y aviso de inspección | `src/app/logic/catalogo.ts` |
| Etapas, totales y validación del agendamiento | `src/app/logic/solicitudServicio.ts` |
| Pasos, taxonomía y validación de garantía | `src/app/logic/solicitudGarantia.ts` |
| Formato de fechas y horas | `src/app/logic/fechas.ts` |
| Tab activo derivado de la ruta | `src/app/logic/tabs.ts` |
| **Textos de interfaz** | `src/app/i18n/strings.ts` |
| Presentación de estados | `src/app/i18n/estados.ts` |
| Campo visible cuando aparece el teclado | `src/app/lib/campoVisibleConTeclado.ts` |
| Fixtures y escenarios de QA | `src/app/data/` |

---

## 12. Convenciones

**Todo se nombra en castellano**: archivos, componentes, funciones, variables, constantes. `TituloSeccion`, `estiloInput`, `ALTO_FILA_TITULO`. Las excepciones son los restos de Figma Make (`ImageWithFallback`, `src/imports/`, `components/ui/`) y la ruta `/proyectos`.

**Los comentarios explican el por qué, no el qué.** El código tiene comentarios largos donde hubo una decisión o un error que ya se pagó una vez. **No los borres al editar**: son la memoria del proyecto. Si cambiás la decisión, actualizá el comentario.

**La lógica de negocio va en `src/app/logic/`,** no en los componentes. Cada regla vive en un solo lugar y tiene pruebas.

**Los textos van en `src/app/i18n/strings.ts`.** ⚠️ **Contradicción con el código:** 15 pantallas **no** lo usan y tienen el texto escrito adentro (`AgregarProducto`, `Configuracion`, `EmptyHome`, `ForgotPassword`, `Login`, `NotFound`, `Perfil`, `ProductoDetalle`, `Productos`, `ProyectoDetalle`, `ReclamoGarantia`, `Signup`, `Soporte`, `Sugerencias`, `Welcome`), más el texto legal embebido en `LegalSheet.tsx`. Un cambio de copy se hace en dos lugares distintos según la pantalla. Está anotado como pendiente.

**Los estilos van en línea con `var(--token)`**, no con clases de color de Tailwind. Tailwind se usa para layout (`flex`, `gap`, `px-6`).

**Auto layout con `gap`.** Sin márgenes manuales para separar bloques.

**Las pruebas cubren la lógica, no la interfaz.** Si agregás una regla en `logic/`, agregá su prueba en `pruebas/`.

**Los commits se escriben en castellano**, contando qué cambió y por qué, no solo qué archivos se tocaron. Mirá `git log` para el tono.

---

## 13. Integraciones, APIs y servicios

**No hay backend. Ninguno.** Todo sale de fixtures.

| Qué | Dónde | Estado |
|---|---|---|
| Datos de la app | `src/app/data/` | Fixtures. Ninguno es productivo |
| Estado de sesión | `sessionStorage` | Se pierde al recargar |
| Fotos de servicios, promociones y avatar | URLs de **Unsplash** en los fixtures | Remotas, de demostración. Una devuelve 404 |
| Mapa del alta de dirección | `src/app/data/lugaresSimulados.ts` | **Es un dibujo, no un mapa** |
| WhatsApp y teléfono de contacto | `components/servicios/ContactarMiPRO.tsx` | Links reales |
| Google GenAI | `src/services/mapsService.ts` | **Ningún componente lo importa.** Código sin uso |

### Claves de entorno

La app **funciona sin ninguna variable de entorno**. La única referencia en todo el código es `src/services/mapsService.ts`, que lee `VITE_GEMINI_API_KEY` o `GEMINI_API_KEY` para buscar direcciones con el SDK de Google. Sin clave devuelve una lista vacía y no rompe nada, y además ese servicio no se usa.

**El repositorio no tiene `.env` ni `.env.example`, y no debe tenerlos con valores reales.** Si algún día se usa esa búsqueda, la variable va en un `.env` local, nunca commiteada.

### Claves en `sessionStorage`

| Clave | Qué guarda |
|---|---|
| borrador de solicitud de servicio | `logic/solicitudServicio.ts` |
| borrador de solicitud de garantía | `logic/solicitudGarantia.ts` |
| direcciones agregadas en la sesión | `data/direcciones.ts` |
| `mipro-reclamos-sesion` | reclamos creados en la sesión |
| calificaciones enviadas | `data/calificaciones.ts` |

---

## 14. Cómo levantar el proyecto

Node 20 o más. Probado con 24.14.1.

```bash
npm install
npm run dev      # Vite, por defecto en 5173
```

Hay un `.claude/launch.json` que levanta el dev server en el **puerto 5199** con `--strictPort`.

```bash
npm run lint     # tsc --noEmit
npm test         # 188 pruebas
npm run build    # vite build --emptyOutDir, deja el estático en dist/
```

### Deploy: hay una trampa importante

El deploy se hace con la CLI de Vercel **desde una copia del proyecto sin la carpeta `.git`**:

```bash
rsync -a --exclude '.git' --exclude 'node_modules' --exclude 'dist' ./ /tmp/deploy/
cd /tmp/deploy && npx vercel --prod
```

**Por qué:** si la carpeta que se deploya contiene `.git`, Vercel la trata como un deploy de Git y **lo bloquea**, porque la cuenta de Vercel (`jferreiro-3430`, plan Hobby) no tiene conectada la cuenta de GitHub. Ponerlo en `.vercelignore` **no alcanza**: Vercel lee los metadatos de Git antes de aplicar los ignores.

Efecto secundario: **cada push a GitHub dispara un deploy de preview que queda bloqueado**. No afecta a producción. Se arregla conectando la cuenta de GitHub en Vercel o desconectando la integración de Git, y es decisión de Julieta.

Los últimos deploys además copian `docs/` dentro de `public/docs/` **en la copia de deploy**, para que el handoff quede accesible en `/docs/mipro-design-handoff.html`. Eso **no está en el repo**: si deployás sin ese paso, `/docs/` desaparece de la app.

### Regenerar el handoff y las capturas

```bash
sh docs/pdf.sh          # Markdown -> HTML -> PDF
node docs/capturar.mjs  # vuelve a tomar las 21 capturas de la app publicada
```

Dos cosas que `capturar.mjs` resuelve y que a mano se rompen: **mide el alto real de cada pantalla** (812 más el scroll que falte; con un alto fijo mayor la app se estira y queda una franja blanca antes de la barra), y **espera a que carguen todas las imágenes** antes de fotografiar, porque con `--screenshot` y `--virtual-time-budget` la foto sale antes y las fotos remotas aparecen como recuadros grises.

---

## 15. Bugs, problemas conocidos y limitaciones

### Contradicciones entre lo documentado y el código

**`guidelines/Guidelines.md` es el prompt original del sistema de diseño de Figma Make y el código se separó de él a propósito en varios puntos. Manda el código.**

| Guidelines dice | El código hace | Comentario |
|---|---|---|
| Gray/3 `#F8F8F8` | `--gray-3: #F6F6F5` | Sin resolver, hay que corregir uno de los dos |
| Error/Red `#E2034D` | `--error-red: #E05263` para errores; `--destructive: #E2034D` **no se usa en ninguna parte** | Dos rojos conviviendo sin criterio escrito |
| Input Height 38px | 44px en `estiloInput` | Deliberado: área táctil mínima |
| Card 343px de ancho, radio 8 | Ancho fluido, radios 12 a 16 | Deliberado |
| Íconos con trazo 2.5 | Conviven 2 y 2.5 según el contexto | Pendiente unificar |

### Otras inconsistencias del código

- ⚠️ **El handoff se equivoca con `--elevation-sm`.** Dice que el token está declarado y no se usa; en realidad lo usan ocho pantallas (`ProductoDetalle`, `Signup`, `ProyectoDetalle`, `Soporte`, `Sugerencias`, `ForgotPassword`, `Perfil`, `Configuracion`). Lo que sí es cierto es que las sombras de las cards y los banners del Home están escritas en línea y no usan el token. Hay que corregir el handoff en su punto 3 de la 10.7 y en la 2.3.
- **El comentario de cabecera de `SeccionPromociones` dice "sin autoavance"** y el componente sí autoavanza. El comentario quedó viejo.
- **El mismo producto se trunca distinto** según la pantalla: una línea en el hub de garantía, sin truncar en el listado de reclamos.
- **La ruta `/proyectos` y los archivos `ProyectoDetalle`/`ProyectosList` dicen "proyecto"**, pero la interfaz dice "Mis servicios".
- **Dos reservas de espacio siguen dentro de las cards**, no en el ritmo de secciones: la fila del técnico del banner negro tiene `min-height: 20px` y un `margin-top: 12px` propios, y las descripciones del carrusel usan `min-height` para que todas las cards midan igual. La segunda es deliberada; la primera habría que revisarla.

### Limitaciones del prototipo

- **Una foto de Unsplash devuelve 404** (`photo-1523413363574-c3c4447df219`): es una de las tres fotos simuladas de "Agregar fotos" en Agregar producto. En la app se ve el recuadro de imagen que no carga.
- **Helvetica Neue LT Std se carga con `local()`.** Si la máquina no la tiene instalada, cae a Arial. No hay archivos de fuente en el repo.
- **Notificaciones locales**: "Marcar todas como leídas" se pierde al recargar.
- **"Agregar fotos" no abre selector de archivos.**
- El bundle pasa 1 MB y Vite avisa. No se hizo code splitting.
- `fix-buttons.cjs` y `restore.cjs` en la raíz son scripts de una sesión vieja de edición masiva de `src/app/pages`. **`restore.cjs` hace `git checkout src/app/pages`, o sea que descarta cambios sin pedir confirmación. No lo corras.**

---

## 16. Decisiones que no deberían cambiarse sin revisarlas primero

1. **El isotipo nunca va oscuro** y su color no es un parámetro del componente. Ya falló una vez.
2. **`Obligatorio*` y `Opcional`** con ese formato exacto: la palabra en minúscula, el asterisco pegado, en rojo, dibujado a 16px y peso 700 aunque la etiqueta sea de 11px. A 11px el glifo casi no se ve; hubo dos correcciones hasta llegar acá.
3. **Los once campos de dirección, obligatorios.** Y un solo formulario para los dos flujos.
4. **El precio siempre `Desde $N`.**
5. **La inspección va aparte del estimado.**
6. **CTA siempre activo, validación al tocarlo.** No agregues botones deshabilitados por formulario incompleto.
7. **El espaciado del Home: solo 8, 16, 24 y 32, con `gap`.** Sin márgenes manuales ni espacios vacíos. Y **los encabezados de sección ya no miden todos lo mismo**, es deliberado.
8. **El límite de caracteres de notas y sugerencias queda sin definir**, por decisión expresa.
9. **La app no dice que falta contenido del negocio.**
10. **Ningún archivo se borra sin confirmación explícita.** Vale para los 43 componentes sin alcanzar, para las primitivas de shadcn y para cualquier carpeta de diseño. Si algo sobra, se documenta como pendiente y se pregunta.
11. **Los dos commits sin pushear y el PR #2**: no pushear ni mergear sin preguntarle a Julieta.

---

## 17. Próximos pasos recomendados

En este orden, que es el que sigue del estado actual:

1. **Preguntarle a Julieta qué hacer con los dos commits sin pushear** y con el PR #2.
2. **Resolver el acceso a `/productos`.** Es el hueco más grande: hay tres pantallas terminadas a las que no se llega.
3. **Cerrar las dos inconsistencias de tokens**, `--gray-3` y los dos rojos. Son de bajo riesgo y desbloquean el handoff.
4. **Llevar `Obligatorio*` a "Enviar sugerencia" y a las cuatro pantallas de acceso**, que tienen campos obligatorios sin marca.
5. **Darle ruta propia a la categoría del catálogo**, para poder compartirla y entrar directo.
6. **Cerrar con negocio los estados de caso de garantía** y qué significa `"En pausa"`.
7. **Convertir provincia, distrito y corregimiento en selectores**, que el componente ya existe.
8. **Rearmar el paquete de entrega**, que quedó una versión atrás del espaciado del Home.
9. Si aparece presupuesto de contenido: fotos del PIM, catálogo real y la licencia de la tipografía.

Antes de cualquier cambio de interfaz, leé la sección del handoff que corresponda a esa pantalla. Después del cambio, corré `npm run lint` y `npm test`, y **verificá contra la app, no contra tu suposición**: medí en el DOM o sacá una captura.

---

## 18. Contexto de las conversaciones anteriores

Esto no está en el código y explica por qué el proyecto está así.

**El proyecto nació en Figma Make y se fue reescribiendo por dentro.** De ahí vienen el volcado de shadcn, la carpeta `src/imports/`, `metadata.json` y el `README.md` que habla de un "code bundle". Lo que se construyó encima es lo que está en `src/app/`.

**Hubo una migración desde otro deploy.** Se recuperó el código de una versión ya publicada para separar lo que se había roto de lo que ya venía mal. Por eso hay dos proyectos de Vercel con nombres parecidos y por eso el link bueno es `app-mipro-app.vercel.app`.

**Tres bugs se arreglaron y no conviene reintroducirlos.**

- **El menú de abajo se subía** con el contenido. Se resolvió con `position: absolute` sobre un padre `relative` de alto completo, y `Layout` reservando el mismo alto como padding. La barra queda pegada al borde inferior siempre, con contenido o sin él.
- **Los dropdowns se abrían para arriba.** `SelectorBuscable` abre siempre hacia abajo, limitado por el contenedor de scroll más cercano, y si no hay lugar scrollea antes para dejar 220px libres.
- **El teclado tapaba el campo que se estaba llenando.** `lib/campoVisibleConTeclado.ts` escucha `visualViewport` y 150 ms después vuelve a centrar el campo enfocado.

**Un reporte de "la tipografía cambió de grosor" no era un cambio de código.** Era un efecto óptico del texto blanco sobre negro. Antes de tocar tipografía, comparar versiones.

**El carrusel de promociones fue de embla a scroll nativo** con scroll-snap, porque con embla el trackpad no lo movía. El autoavance escribe sobre ese mismo scroll.

**En Notificaciones se probó marcar cada fila sin leer con una barra amarilla y se descartó**: con la bandeja entera sin leer el acento aparecía en todas y dejaba de señalar algo. Quedó el punto amarillo y el peso del título para lo no leído, y la barra reservada para la fila prioritaria.

**`RecorridoVisitas` se reemplazó por `ListaCitasServicio`** porque dibujaba un recorrido de etapas cuando lo que había que mostrar era una lista de citas.

**Cómo trabaja Julieta y qué espera**

- **Siempre quiere el preview deployado en Vercel**, no un localhost.
- Pide que se verifique de verdad: medir, capturar, correr las pruebas. No "debería funcionar".
- Cuando define un alcance, es ese alcance. No expandirlo por iniciativa propia.
- Las decisiones de bajo riesgo se toman y se cuentan; no hace falta preguntar por cada una.
- **No le gusta el "diseño IA"** ni el copy con tics de IA. Ver la sección 7 para las reglas de escritura.
- Si una instrucción nueva choca con una anterior, decirlo en una línea y seguir con la nueva, que es la que manda.

**Sobre este documento**

Se creó el 28 de septiembre de 2026 como traspaso a otra cuenta de Claude Code. Su compañero es `docs/mipro-design-handoff.md`, que tiene el detalle visual y pantalla por pantalla. Este archivo es el contexto de trabajo; ese otro es la referencia de diseño.

---

## 19. Los límites de este documento

Lo que sigue es lo que **no pude verificar** al escribir este archivo. Si alguna de estas cosas importa para lo que vas a hacer, preguntale a Julieta antes de asumir.

**Los requerimientos originales.** En el código hay referencias a `MIPRO-1471`, `MIPRO-1472` y `HU-07`, así que existen tickets e historias de usuario en algún tracker al que no tuve acceso. Las decisiones de este documento salen del código, de los comentarios y de las conversaciones de trabajo, no de la fuente formal. Si hay que discutir alcance, esa fuente es la que vale.

**El archivo de Figma.** El `README.md` linkea a un diseño de Figma del proyecto. **No lo abrí** y no sé si sigue vigente ni cuánto se parece a lo implementado. Queda sin definir cuál manda entre el Figma y el código.

**Las reglas de operación que no se ven en la interfaz.** SLA, matriz de cobertura de garantía, cómo se asignan los técnicos, qué pasa después de que la solicitud se envía. Nunca aparecieron en las conversaciones y la app no las expresa.

**Quiénes deciden del lado del cliente.** Varias veces el código dice "pendiente del Product Owner" sin que se sepa quién es ni cómo se le consulta.

**La etapa anterior del proyecto.** El prototipo venía de Figma Make y de un deploy previo. De esa etapa solo quedó lo que está escrito en el código y en sus comentarios; el razonamiento de esas decisiones no está documentado en ninguna parte.

**Los datos que caducan.** Todo lo de la sección 2. Se verifica con los comandos que están ahí, no leyendo este archivo.

**Este documento no fue revisado por Julieta todavía.** Se escribió a partir del código y del historial de trabajo. Si algo contradice lo que ella recuerda, gana ella.
