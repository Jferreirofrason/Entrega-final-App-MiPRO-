// Capturas numeradas de la pantalla de acceso (login).
//
//   npm run dev -- --port 5197 --strictPort      (en otra terminal)
//   node docs/capturar-hu-login.mjs
//
// Dos pasos por figura: primero la foto de la pantalla a 390 px, después la
// misma foto compuesta con los globos amarillos numerados al margen. El
// número de cada globo es la fila de la tabla que acompaña a la captura en
// el documento: no se escriben a mano en ningún lado.
//
// Los puntos se MIDEN en el DOM, no se estiman: si la pantalla cambia, el
// globo se mueve solo. Si un selector deja de encontrar su elemento, el
// script corta con el nombre del punto en vez de dibujar un número torcido.
//
// Las tres capturas con el teclado de iOS dibujado encima NO salen de acá:
// las hace docs/capturar-refinamiento.mjs (E5, E6, E7), que ya tiene el
// mecanismo para simular el alto del teclado y dibujarlo. Acá van los
// estados de la pantalla, no la prueba del teclado.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";

const APP = process.env.APP ?? "http://localhost:5197";
const SALIDA = fileURLToPath(new URL("./capturas-hu-login/", import.meta.url));
const FILTRO = process.argv[2] ?? "";
const PUERTO = 9382;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const ANCHO = 390;
const MARGEN = 62; // el aire de cada lado donde van los números

// El login no guarda nada en sessionStorage, pero se limpia igual para que
// una corrida no herede nada de la anterior.
const limpiar = "sessionStorage.clear();true";

// --- Cómo se nombra un elemento para medirlo ---------------------------

/** Ayudas disponibles dentro de la página al medir. */
const AYUDAS = `
  const uno = (sel) => document.querySelector(sel);
  const rotulo = (t) => [...document.querySelectorAll('button')].find(
    (e) => (e.getAttribute('aria-label') || '') === t);
  // Por el nombre visible de un título no sirve: Bebas Neue lo muestra en
  // mayúsculas, pero el texto del DOM conserva la caja original.
  const texto = (t) => [...document.querySelectorAll('h1,p,span,button,label')]
    .filter((e) => (e.textContent || '').trim() === t)
    .sort((a, b) => a.getElementsByTagName('*').length - b.getElementsByTagName('*').length)[0];
  const empieza = (t) => [...document.querySelectorAll('span,p,label')]
    .find((e) => (e.textContent || '').trim().startsWith(t) && e.children.length === 0);
  const aviso = () => document.querySelector('[role="alert"]');
  // El recuadro del aviso tiene la barra de color en el borde izquierdo:
  // para señalarla se mide una franja de 3 px sobre ese mismo borde.
  const barraDelAviso = () => {
    const r = aviso().getBoundingClientRect();
    return { x: r.x, y: r.y, width: 3, height: r.height };
  };
`;

/**
 * Mide los puntos de una pantalla.
 * `puntos` es una lista de { n, lado, buscar }, donde `buscar` es una
 * expresión que devuelve el elemento (o un rectángulo ya armado).
 */
const medir = (puntos, clip) => `(() => {
  ${AYUDAS}
  const base = ${clip ? clip : "{ x: 0, y: 0 }"};
  const salida = [];
  for (const p of ${JSON.stringify(puntos.map(({ n, lado }) => ({ n, lado })))}) salida.push(p);
  const rects = [
    ${puntos
      .map(
        ({ buscar }) => `(() => {
      const e = ${buscar};
      if (!e) throw new Error('no encontré el punto');
      const r = e.getBoundingClientRect ? e.getBoundingClientRect() : e;
      return { x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height };
    })()`,
      )
      .join(",\n    ")}
  ];
  return salida.map((p, i) => ({ ...p, ...rects[i] }));
})()`;

// --- Recortes ----------------------------------------------------------

/** La franja que va del borde de arriba de A al borde de abajo de B. */
const franja = (selA, selB, aire = 12) => `(() => {
  const a = document.querySelector(${JSON.stringify(selA)});
  const b = document.querySelector(${JSON.stringify(selB)});
  if (!a || !b) throw new Error('no encontré la franja');
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const y = Math.max(0, Math.floor(ra.top - ${aire}));
  return { x: 0, y, width: 390, height: Math.ceil(rb.bottom + ${aire}) - y };
})()`;

/** La franja de un solo elemento, buscado por su texto exacto. */
const franjaTexto = (t, aire = 14) => `(() => {
  ${AYUDAS}
  const e = texto(${JSON.stringify(t)});
  if (!e) throw new Error('no encontré: ' + ${JSON.stringify(t)});
  const r = e.getBoundingClientRect();
  const y = Math.max(0, Math.floor(r.top - ${aire}));
  return { x: 0, y, width: 390, height: Math.ceil(r.bottom + ${aire}) - y };
})()`;

/** La franja del recuadro de aviso. */
const franjaAviso = (aire = 14) => `(() => {
  ${AYUDAS}
  const r = aviso().getBoundingClientRect();
  const y = Math.max(0, Math.floor(r.top - ${aire}));
  return { x: 0, y, width: 390, height: Math.ceil(r.bottom + ${aire}) - y };
})()`;

// --- Pasos que arman cada estado ---------------------------------------

/** Escribe en un campo controlado por React (setter nativo + evento). */
const escribir = (sel, valor) => `(() => {
  const campo = document.querySelector(${JSON.stringify(sel)});
  if (!campo) throw new Error('no encontré el campo ' + ${JSON.stringify(sel)});
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype, 'value').set;
  setter.call(campo, ${JSON.stringify(valor)});
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
})()`;

// Enfocar un campo en una ventana headless tiene una trampa: Chrome marca
// el elemento como activo pero NO dispara los eventos de foco, porque la
// ventana del navegador no está enfocada (document.hasFocus() es false).
// React escucha `focusin`, así que se despacha a mano: es el mismo camino
// que recorre un toque de verdad, no un estilo puesto a dedo.
const enfocar = (sel) => `(() => {
  const campo = document.querySelector(${JSON.stringify(sel)});
  if (!campo) throw new Error('no encontré el campo');
  campo.focus();
  campo.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  // Que la foto no mienta: si el manejador de foco no corrió, el estado no
  // se armó y es mejor cortar que publicar una captura en reposo. Se mira
  // el estilo en línea, que es lo que escribe el manejador; el computado no
  // sirve de control porque en headless la variable de color no se resuelve
  // al consultarla, aunque sí se dibuja.
  if (campo.style.borderColor !== 'var(--primary-yellow)')
    throw new Error('el campo no quedó enfocado: ' + campo.style.borderColor);
  return campo.style.borderColor;
})()`;

const tocar = (texto) => `(() => {
  const b = [...document.querySelectorAll('button')].find(
    (e) => (e.getAttribute('aria-label') || '') === ${JSON.stringify(texto)}
      || (e.textContent || '').trim() === ${JSON.stringify(texto)},
  );
  if (!b) throw new Error('no encontré: ' + ${JSON.stringify(texto)});
  b.click();
  return true;
})()`;

// El estado "Ingresando..." dura 1200 ms y no alcanza para medir y
// fotografiar. En vez de correr contra el reloj se congela: se anula el
// temporizador de esa espera, así la pantalla se queda en ese estado.
const CONGELAR_ESPERA = `(() => {
  const original = window.setTimeout;
  window.setTimeout = function (f, t) {
    if (t === 1200) return 0;
    return original.call(window, f, t);
  };
  return true;
})()`;

const CREDENCIALES = [
  escribir("#login-correo", "maria.gonzalez@correo.com"),
  escribir("#login-contrasena", "unaClaveCualquiera"),
];

// --- Las figuras -------------------------------------------------------

const FIGURAS = [
  {
    // La pantalla completa, vacía. El fondo llega hasta abajo: no hay hoja
    // blanca ni tarjeta, y debajo del registro no va nada.
    nombre: "p1-pantalla",
    ruta: "/login",
    antes: limpiar,
    recorte: `({ x: 0, y: 0, width: 390, height: 844 })`,
    puntos: [
      { n: 1, lado: "der", buscar: `uno('img[alt="MiPRO"]')` },
      { n: 2, lado: "izq", buscar: `uno('h1')` },
      { n: 3, lado: "izq", buscar: `uno('label[for="login-correo"]')` },
      { n: 4, lado: "der", buscar: `uno('#login-correo')` },
      { n: 5, lado: "izq", buscar: `uno('label[for="login-contrasena"]')` },
      { n: 6, lado: "der", buscar: `uno('#login-contrasena')` },
      { n: 7, lado: "der", buscar: `rotulo('Mostrar contraseña')` },
      { n: 8, lado: "der", buscar: `texto('¿Olvidaste tu contraseña?')` },
      { n: 9, lado: "izq", buscar: `texto('Iniciar sesión')` },
      { n: 10, lado: "izq", buscar: `texto('Regístrate aquí')` },
    ],
  },
  {
    // Los dos campos en reposo.
    nombre: "p2-campos-en-reposo",
    ruta: "/login",
    antes: limpiar,
    recorte: franja('label[for="login-correo"]', "#login-contrasena"),
    puntos: [
      { n: 1, lado: "izq", buscar: `uno('label[for="login-correo"]')` },
      { n: 2, lado: "der", buscar: `uno('#login-correo')` },
      { n: 3, lado: "izq", buscar: `uno('label[for="login-contrasena"]')` },
      { n: 4, lado: "der", buscar: `rotulo('Mostrar contraseña')` },
    ],
  },
  {
    // Campo enfocado: el borde amarillo es lo único que cambia.
    nombre: "p3-campo-enfocado",
    ruta: "/login",
    antes: limpiar,
    toques: [enfocar("#login-correo")],
    recorte: franja('label[for="login-correo"]', "#login-correo"),
    puntos: [{ n: 1, lado: "der", buscar: `uno('#login-correo')` }],
  },
  {
    // Contraseña a la vista.
    nombre: "p4-contrasena-a-la-vista",
    ruta: "/login",
    antes: limpiar,
    toques: [
      escribir("#login-contrasena", "unaClaveCualquiera"),
      tocar("Mostrar contraseña"),
    ],
    recorte: franja('label[for="login-contrasena"]', "#login-contrasena"),
    puntos: [
      { n: 1, lado: "izq", buscar: `uno('#login-contrasena')` },
      { n: 2, lado: "der", buscar: `rotulo('Ocultar contraseña')` },
    ],
  },
  {
    // Validación al tocar el botón con los campos vacíos.
    nombre: "p5-validacion",
    ruta: "/login",
    antes: limpiar,
    toques: [tocar("Iniciar sesión")],
    recorte: franja('label[for="login-correo"]', "#login-contrasena", 16),
    puntos: [
      { n: 1, lado: "der", buscar: `uno('#login-correo')` },
      { n: 2, lado: "izq", buscar: `texto('Ingresa tu correo electrónico')` },
      { n: 3, lado: "izq", buscar: `texto('Ingresa tu contraseña')` },
    ],
  },
  {
    // Correo con formato inválido: el otro mensaje de validación.
    nombre: "p6-correo-invalido",
    ruta: "/login",
    antes: limpiar,
    toques: [
      escribir("#login-correo", "maria.gonzalez"),
      tocar("Iniciar sesión"),
    ],
    recorte: franjaTexto("Correo inválido", 44),
    puntos: [{ n: 1, lado: "izq", buscar: `texto('Correo inválido')` }],
  },
  {
    // Fallo de credenciales: aviso rojo y los dos campos marcados.
    nombre: "p7-fallo-credenciales",
    ruta: "/login?acceso=credenciales",
    antes: limpiar,
    toques: [...CREDENCIALES, tocar("Iniciar sesión")],
    espera: 1600,
    recorte: franja('label[for="login-correo"]', '[role="alert"]', 16),
    puntos: [
      { n: 1, lado: "der", buscar: `uno('#login-correo')` },
      { n: 2, lado: "der", buscar: `uno('#login-contrasena')` },
      { n: 3, lado: "izq", buscar: `barraDelAviso()` },
      { n: 4, lado: "izq", buscar: `aviso().querySelector('svg')` },
      { n: 5, lado: "der", buscar: `aviso().querySelector('p')` },
    ],
  },
  {
    // Conexión o servicio: mismo texto para los dos, y los campos NO se
    // marcan, porque no hay nada que revisar ahí.
    nombre: "p8-fallo-servicio",
    ruta: "/login?acceso=servicio",
    antes: limpiar,
    toques: [...CREDENCIALES, tocar("Iniciar sesión")],
    espera: 1600,
    recorte: franja('label[for="login-correo"]', '[role="alert"]', 16),
    puntos: [
      { n: 1, lado: "der", buscar: `uno('#login-correo')` },
      { n: 2, lado: "izq", buscar: `barraDelAviso()` },
      { n: 3, lado: "der", buscar: `aviso().querySelector('p')` },
    ],
  },
  {
    // Cuenta bloqueada: el único aviso con segunda línea.
    nombre: "p9-cuenta-bloqueada",
    ruta: "/login?acceso=bloqueada",
    antes: limpiar,
    toques: [...CREDENCIALES, tocar("Iniciar sesión")],
    espera: 1600,
    recorte: franjaAviso(18),
    puntos: [
      { n: 1, lado: "der", buscar: `aviso().querySelectorAll('p')[0]` },
      { n: 2, lado: "der", buscar: `aviso().querySelectorAll('p')[1]` },
    ],
  },
  {
    // Envío en curso.
    nombre: "p10-ingresando",
    ruta: "/login",
    antes: limpiar,
    toques: [CONGELAR_ESPERA, ...CREDENCIALES, tocar("Iniciar sesión")],
    recorte: franjaTexto("Ingresando...", 20),
    puntos: [{ n: 1, lado: "izq", buscar: `texto('Ingresando...')` }],
  },
];
// --- La página de composición -----------------------------------------

/**
 * Arma el HTML que pega los números al costado de la foto.
 *
 * El globo se alinea con su elemento. Cuando dos caen demasiado cerca, el de
 * abajo se corre hacia abajo y la guía sale en diagonal: un número torcido se
 * sigue leyendo, dos globos encimados no.
 */
function composicion(dataUrl, altoFoto, puntos) {
  const SEPARACION = 28;
  const RADIO = 12;

  // El punto al que apunta la guía: el alto del elemento, o 14 abajo de su
  // borde cuando es alto. Los globos se ordenan por ese mismo valor, así las
  // guías no se cruzan entre sí.
  const anclaY = (p) => p.y + Math.min(p.h / 2, 14);

  // A la misma altura (dentro de 8 px) manda el orden de la tabla.
  const orden = (a, b) =>
    Math.abs(anclaY(a) - anclaY(b)) < 8
      ? a.n - b.n
      : anclaY(a) - anclaY(b);

  const porLado = { izq: [], der: [] };
  for (const p of [...puntos].sort(orden)) {
    const lista = porLado[p.lado];
    const deseado = Math.max(anclaY(p), RADIO + 2);
    const ultimo = lista.length ? lista[lista.length - 1].cy : -Infinity;
    lista.push({ ...p, cy: Math.max(deseado, ultimo + SEPARACION) });
  }

  const todos = [...porLado.izq, ...porLado.der];
  // El lienzo crece si los globos no entran en el alto de la foto.
  const alto = Math.max(
    altoFoto,
    Math.ceil(Math.max(...todos.map((p) => p.cy)) + RADIO + 4),
  );

  const marcas = todos
    .map((p) => {
      const izq = p.lado === "izq";
      const cx = izq ? MARGEN / 2 : MARGEN + ANCHO + MARGEN / 2;
      // La guía apunta al borde del elemento, del lado por el que entra.
      const ax = izq ? MARGEN + p.x : MARGEN + p.x + p.w;
      const ay = Math.min(Math.max(anclaY(p), 2), altoFoto - 2);
      const bx = izq ? cx + RADIO : cx - RADIO;
      return `
      <line x1="${bx}" y1="${p.cy}" x2="${ax}" y2="${ay}"
            stroke="#929292" stroke-width="1" />
      <circle cx="${ax}" cy="${ay}" r="2" fill="#929292" />
      <circle cx="${cx}" cy="${p.cy}" r="${RADIO}" fill="#FFEE00" />
      <text x="${cx}" y="${p.cy + 4}" text-anchor="middle"
            font-family="Helvetica, Arial, sans-serif" font-size="12"
            font-weight="600" fill="#000">${p.n}</text>`;
    })
    .join("");

  const ancho = MARGEN * 2 + ANCHO;

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #fff; }
    .lienzo { position: relative; width: ${ancho}px; height: ${alto}px; }
    .foto { position: absolute; left: ${MARGEN}px; top: 0; width: ${ANCHO}px;
            height: ${altoFoto}px; display: block; }
    svg { position: absolute; left: 0; top: 0; }
  </style></head><body>
    <div class="lienzo">
      <img class="foto" src="${dataUrl}">
      <svg width="${ancho}" height="${alto}">${marcas}</svg>
    </div>
  </body></html>`;

  return { html, ancho, alto };
}

// --- Mecánica de Chrome (la misma del resto de los scripts) -----------

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function esperarPuerto() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PUERTO}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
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

const perfil = mkdtempSync(join(tmpdir(), "mipro-plantilla-"));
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
  // Sin esto, una pestaña headless no está "enfocada" y el estado de foco de
  // un campo no se dibuja: la captura del borde amarillo salía en reposo.
  await cdp.enviar("Emulation.setFocusEmulationEnabled", { enabled: true });

  const MEDIR_ALTO = `(() => {
    const ALTO_BASE = window.innerHeight;
    let extra = 0;
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && el.clientHeight > 0)
        extra = Math.max(extra, el.scrollHeight - el.clientHeight);
    }
    return ALTO_BASE + Math.ceil(extra);
  })()`;

  const IMAGENES_LISTAS = `(async () => {
    for (let i = 0; i < 60; i++) {
      if ([...document.images].every((im) => im.complete)) return true;
      await new Promise((r) => setTimeout(r, 250));
    }
    return false;
  })()`;

  const evaluar = async (expr, esperarPromesa = false) => {
    const { result, exceptionDetails } = await cdp.enviar("Runtime.evaluate", {
      expression: expr,
      awaitPromise: esperarPromesa,
      returnByValue: true,
    });
    if (exceptionDetails)
      throw new Error(
        [
          exceptionDetails.text,
          exceptionDetails.exception?.description ??
            exceptionDetails.exception?.value,
        ]
          .filter(Boolean)
          .join(" · "),
      );
    return result.value;
  };

  const metricas = (ancho, alto) =>
    cdp.enviar("Emulation.setDeviceMetricsOverride", {
      width: ancho,
      height: alto,
      deviceScaleFactor: 2,
      mobile: ancho === ANCHO,
    });

  const navegar = async (url) => {
    const cargada = cdp.unaVez("Page.loadEventFired");
    await cdp.enviar("Page.navigate", { url });
    await Promise.race([cargada, dormir(8000)]);
    await dormir(400);
  };

  for (const fig of FIGURAS) {
    if (FILTRO && !fig.nombre.includes(FILTRO)) continue;
    const altoBase = fig.alto ?? 844;
    await metricas(ANCHO, altoBase);
    await navegar(`${APP}/#${fig.ruta}`);

    if (fig.antes) {
      await evaluar(fig.antes);
      const recargada = cdp.unaVez("Page.loadEventFired");
      await cdp.enviar("Page.reload");
      await Promise.race([recargada, dormir(8000)]);
      await dormir(500);
    }

    for (const toque of fig.toques ?? []) {
      await evaluar(toque);
      await dormir(350);
    }

    // Los avisos de fallo tardan: el envío simulado contesta a los 1200 ms.
    if (fig.espera) await dormir(fig.espera);

    // Escribir en un campo controlado por React: poner `value` a mano no
    // alcanza, porque React no se entera y en el próximo render lo pisa.
    // Hay que usar el setter nativo y después disparar el evento.
    if (fig.escribir) {
      await evaluar(`(() => {
        const campo = document.querySelector(${JSON.stringify(fig.escribir.selector)});
        if (!campo) throw new Error('no encontré el campo');
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype, 'value').set;
        setter.call(campo, ${JSON.stringify(fig.escribir.valor)});
        campo.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      })()`);
      await dormir(400);
    }

    // Una hoja abierta o un recorte se quedan con el alto de la ventana: la
    // hoja está anclada al borde, estirar el alto la dejaría en el aire.
    const alto =
      fig.recorte || (fig.toques ?? []).length > 0
        ? altoBase
        : await evaluar(MEDIR_ALTO);
    if (alto !== altoBase) {
      await metricas(ANCHO, alto);
      await dormir(400);
    }

    await evaluar(IMAGENES_LISTAS, true);
    await dormir(300);

    const clip = fig.recorte ? await evaluar(fig.recorte) : null;
    const puntos = await evaluar(medir(fig.puntos, fig.recorte));

    const { data } = await cdp.enviar("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
      ...(clip ? { clip: { ...clip, scale: 2 } } : {}),
    });

    // Segundo paso: la foto, ya sacada, se compone con sus números.
    const altoFoto = clip ? clip.height : alto;
    const { html, ancho, alto: altoLienzo } = composicion(
      `data:image/png;base64,${data}`,
      altoFoto,
      puntos,
    );
    await metricas(ancho, altoLienzo);
    await navegar(
      `data:text/html;charset=utf-8,${encodeURIComponent(html)}`,
    );
    await evaluar(IMAGENES_LISTAS, true);
    await dormir(250);

    const compuesta = await cdp.enviar("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    writeFileSync(
      join(SALIDA, `${fig.nombre}.png`),
      Buffer.from(compuesta.data, "base64"),
    );
    console.log(
      `${fig.nombre.padEnd(22)} ${ancho}x${String(altoLienzo).padEnd(5)} ${puntos.length} números`,
    );
  }

  cdp.cerrar();
} finally {
  chrome.kill();
}
