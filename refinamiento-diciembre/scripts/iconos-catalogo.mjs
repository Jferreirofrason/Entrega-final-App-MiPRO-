// Hoja de íconos numerada de la HU de navegación del catálogo, y el
// repositorio de los íconos sueltos que va a pedir desarrollo.
//
//   node docs/iconos-catalogo.mjs
//
// Escribe tres cosas:
//
//   docs/capturas-hu-catalogo/iconos.svg     la grilla con los números, que
//                                            son los que citan las tablas
//   docs/iconos-catalogo/NN-nombre.svg       un archivo por ícono, 24 × 24,
//                                            trazo 2 y color heredado
//   docs/iconos-catalogo/sello/NN-nombre.svg la versión que de verdad se ve
//                                            en la pantalla de categorías:
//                                            el glifo amarillo dentro del
//                                            cuadrado negro de 40
//
// Los dibujos NO se copian a mano: se leen de `lucide-react` en
// node_modules, del mismo paquete y la misma versión que compila la app. Si
// la librería cambia de versión, la hoja y los archivos cambian con ella.

import { writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ICONOS_DIR = new URL(
  "../node_modules/lucide-react/dist/esm/icons/",
  import.meta.url,
);
const LAMINA = fileURLToPath(
  new URL("./capturas-hu-catalogo/iconos.svg", import.meta.url),
);
const REPO = new URL("./iconos-catalogo/", import.meta.url);
const SELLOS = new URL("./iconos-catalogo/sello/", import.meta.url);

// Orden de la hoja, en tres grupos: primero los de navegación, que se repiten
// en los tres niveles; después los nueve de categoría, en el orden en que la
// pantalla los lista; al final los de tipo de servicio, que solo aparecen en
// el sello de la miniatura del nivel 3.
//
// `nombre` es el que se importa en el código; `catalogo` es el nombre con el
// que se lo busca en lucide.dev.
const HOJA = [
  { nombre: "ArrowLeft", catalogo: "arrow-left", uso: "Volver", grupo: "Navegación" },
  { nombre: "ChevronRight", catalogo: "chevron-right", uso: "Avanzar de nivel", grupo: "Navegación" },
  { nombre: "Search", catalogo: "search", uso: "Buscar", grupo: "Navegación" },
  { nombre: "SearchX", catalogo: "search-x", uso: "Sin resultados", grupo: "Navegación" },
  { nombre: "X", catalogo: "x", uso: "Borrar la búsqueda", grupo: "Navegación" },

  { nombre: "Wrench", catalogo: "wrench", uso: "Instalación", grupo: "Categoría" },
  { nombre: "Settings", catalogo: "settings", uso: "Mantenimiento", grupo: "Categoría" },
  { nombre: "Hammer", catalogo: "hammer", uso: "Reparación", grupo: "Categoría" },
  { nombre: "Bug", catalogo: "bug", uso: "Fumigación", grupo: "Categoría" },
  { nombre: "Sparkles", catalogo: "sparkles", uso: "Limpieza", grupo: "Categoría" },
  { nombre: "Paintbrush", catalogo: "paintbrush", uso: "Pintura", grupo: "Categoría" },
  { nombre: "Armchair", catalogo: "armchair", uso: "Mobiliario", grupo: "Categoría" },
  { nombre: "Leaf", catalogo: "leaf", uso: "Jardinería", grupo: "Categoría" },
  { nombre: "Truck", catalogo: "truck", uso: "Mudanza", grupo: "Categoría" },

  { nombre: "Wind", catalogo: "wind", uso: "Aire acondicionado", grupo: "Tipo de servicio" },
  { nombre: "Fan", catalogo: "fan", uso: "Ventilación", grupo: "Tipo de servicio" },
  { nombre: "Zap", catalogo: "zap", uso: "Electricidad", grupo: "Tipo de servicio" },
  { nombre: "Droplets", catalogo: "droplets", uso: "Plomería", grupo: "Tipo de servicio" },
  { nombre: "Flame", catalogo: "flame", uso: "Gas", grupo: "Tipo de servicio" },
];

// Cuáles llevan sello negro: los que la pantalla dibuja dentro del cuadrado.
const CON_SELLO = new Set(["Categoría", "Tipo de servicio"]);

const COLUMNAS = 5;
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
mkdirSync(SELLOS, { recursive: true });

const celdas = [];
const sueltos = [];

for (let i = 0; i < HOJA.length; i++) {
  const { nombre, catalogo, uso, grupo } = HOJA[i];
  const { __iconNode } = await import(new URL(`${catalogo}.js`, ICONOS_DIR));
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

  // El sello: cuadrado negro de 40, radio 10, glifo amarillo de 19 centrado.
  // Son las medidas exactas de la fila de categoría, no una interpretación.
  if (CON_SELLO.has(grupo)) {
    const d = (40 - 19) / 2;
    writeFileSync(
      new URL(archivo, SELLOS),
      `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"
     viewBox="0 0 40 40" role="img" aria-label="${esc(uso)}">
  <rect width="40" height="40" rx="10" fill="#000000" />
  <g transform="translate(${d} ${d}) scale(${19 / 24})" fill="none"
     stroke="#FFEE00" stroke-width="${2 * (24 / 19)}"
     stroke-linecap="round" stroke-linejoin="round">${dibujar(__iconNode)}</g>
</svg>\n`,
      "utf-8",
    );
  }

  sueltos.push({ numero, archivo, nombre, catalogo, uso, grupo });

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

const filas = Math.ceil(HOJA.length / COLUMNAS);
const ancho = MARGEN * 2 + COLUMNAS * CELDA_W - 12;
const alto = MARGEN * 2 + filas * CELDA_H - 12;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"
     viewBox="0 0 ${ancho} ${alto}" role="img"
     aria-label="Íconos de la navegación del catálogo, numerados">
  <rect width="${ancho}" height="${alto}" fill="#F6F6F5" />
${celdas.join("\n")}
</svg>
`;

mkdirSync(new URL("./capturas-hu-catalogo/", import.meta.url), { recursive: true });
writeFileSync(LAMINA, svg, "utf-8");

// La licencia viaja con los archivos: los dibujos son de lucide (ISC).
copyFileSync(
  fileURLToPath(new URL("../node_modules/lucide-react/LICENSE", import.meta.url)),
  fileURLToPath(new URL("LICENCIA.txt", REPO)),
);

writeFileSync(
  new URL("README.md", REPO),
  `# Íconos · Navegación del catálogo de servicios

Los ${HOJA.length} íconos de los tres niveles del catálogo, uno por archivo.

- **24 × 24, trazo 2, color heredado.** El color y el cuerpo de cada uso
  están en la sección 1.5 del documento de detalles de diseño.
- **\`sello/\`** trae la versión que se ve en la pantalla: el glifo amarillo
  dentro del cuadrado negro de 40 × 40, radio 10. Es la que corresponde a la
  fila de categoría; para cualquier otro uso va el archivo suelto.
- **El número del nombre manda.** Es el mismo en la lámina del documento y en
  la columna «Icono» de las tablas de pantalla.

| # | Archivo | Nombre | Grupo | Dónde se usa |
|---|---|---|---|---|
${sueltos
  .map(
    (s) =>
      `| ${s.numero} | \`${s.archivo}\` | \`${s.nombre}\` | ${s.grupo} | ${s.uso} |`,
  )
  .join("\n")}

Dibujos de [lucide](https://lucide.dev), licencia ISC, en \`LICENCIA.txt\`.
`,
  "utf-8",
);

console.log(`escrito docs/capturas-hu-catalogo/iconos.svg   ${HOJA.length} íconos`);
console.log(`escrito docs/iconos-catalogo/                  ${HOJA.length} sueltos`);
console.log(`escrito docs/iconos-catalogo/sello/            ${sueltos.filter((s) => CON_SELLO.has(s.grupo)).length} sellos`);
