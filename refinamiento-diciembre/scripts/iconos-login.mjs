// Hoja de íconos numerada de la pantalla de acceso, y el repositorio de los
// íconos sueltos que va a pedir desarrollo.
//
//   node docs/iconos-login.mjs
//
// Escribe tres cosas:
//
//   docs/capturas-hu-login/iconos.svg     la grilla con los números, que son
//                                          los que citan las tablas
//   docs/iconos-login/NN-nombre.svg        un archivo por ícono, 24 × 24,
//                                          trazo 2 y color heredado
//   docs/iconos-login/uso/NN-nombre.svg    el mismo ícono con el tamaño, el
//                                          trazo y el color exactos con los
//                                          que la pantalla lo dibuja
//
// Los dibujos NO se copian a mano: se leen de `lucide-react` en
// node_modules, del mismo paquete y la misma versión que compila la app. Si
// la librería cambia de versión, la hoja y los archivos cambian con ella.
//
// Son tres y nada más: la pantalla de acceso usa pocos íconos a propósito.
// La flecha de volver se sacó el 7 de diciembre (el login es la puerta de
// entrada y atrás no hay nada), así que ArrowLeft ya no está acá; sigue
// estando en las otras tres pantallas de acceso.

import { writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ICONOS_DIR = new URL(
  "../node_modules/lucide-react/dist/esm/icons/",
  import.meta.url,
);
const LAMINA = fileURLToPath(
  new URL("./capturas-hu-login/iconos.svg", import.meta.url),
);
const REPO = new URL("./iconos-login/", import.meta.url);
const USOS = new URL("./iconos-login/uso/", import.meta.url);

// `nombre` es el que se importa en el código; `catalogo` es el nombre con el
// que se lo busca en lucide.dev. `medida`, `trazo` y `color` son los valores
// exactos de Login.tsx, no una interpretación.
const HOJA = [
  {
    nombre: "Eye",
    catalogo: "eye",
    uso: "Mostrar la contraseña",
    grupo: "Contraseña",
    medida: 18,
    trazo: 2,
    color: "#717171",
    token: "--gray-60",
    donde: "Dentro del campo de contraseña, a la derecha",
  },
  {
    nombre: "EyeOff",
    catalogo: "eye-off",
    uso: "Ocultar la contraseña",
    grupo: "Contraseña",
    medida: 18,
    trazo: 2,
    color: "#717171",
    token: "--gray-60",
    donde: "Reemplaza al anterior cuando la contraseña está a la vista",
  },
  {
    nombre: "AlertCircle",
    catalogo: "circle-alert",
    uso: "Aviso de fallo",
    grupo: "Aviso",
    medida: 16,
    trazo: 2.5,
    color: "#E05263",
    token: "--error-red",
    donde:
      "Dentro del recuadro de aviso. Rojo cuando hay que revisar los campos, #717171 (--gray-60) cuando el fallo no depende de la persona",
  },
];

// La segunda cara del aviso: el mismo dibujo en gris, que es como sale
// cuando el fallo es de conexión, de servicio o de cuenta bloqueada.
const VARIANTES = [
  {
    de: "AlertCircle",
    sufijo: "gris",
    color: "#717171",
    token: "--gray-60",
    uso: "Aviso que no depende de la persona",
  },
];

const COLUMNAS = 3;
const CELDA_W = 168;
const CELDA_H = 132;
const MARGEN = 16;

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Convierte el nodo de lucide en etiquetas SVG. */
const dibujar = (nodo) =>
  nodo
    .map(([etiqueta, atributos]) => {
      const attrs = Object.entries(atributos)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => `${k}="${esc(v)}"`)
        .join(" ");
      return `<${etiqueta} ${attrs} />`;
    })
    .join("");

mkdirSync(REPO, { recursive: true });
mkdirSync(USOS, { recursive: true });

const celdas = [];
const sueltos = [];
const nodos = new Map();

for (let i = 0; i < HOJA.length; i++) {
  const { nombre, catalogo, uso, grupo, medida, trazo, color, token, donde } =
    HOJA[i];
  const { __iconNode } = await import(new URL(`${catalogo}.js`, ICONOS_DIR));
  nodos.set(nombre, __iconNode);
  const numero = String(i + 1).padStart(2, "0");

  // El ícono suelto. Va con `currentColor`: el color y el cuerpo los pone
  // quien lo usa, y están en la tabla de usos del documento.
  const archivo = `${numero}-${catalogo}.svg`;
  writeFileSync(
    new URL(archivo, REPO),
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
     viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round"
     role="img" aria-label="${esc(uso)}">${dibujar(__iconNode)}</svg>\n`,
    "utf-8",
  );

  // El de uso: la medida, el trazo y el color con los que sale en pantalla.
  // El trazo se corrige por la escala para que el grosor dibujado sea el de
  // la pantalla y no el del viewBox.
  writeFileSync(
    new URL(archivo, USOS),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${medida}" height="${medida}"
     viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${trazo}"
     stroke-linecap="round" stroke-linejoin="round"
     role="img" aria-label="${esc(uso)}">${dibujar(__iconNode)}</svg>\n`,
    "utf-8",
  );

  sueltos.push({
    numero,
    archivo,
    nombre,
    catalogo,
    uso,
    grupo,
    medida,
    trazo,
    color,
    token,
    donde,
  });

  const col = i % COLUMNAS;
  const fila = Math.floor(i / COLUMNAS);
  const x = MARGEN + col * CELDA_W;
  const y = MARGEN + fila * CELDA_H;

  celdas.push(`
  <g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="${CELDA_W - 12}" height="${CELDA_H - 12}" rx="12"
          fill="#FFFFFF" stroke="#ECECEC" stroke-width="1" />

    <circle cx="20" cy="20" r="12" fill="#FFEE00" />
    <text x="20" y="24.5" text-anchor="middle"
          font-family="Helvetica, Arial, sans-serif" font-size="11"
          font-weight="600" fill="#000000">${numero}</text>

    <g transform="translate(${(CELDA_W - 12) / 2 - 16} 38)"
       fill="none" stroke="#000000" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round">
      <svg viewBox="0 0 24 24" width="32" height="32">${dibujar(__iconNode)}</svg>
    </g>

    <text x="${(CELDA_W - 12) / 2}" y="94" text-anchor="middle"
          font-family="Menlo, monospace" font-size="11" fill="#000000">${esc(nombre)}</text>
    <text x="${(CELDA_W - 12) / 2}" y="110" text-anchor="middle"
          font-family="Helvetica, Arial, sans-serif" font-size="10.5" fill="#717171">${esc(uso)}</text>
  </g>`);
}

// Las variantes de color se escriben como archivos aparte, pero NO llevan
// número propio: son el mismo dibujo del ícono que las origina.
const variantes = [];
for (const v of VARIANTES) {
  const origen = sueltos.find((s) => s.nombre === v.de);
  if (!origen) throw new Error("variante sin ícono de origen: " + v.de);
  const archivo = `${origen.numero}-${origen.catalogo}-${v.sufijo}.svg`;
  writeFileSync(
    new URL(archivo, USOS),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${origen.medida}" height="${origen.medida}"
     viewBox="0 0 24 24" fill="none" stroke="${v.color}" stroke-width="${origen.trazo}"
     stroke-linecap="round" stroke-linejoin="round"
     role="img" aria-label="${esc(v.uso)}">${dibujar(nodos.get(v.de))}</svg>\n`,
    "utf-8",
  );
  variantes.push({ ...v, archivo, origen });
}

const filas = Math.ceil(HOJA.length / COLUMNAS);
const ancho = MARGEN * 2 + COLUMNAS * CELDA_W - 12;
const alto = MARGEN * 2 + filas * CELDA_H - 12;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"
     viewBox="0 0 ${ancho} ${alto}" role="img"
     aria-label="Íconos de la pantalla de acceso, numerados">
  <rect width="${ancho}" height="${alto}" fill="#F6F6F5" />
${celdas.join("\n")}
</svg>
`;

mkdirSync(new URL("./capturas-hu-login/", import.meta.url), { recursive: true });
writeFileSync(LAMINA, svg, "utf-8");

// La licencia viaja con los archivos: los dibujos son de lucide (ISC).
copyFileSync(
  fileURLToPath(new URL("../node_modules/lucide-react/LICENSE", import.meta.url)),
  fileURLToPath(new URL("LICENCIA.txt", REPO)),
);

writeFileSync(
  new URL("README.md", REPO),
  `# Íconos · Pantalla de acceso

Los ${HOJA.length} íconos de la pantalla de acceso, uno por archivo. Son
pocos a propósito: la pantalla no tiene más.

- **24 × 24, trazo 2, color heredado** en los archivos de la raíz. El color
  y el cuerpo de cada uso están en la tabla de abajo y en la sección 4 del
  documento de la pantalla de acceso.
- **\`uso/\`** trae cada ícono con la medida, el trazo y el color exactos con
  los que la pantalla lo dibuja. Es lo que hay que mirar para implementar.
- **El número del nombre manda.** Es el mismo en la lámina del documento y en
  la columna «Icono» de las tablas de pantalla.
- **No hay versión oscura.** Los tres se dibujan sobre blanco: los dos de
  contraseña viven dentro del campo y el del aviso dentro del recuadro. El
  fondo de la pantalla es oscuro, pero ningún ícono se apoya en él.

| # | Archivo | Nombre | Medida | Trazo | Color | Dónde se usa |
|---|---|---|---|---|---|---|
${sueltos
  .map(
    (s) =>
      `| ${s.numero} | \`${s.archivo}\` | \`${s.nombre}\` | ${s.medida} px | ${s.trazo} | \`${s.token}\` ${s.color} | ${s.donde} |`,
  )
  .join("\n")}

## Variantes de color

${variantes
  .map(
    (v) =>
      `- \`uso/${v.archivo}\`: \`${v.de}\` en \`${v.token}\` ${v.color}. ${v.uso}.`,
  )
  .join("\n")}

Dibujos de [lucide](https://lucide.dev), licencia ISC, en \`LICENCIA.txt\`.
`,
  "utf-8",
);

console.log(`escrito docs/capturas-hu-login/iconos.svg   ${HOJA.length} íconos`);
console.log(`escrito docs/iconos-login/                  ${HOJA.length} sueltos`);
console.log(`escrito docs/iconos-login/uso/              ${HOJA.length + variantes.length} de uso`);
