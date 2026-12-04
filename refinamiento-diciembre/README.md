# Refinamiento de diciembre 2026 · App MiPRO

Documentos de diseño de la ronda de refinamiento de diciembre. **Acá no hay
código de la app**: el prototipo de esta ronda es una copia independiente del
que está en [`../app/`](../app), con su propio deploy.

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
| `hu-catalogo-navegacion-handoff.pdf` | **Detalles de diseño de la navegación del catálogo**: los tres niveles, la flecha de retroceso, el sistema visual y los íconos. Es el documento para desarrollo |
| `hu-catalogo-navegacion-handoff.md` · `.html` | El mismo documento, en fuente y en web |
| `refinamiento-diciembre.md` | Entrega de toda la ronda: qué cambió en cada pantalla, qué está simulado, qué decisiones quedan abiertas y cómo recorrer la demostración |
| `iconos-catalogo/` | Los 19 íconos del catálogo, un SVG por archivo, más la versión con el sello negro en `sello/` |
| `capturas-hu-catalogo/` | Las 8 capturas numeradas del documento, y la lámina de íconos |
| `capturas-refinamiento-2026-12-03/` | Las 34 capturas de toda la ronda, a 390 px |
| `scripts/` | Lo que rehace todo esto: los íconos, las capturas y el PDF |

## Los íconos

Van en `iconos-catalogo/`, uno por archivo, a **24 × 24, trazo 2 y color
heredado**. El número del nombre es el mismo que cita el documento: un ícono
se pide por su número, no por su descripción.

`iconos-catalogo/sello/` trae la versión que de verdad se ve en la pantalla
de categorías: el glifo amarillo dentro del cuadrado negro de 40, radio 10.

Los dibujos son de [lucide](https://lucide.dev), licencia ISC, que viaja en
`iconos-catalogo/LICENCIA.txt`.

## Cómo se rehace

Los scripts esperan estar en la carpeta `docs/` del proyecto, con sus
`node_modules` instalados. No corren desde acá tal cual: están para que se
vea cómo se generó cada cosa y para volver a correrlos en el proyecto.

```
node docs/iconos-catalogo.mjs        # los 19 íconos y la lámina numerada
node docs/capturar-hu-catalogo.mjs   # las 8 capturas, con sus números
node docs/capturar-refinamiento.mjs  # las 34 capturas de la ronda
sh docs/pdf.sh hu-catalogo-navegacion-handoff   # Markdown -> HTML -> PDF
```

Las capturas se toman a 390 px y **los números se miden en el DOM**: si una
pantalla cambia, el globo se mueve solo. Ninguna medida del documento está
estimada a ojo.
