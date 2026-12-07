# Prototipo · Refinamiento de diciembre 2026

El código del prototipo de esta ronda. Es el que sirve
<https://app-mipro-refinamiento-diciembre.vercel.app>.

⚠️ **No es el mismo que [`../../app/`](../../app).** Ese es el prototipo
original, que en esta ronda no se tocó y tiene su propio deploy en
<https://app-mipro-app.vercel.app>. Son dos copias independientes: antes de
comparar una pantalla, fijate en cuál de las dos estás mirando.

⚠️ **Esto no es una app productiva.** No hay backend, no hay autenticación
real y ningún dato sobrevive a recargar la pestaña. Todo sale de fixtures en
`src/app/data/`. Sirve para recorrer los flujos completos y cerrar decisiones
de diseño, no para salir a producción.

## Cómo levantarlo

Node 20 o más. Probado con 24.14.1.

```
npm install
npm run dev
```

```
npm run lint     # tsc --noEmit
npm test         # las pruebas de la lógica
npm run build    # deja el estático en dist/
```

## Qué mirar primero

| Tema | Archivo |
|---|---|
| **Tokens de color, tipografía, radios y sombras** | `src/styles/theme.css` |
| Las rutas | `src/app/routes.tsx` |
| **La pantalla de acceso de esta entrega** | `src/app/pages/Login.tsx` |
| Los cuatro mensajes de fallo de acceso | `src/app/logic/acceso.ts` |
| El alto del teclado y el campo visible | `src/app/lib/campoVisibleConTeclado.ts` |
| Textos de interfaz | `src/app/i18n/strings.ts` |
| Toda la regla de negocio visible | `src/app/logic/` |
| Contexto del proyecto, largo y al día | `CLAUDE.md` |

**La lógica de negocio vive en `src/app/logic/`,** no en los componentes, y
cada regla tiene sus pruebas en `pruebas/`. Si cambiás una regla, la prueba va
con ella.

**Los comentarios largos del código explican el por qué**, no el qué: son la
memoria de las decisiones y de los errores que ya se pagaron una vez. No los
borres al editar.

## Qué no está acá

- **`node_modules/`, `dist/` y la vinculación de Vercel.** Se instalan y se
  generan; no viajan en el repositorio.
- **`docs/`.** Los documentos, las capturas y los íconos están una carpeta
  más arriba, en [`../`](../), para no tenerlos duplicados.

## Dos avisos sobre archivos que sobraron

- **`restore.cjs` hace `git checkout src/app/pages`**, o sea que descarta
  cambios sin pedir confirmación. **No lo corras.** Quedó de una sesión vieja
  de edición masiva, igual que `fix-buttons.cjs`.
- **`README.md`** es el original de Figma Make y habla de un «code bundle».
  Quedó por historia y no describe el estado actual: lo que vale es este
  archivo y `CLAUDE.md`.
