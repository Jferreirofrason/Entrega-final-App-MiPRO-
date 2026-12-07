# Íconos · Pantalla de acceso

Los 3 íconos de la pantalla de acceso, uno por archivo. Son
pocos a propósito: la pantalla no tiene más.

- **24 × 24, trazo 2, color heredado** en los archivos de la raíz. El color
  y el cuerpo de cada uso están en la tabla de abajo y en la sección 4 del
  documento de la pantalla de acceso.
- **`uso/`** trae cada ícono con la medida, el trazo y el color exactos con
  los que la pantalla lo dibuja. Es lo que hay que mirar para implementar.
- **El número del nombre manda.** Es el mismo en la lámina del documento y en
  la columna «Icono» de las tablas de pantalla.
- **No hay versión oscura.** Los tres se dibujan sobre blanco: los dos de
  contraseña viven dentro del campo y el del aviso dentro del recuadro. El
  fondo de la pantalla es oscuro, pero ningún ícono se apoya en él.

| # | Archivo | Nombre | Medida | Trazo | Color | Dónde se usa |
|---|---|---|---|---|---|---|
| 01 | `01-eye.svg` | `Eye` | 18 px | 2 | `--gray-60` #717171 | Dentro del campo de contraseña, a la derecha |
| 02 | `02-eye-off.svg` | `EyeOff` | 18 px | 2 | `--gray-60` #717171 | Reemplaza al anterior cuando la contraseña está a la vista |
| 03 | `03-circle-alert.svg` | `AlertCircle` | 16 px | 2.5 | `--error-red` #E05263 | Dentro del recuadro de aviso. Rojo cuando hay que revisar los campos, #717171 (--gray-60) cuando el fallo no depende de la persona |

## Variantes de color

- `uso/03-circle-alert-gris.svg`: `AlertCircle` en `--gray-60` #717171. Aviso que no depende de la persona.

Dibujos de [lucide](https://lucide.dev), licencia ISC, en `LICENCIA.txt`.
