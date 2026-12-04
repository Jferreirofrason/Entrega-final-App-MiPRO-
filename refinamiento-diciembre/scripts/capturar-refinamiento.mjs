// Capturas del refinamiento de diciembre, contra la app PUBLICADA.
//
//   node docs/capturar-refinamiento.mjs
//   node docs/capturar-refinamiento.mjs A4          (filtro por nombre)
//
// Escribe docs/capturas-refinamiento-diciembre/<nombre>.png
//
// Motor copiado de capturar-revision.mjs. Lo que se agregó acá:
//
// - `semilla`: JS que corre EN EL ORIGEN DE LA APP antes de entrar a la
//   pantalla. Sirve para dejar el borrador del flujo en sessionStorage y
//   fotografiar el resumen y el pago sin recorrer siete pantallas a ciegas.
//   El orden importa: about:blank no tiene origen, así que no se puede
//   escribir sessionStorage ahí. Se carga la raíz de la app, se escribe, y
//   solo después se mueve el hash a la pantalla.
// - `ESCRIBIR_EN(placeholderOid, texto)`, porque estas pantallas tienen
//   muchos inputs y "el primero" no alcanza.

import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const APP = process.env.APP ?? "https://app-mipro-refinamiento-diciembre.vercel.app";
const FILTRO = process.argv[2] ?? "";
const SALIDA = fileURLToPath(
  new URL("./capturas-refinamiento-2026-12-03/", import.meta.url),
);
const PUERTO = 9381;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ANCHO = 390;
const ALTO_BASE = 844;

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Acciones ──

const CLIC = (texto) => `(async () => {
  const b = [...document.querySelectorAll('button')].find(x =>
    ((x.innerText || '') + ' ' + (x.getAttribute('aria-label') || ''))
      .trim().toLowerCase().includes(${JSON.stringify(texto)}.toLowerCase()));
  if (!b) return 'NO ENCONTRADO: ' + ${JSON.stringify(texto)};
  b.click();
  await new Promise(r => setTimeout(r, 700));
  return 'ok';
})()`;

// `donde` es un id de campo o un trozo del placeholder. Sirve para input y
// para textarea: el campo de detalles de la dirección es un textarea, y
// buscando solo inputs la acción fallaba sin decirlo.
const ESCRIBIR_EN = (donde, texto) => `(async () => {
  const d = ${JSON.stringify(donde)};
  const i = document.getElementById(d) ||
    [...document.querySelectorAll('input, textarea')].find(x =>
      (x.placeholder || '').toLowerCase().includes(d.toLowerCase()));
  if (!i) return 'SIN CAMPO: ' + d;
  const proto = i.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(i, ${JSON.stringify(texto)});
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 400));
  return 'ok';
})()`;

// Varias acciones seguidas, en una.
const SECUENCIA = (...pasos) => `(async () => {
  const notas = [];
  ${pasos.map((p) => `notas.push(await ${p});`).join("\n  ")}
  return notas.join(' | ');
})()`;

const ESPERAR = (ms) => `(async () => {
  await new Promise(r => setTimeout(r, ${ms}));
  return 'ok';
})()`;

const ENFOCAR_PASSWORD = `(async () => {
  const p = document.querySelector('input[type="password"]');
  if (!p) return 'SIN CAMPO password';
  p.focus();
  await new Promise(r => setTimeout(r, 300));
  return 'password enfocado';
})()`;

// ── El teclado de iOS ──
//
// Qué se está reproduciendo y qué no. En iOS el teclado NO achica la
// ventana: achica el `visualViewport` y deja el layout quieto. La app lee
// exactamente esa diferencia (`lib/campoVisibleConTeclado.ts`,
// `useAltoDelTeclado`), así que acá se achica el `visualViewport` igual que
// lo hace iOS y se avisa con su evento `resize`. Eso hace correr el código
// REAL de la app: el padding al pie, el scroll que habilita, y el
// `scrollIntoView` del campo enfocado.
//
// ⚠️ Lo único dibujado es el teclado. Las teclas son un gráfico que se
// inyecta encima para que se vea qué zona ocupa; la app no las renderiza ni
// se entera de que están. El navegador sigue siendo Chrome, no Safari de
// iOS: el alto (336 pt, el del teclado en portrait de un iPhone de 844 pt
// con la barra predictiva) está puesto a mano.
// 336 pt en un iPhone de 844 (14/15/16), 260 en un SE de 667.
const ALTO_TECLADO_IOS = 336;
const ALTO_TECLADO_SE = 260;

const TECLADO_IOS = (H = ALTO_TECLADO_IOS) => `(async () => {
  const vv = window.visualViewport;
  if (!vv) return 'SIN visualViewport';
  const visible = window.innerHeight - ${H};
  Object.defineProperty(vv, 'height', { get: () => visible, configurable: true });
  vv.dispatchEvent(new Event('resize'));
  // 150 ms los espera la propia app antes de recentrar el campo.
  await new Promise(r => setTimeout(r, 700));
  return 'teclado de ' + ${H} + ' pt';
})()`;

const DIBUJAR_TECLADO = (H = ALTO_TECLADO_IOS) => `(async () => {
  const H = ${H};
  const d = document.createElement('div');
  d.id = 'teclado-dibujado';
  d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:' + H +
    'px;z-index:99999;background:#D1D4D9;font-family:-apple-system,' +
    'BlinkMacSystemFont,Helvetica,Arial,sans-serif;' +
    'box-shadow:0 -1px 0 rgba(0,0,0,0.12);display:flex;flex-direction:column';
  const tecla = (t, ancho, gris) =>
    '<div style="flex:' + ancho + ';height:44px;border-radius:5px;' +
    'background:' + (gris ? '#ADB3BB' : '#FFFFFF') +
    ';box-shadow:0 1px 0 rgba(0,0,0,0.3);display:flex;align-items:center;' +
    'justify-content:center;font-size:' + (t.length > 2 ? '15px' : '22px') +
    ';color:#000">' + t + '</div>';
  const fila = (teclas, lateral) =>
    '<div style="display:flex;gap:6px;padding:0 ' + lateral + 'px">' +
    teclas.join('') + '</div>';
  d.innerHTML =
    // La barra predictiva, que es parte del alto que ocupa el teclado.
    '<div style="height:44px;display:flex;align-items:center;' +
      'justify-content:space-around;font-size:16px;color:#000;' +
      'border-bottom:1px solid rgba(0,0,0,0.1)">' +
      '<span style="opacity:0.45">"' + '123456' + '"</span>' +
      '<span style="opacity:0.2">|</span><span style="opacity:0.45">123456</span>' +
      '<span style="opacity:0.2">|</span><span style="opacity:0.45">1234567</span>' +
    '</div>' +
    '<div style="flex:1;display:flex;flex-direction:column;gap:11px;' +
      'padding:10px 0 0">' +
      fila('QWERTYUIOP'.split('').map((c) => tecla(c, 1, false)), 3) +
      fila('ASDFGHJKLÑ'.split('').map((c) => tecla(c, 1, false)), 3) +
      fila([tecla('&#8679;', 1.4, true)].concat(
        'ZXCVBNM'.split('').map((c) => tecla(c, 1, false)),
        [tecla('&#9003;', 1.4, true)]), 3) +
      fila([tecla('123', 1.3, true), tecla('&#127760;', 1, true),
        tecla('espacio', 5, false), tecla('intro', 1.8, true)], 3) +
    '</div>' +
    // La franja del indicador de inicio, que en iOS queda bajo las teclas.
    '<div style="height:34px;display:flex;align-items:center;' +
      'justify-content:center"><div style="width:140px;height:5px;' +
      'border-radius:3px;background:rgba(0,0,0,0.35)"></div></div>';
  document.body.appendChild(d);
  await new Promise(r => setTimeout(r, 200));
  return 'teclado dibujado';
})()`;

// Con el teclado arriba, "alcanzable" no es estar dentro de la ventana: es
// estar por ENCIMA del teclado. Esa es la comprobación de esta captura.
const VER_BOTON_SOBRE_TECLADO = (texto, H = ALTO_TECLADO_IOS) => `(async () => {
  const b = [...document.querySelectorAll('button')].find(x =>
    (x.innerText || '').includes(${JSON.stringify(texto)}));
  if (!b) return 'NO ENCONTRADO: ' + ${JSON.stringify(texto)};
  b.scrollIntoView({ block: 'center' });
  await new Promise(r => setTimeout(r, 400));
  const r = b.getBoundingClientRect();
  const limite = window.innerHeight - ${H};
  return r.top >= 0 && r.bottom <= limite
    ? 'boton sobre el teclado, a ' + Math.round(limite - r.bottom) + ' px'
    : 'TAPADO POR EL TECLADO';
})()`;

// Deja el botón a la vista y dice si quedó dentro de la pantalla. Es la
// comprobación del teclado: con el campo enfocado, el botón se alcanza.
const VER_BOTON = (texto) => `(async () => {
  const b = [...document.querySelectorAll('button')].find(x =>
    (x.innerText || '').includes(${JSON.stringify(texto)}));
  if (!b) return 'NO ENCONTRADO: ' + ${JSON.stringify(texto)};
  b.scrollIntoView({ block: 'center' });
  await new Promise(r => setTimeout(r, 300));
  const r = b.getBoundingClientRect();
  return r.top >= 0 && r.bottom <= window.innerHeight
    ? 'boton alcanzable'
    : 'BOTON FUERA DE PANTALLA';
})()`;

// ── Semillas ──

// El borrador completo de un servicio que exige inspección. Con esto el
// resumen y el pago tienen dirección y fecha, y no muestran el estado a
// medio llenar.
const BORRADOR_INSPECCION = (id) => `(() => {
  sessionStorage.setItem('mipro-borrador-servicio-${id}', JSON.stringify({
    servicioId: '${id}',
    cantidad: 1,
    fotos: [],
    direccionId: 'casa',
    fechaPreferida: '2026-12-15',
    bloque: 'manana',
    condiciones: 'inspeccion',
  }));
  return 'borrador sembrado';
})()`;

const BORRADOR_SERVICIO = (id) => `(() => {
  sessionStorage.setItem('mipro-borrador-servicio-${id}', JSON.stringify({
    servicioId: '${id}',
    cantidad: 1,
    fotos: [],
    direccionId: 'casa',
    fechaPreferida: '2026-12-15',
    bloque: 'tarde',
    condiciones: 'estandar',
  }));
  return 'borrador sembrado';
})()`;

// Deja el flujo de garantía en cero. Hace falta porque sessionStorage
// sobrevive al salto por about:blank: después de la captura que entra desde
// Mis productos, el paso 1 ya estaba completo y "Siguiente" avanzaba al
// paso 2 en vez de mostrar los errores.
const SIN_BORRADOR_GARANTIA = `(() => {
  sessionStorage.removeItem('mipro-borrador-garantia');
  return 'garantia en cero';
})()`;

// El borrador de un pago total: cobra el servicio en este recorrido, con la
// inspección adentro.
const BORRADOR_PAGO_TOTAL = (id) => `(() => {
  sessionStorage.setItem('mipro-borrador-servicio-${id}', JSON.stringify({
    servicioId: '${id}',
    cantidad: 1,
    fotos: [],
    direccionId: 'casa',
    fechaPreferida: '2026-12-15',
    bloque: 'manana',
    condiciones: 'inspeccion',
    formaDePago: 'total',
  }));
  return 'borrador de pago total';
})()`;

const INSPECCION = "renovacion-bano";
const AIRE = "instalacion-aire";
const FIJO = "mantenimiento-aire";
const FUMIGACION = "sku-y059-000084";

// ⚠️ DOS COSAS QUE CAMBIARON EL RECORRIDO, y que explican esta lista:
//
// 1. Las preguntas previas están apagadas
//    (src/app/data/cuestionarioLugar.ts, PREGUNTAS_PREVIAS_ACTIVAS = false).
//    Por eso acá NO se captura `/catalogo/:id/revisar-lugar`: la pantalla y
//    la ruta siguen enteras y se entra por URL, pero ya no forman parte del
//    recorrido, y fotografiar una pantalla que nadie alcanza se lee como si
//    el flujo la tuviera.
// 2. Un servicio que necesita inspección se compra COMO inspección
//    (logic/recorridoContratacion.ts, INSPECCION_SE_COMPRA_PRIMERO = true).
//    Así que el aire, que es el caso de la reunión, vuelve a ser el
//    recorrido de inspección de punta a punta: $20 ahora, $120 de
//    referencia.

const PANTALLAS = [
  // ── A · La inspección se compra primero (el caso del aire) ──
  { n: "A1_ficha_aire", ruta: `/catalogo/${AIRE}` },
  {
    n: "A2_configurar_inspeccion",
    ruta: `/catalogo/${AIRE}/configurar`,
    semilla: BORRADOR_INSPECCION(AIRE),
  },
  {
    n: "A3_resumen_inspeccion",
    ruta: `/catalogo/${AIRE}/resumen`,
    semilla: BORRADOR_INSPECCION(AIRE),
  },
  {
    n: "A4_pago_inspeccion",
    ruta: `/catalogo/${AIRE}/pago`,
    semilla: BORRADOR_INSPECCION(AIRE),
  },
  // ── A bis · Las dos formas de pago, elegidas desde la ficha ──
  {
    // Con el pago total elegido: cambia el aviso y cambia el botón.
    n: "A5_ficha_pago_total_elegido",
    ruta: `/catalogo/${AIRE}`,
    accion: SECUENCIA(CLIC("Pago total"), ESPERAR(500)),
  },
  {
    n: "A6_configurar_pago_total",
    ruta: `/catalogo/${AIRE}/configurar`,
    semilla: BORRADOR_PAGO_TOTAL(AIRE),
  },
  {
    n: "A7_resumen_pago_total",
    ruta: `/catalogo/${AIRE}/resumen`,
    semilla: BORRADOR_PAGO_TOTAL(AIRE),
  },
  {
    n: "A8_pago_pago_total",
    ruta: `/catalogo/${AIRE}/pago`,
    semilla: BORRADOR_PAGO_TOTAL(AIRE),
  },
  // El otro camino al mismo recorrido: el SKU que la exige desde el PIM.
  { n: "A9_ficha_inspeccion_obligatoria", ruta: `/catalogo/${INSPECCION}` },
  // El listado, donde el badge dice lo mismo que la ficha.
  {
    // Alto fijo: la subcategoría tiene 45 servicios y la captura completa
    // salía de 7.297 px. Lo que hay que ver son las primeras tarjetas.
    n: "A10_listado_requiere_inspeccion",
    ruta: "/catalogo?cat=Instalaci%C3%B3n&sub=instalacion-de-linea-blanca",
    alto: 1000,
  },

  // ── B · Servicio sin inspección ──
  { n: "B1_ficha_precio_cerrado", ruta: `/catalogo/${FIJO}` },
  {
    n: "B2_resumen_sin_inspeccion",
    ruta: `/catalogo/${FIJO}/resumen`,
    semilla: BORRADOR_SERVICIO(FIJO),
  },
  { n: "B3_ficha_fumigacion", ruta: `/catalogo/${FUMIGACION}` },

  // ── C · Navegación del catálogo, nivel por nivel ──
  { n: "C1_catalogo_categorias", ruta: "/catalogo" },
  { n: "C2_subcategorias", ruta: "/catalogo?cat=Fumigaci%C3%B3n" },
  { n: "C3_listado_de_subcategoria", ruta: "/catalogo?cat=Fumigaci%C3%B3n&sub=fumigacion-residencial" },

  // ── D · Dirección ──
  {
    n: "D1_direccion_datos_completos",
    ruta: `/catalogo/${AIRE}/direccion/nueva`,
    accion: SECUENCIA(ESCRIBIR_EN("Busca", "Punta"), CLIC("Punta Pacífica")),
  },
  {
    // Primero un lugar con todo, después uno incompleto: así se ve que la
    // zona del anterior NO quedó pegada.
    n: "D2_direccion_faltan_datos",
    ruta: `/catalogo/${AIRE}/direccion/nueva`,
    accion: SECUENCIA(
      ESCRIBIR_EN("Busca", "Punta"),
      CLIC("Punta Pacífica"),
      ESCRIBIR_EN("Busca", "Nuevo Chorrillo"),
      CLIC("Nuevo Chorrillo"),
    ),
  },
  {
    // Un pin suelto trae la zona pero no la calle ni el barrio.
    n: "D3_direccion_pin_en_el_mapa",
    ruta: `/catalogo/${AIRE}/direccion/nueva`,
    accion: SECUENCIA(ESCRIBIR_EN("Busca", "punto"), CLIC("Punto en el mapa")),
  },
  {
    n: "D4_detalles_adicionales_completados",
    ruta: `/catalogo/${AIRE}/direccion/nueva`,
    accion: SECUENCIA(
      ESCRIBIR_EN("Busca", "Punta"),
      CLIC("Punta Pacífica"),
      ESCRIBIR_EN(
        "dir-detalles",
        "Entrada por la calle lateral, llamar al llegar",
      ),
    ),
  },

  // ── E · Acceso ──
  {
    n: "E1_login_credenciales",
    ruta: "/login?acceso=credenciales",
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ESCRIBIR_EN("Ingresa tu contraseña", "123456"),
      CLIC("Iniciar sesión"),
      ESPERAR(1600),
    ),
  },
  {
    n: "E2_login_conexion_o_servicio",
    ruta: "/login?acceso=servicio",
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ESCRIBIR_EN("Ingresa tu contraseña", "123456"),
      CLIC("Iniciar sesión"),
      ESPERAR(1600),
    ),
  },
  {
    n: "E3_login_cuenta_bloqueada",
    ruta: "/login?acceso=bloqueada",
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ESCRIBIR_EN("Ingresa tu contraseña", "123456"),
      CLIC("Iniciar sesión"),
      ESPERAR(1600),
    ),
  },
  {
    // El alto del teclado abierto, aproximado: 300 px de viewport. Lo que
    // se mira en esta captura es que el botón se alcanza.
    n: "E4_login_con_teclado",
    ruta: "/login",
    alto: 300,
    accion: SECUENCIA(
      ENFOCAR_PASSWORD,
      ESPERAR(400),
      VER_BOTON("Iniciar sesión"),
    ),
  },
  {
    // Las dos de abajo son la misma pantalla, a los 844 pt de un iPhone, con
    // el teclado arriba: primero el campo que se está llenando, después el
    // botón. El alto queda fijo para que se vea el teléfono entero.
    n: "E5_login_teclado_ios_campo",
    ruta: "/login",
    alto: 844,
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ENFOCAR_PASSWORD,
      TECLADO_IOS(),
      DIBUJAR_TECLADO(),
    ),
  },
  {
    n: "E6_login_teclado_ios_boton",
    ruta: "/login",
    alto: 844,
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ENFOCAR_PASSWORD,
      TECLADO_IOS(),
      VER_BOTON_SOBRE_TECLADO("Iniciar sesión"),
      DIBUJAR_TECLADO(),
    ),
  },
  {
    // El caso que de verdad puede taparse: un iPhone SE (375 x 667), que es
    // la pantalla más chica que sigue viva, con su teclado de 260 pt. Acá el
    // contenido NO entra, y por eso se ve para qué sirve el padding al pie:
    // la pantalla se vuelve desplazable y el botón se alcanza igual.
    n: "E7_login_teclado_iphone_se",
    ruta: "/login",
    ancho: 375,
    alto: 667,
    accion: SECUENCIA(
      ESCRIBIR_EN("tu@correo.com", "maria@correo.com"),
      ENFOCAR_PASSWORD,
      TECLADO_IOS(ALTO_TECLADO_SE),
      VER_BOTON_SOBRE_TECLADO("Iniciar sesión", ALTO_TECLADO_SE),
      DIBUJAR_TECLADO(ALTO_TECLADO_SE),
    ),
  },

  // ── F · Garantía ──
  {
    n: "F1_garantia_desde_mis_productos",
    ruta: "/mis-productos",
    accion: SECUENCIA(CLIC("Solicitar garantía"), ESPERAR(900)),
  },
  {
    n: "F2_factura_varios_productos",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-2026-100045"),
      CLIC("Buscar los datos de esta compra"),
    ),
  },
  {
    n: "F3_factura_un_producto",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-2025-884512"),
      CLIC("Buscar los datos de esta compra"),
    ),
  },
  {
    n: "F4_factura_incompleta",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-2026-100047"),
      CLIC("Buscar los datos de esta compra"),
      CLIC("Secadora de ropa"),
    ),
  },
  {
    n: "F5_factura_no_encontrada",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-0000-000000"),
      CLIC("Buscar los datos de esta compra"),
    ),
  },
  {
    n: "F6_factura_sin_elegibles",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-2026-100046"),
      CLIC("Buscar los datos de esta compra"),
    ),
  },
  {
    n: "F7_factura_error",
    ruta: "/garantia/producto?factura=error",
    accion: SECUENCIA(
      ESCRIBIR_EN("factura", "FAC-2026-100045"),
      CLIC("Buscar los datos de esta compra"),
    ),
  },
  {
    n: "F8_errores_por_campo",
    ruta: "/garantia/producto",
    semilla: SIN_BORRADOR_GARANTIA,
    accion: CLIC("Siguiente"),
  },
];

async function esperarPuerto() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PUERTO}/json/version`);
      if (r.ok) return;
    } catch {}
    await dormir(250);
  }
  throw new Error("Chrome no abrió el puerto de depuración");
}

function conectar(url) {
  const ws = new WebSocket(url);
  const pendientes = new Map();
  const oyentes = new Map();
  let id = 0;
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pendientes.has(m.id)) {
      const { resolver, rechazar } = pendientes.get(m.id);
      pendientes.delete(m.id);
      m.error ? rechazar(new Error(m.error.message)) : resolver(m.result);
    } else if (m.method && oyentes.has(m.method)) {
      oyentes.get(m.method).forEach((f) => f(m.params));
      oyentes.delete(m.method);
    }
  });
  return {
    lista: new Promise((r) => ws.addEventListener("open", r)),
    enviar(method, params = {}) {
      const n = ++id;
      ws.send(JSON.stringify({ id: n, method, params }));
      return new Promise((resolver, rechazar) =>
        pendientes.set(n, { resolver, rechazar }),
      );
    },
    unaVez(method) {
      return new Promise((r) => {
        if (!oyentes.has(method)) oyentes.set(method, []);
        oyentes.get(method).push(r);
      });
    },
    cerrar: () => ws.close(),
  };
}

mkdirSync(SALIDA, { recursive: true });

const perfil = mkdtempSync(join(tmpdir(), "mipro-refinamiento-"));
const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-prefers-reduced-motion",
  `--remote-debugging-port=${PUERTO}`,
  `--user-data-dir=${perfil}`,
  "about:blank",
]);

try {
  await esperarPuerto();
  const nueva = await fetch(
    `http://127.0.0.1:${PUERTO}/json/new?${encodeURIComponent("about:blank")}`,
    { method: "PUT" },
  ).then((r) => r.json());

  const cdp = conectar(nueva.webSocketDebuggerUrl);
  await cdp.lista;
  await cdp.enviar("Page.enable");
  await cdp.enviar("Runtime.enable");

  const MEDIR = `(() => {
    let extra = 0;
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && el.clientHeight > 0)
        extra = Math.max(extra, el.scrollHeight - el.clientHeight);
    }
    return ${ALTO_BASE} + Math.ceil(extra);
  })()`;

  const IMAGENES = `(async () => {
    for (let i = 0; i < 40; i++) {
      if ([...document.images].every(im => im.complete)) return 'ok';
      await new Promise(r => setTimeout(r, 250));
    }
    return 'faltan';
  })()`;

  const evaluar = async (expr, promesa = false) => {
    const { result, exceptionDetails } = await cdp.enviar("Runtime.evaluate", {
      expression: expr,
      awaitPromise: promesa,
      returnByValue: true,
    });
    // Sin esto, una acción que rompía devolvía `undefined` y la captura
    // salía igual, con la pantalla sin tocar y la nota vacía. Parecía que
    // había funcionado.
    if (exceptionDetails) {
      const e = exceptionDetails.exception;
      return `ERROR: ${e?.description ?? e?.value ?? exceptionDetails.text}`.split("\n")[0];
    }
    return result.value;
  };

  // `ancho` propio para la captura del iPhone SE, que mide 375 y no 390.
  const metricas = (alto, ancho = ANCHO) =>
    cdp.enviar("Emulation.setDeviceMetricsOverride", {
      width: ancho,
      height: alto,
      deviceScaleFactor: 2,
      mobile: true,
    });

  for (const p of PANTALLAS) {
    if (FILTRO && !p.n.includes(FILTRO)) continue;
    await metricas(ALTO_BASE, p.ancho);
    // Se pasa por about:blank: con hash router, ir de "/#/a" a "/#/b" solo
    // dispara un hashchange, React no se vuelve a montar y lo que quedó
    // abierto en la pantalla anterior se arrastra a esta captura.
    await cdp.enviar("Page.navigate", { url: "about:blank" });
    await dormir(250);

    let nota = "";
    if (p.semilla) {
      // Primero la raíz, para tener el origen de la app y poder escribir
      // sessionStorage. Después el hash.
      let cargada = cdp.unaVez("Page.loadEventFired");
      await cdp.enviar("Page.navigate", { url: `${APP}/#/` });
      await Promise.race([cargada, dormir(8000)]);
      await dormir(500);
      nota = await evaluar(p.semilla);
      await evaluar(`location.hash = ${JSON.stringify("#" + p.ruta)}`);
      await dormir(1200);
    } else {
      const cargada = cdp.unaVez("Page.loadEventFired");
      await cdp.enviar("Page.navigate", { url: `${APP}/#${p.ruta}` });
      await Promise.race([cargada, dormir(8000)]);
      await dormir(900);
    }
    await evaluar(IMAGENES, true);

    if (p.alto) {
      await metricas(p.alto, p.ancho);
      await dormir(300);
    }

    if (p.accion) {
      const r = await evaluar(p.accion, true);
      nota = nota ? `${nota} | ${r}` : r;
    }

    // `alto` fijo: para la pantalla del teclado, donde lo que se quiere
    // fotografiar es justamente una ventana corta.
    let alto = p.alto ?? (await evaluar(MEDIR));
    if (alto !== ALTO_BASE) {
      await metricas(alto, p.ancho);
      await dormir(400);
    }

    const { data } = await cdp.enviar("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    writeFileSync(join(SALIDA, `${p.n}.png`), Buffer.from(data, "base64"));
    console.log(`${p.n.padEnd(30)} ${p.ancho ?? ANCHO}x${alto}  ${nota}`);
  }

  cdp.cerrar();
} finally {
  chrome.kill();
}
