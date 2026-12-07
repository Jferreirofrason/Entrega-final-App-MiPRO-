// Las facturas que encuentra la búsqueda del paso 1 de garantía.
//
// ⚠️ DATOS FICTICIOS. No hay integración con los sistemas de facturación de
// Cochez ni de Novey, no hay endpoint y la app no accede a la factura de
// nadie. Esta lista existe para poder recorrer la interacción completa y
// discutirla; los números, los montos y los códigos son inventados.
//
// Cuando exista la integración se reemplaza `buscarFacturaDemo` y la
// pantalla no se entera:
//   ENDPOINT: GET /api/facturas/:numero → FacturaDemo
//   y antes de contestar, la validación de propiedad que defina negocio
//   (ver logic/busquedaFactura.ts).
//
// Las dos primeras facturas son las de dos compras que ya existen en
// data/compras.ts, con el mismo número y el mismo producto: buscar por
// factura y entrar desde Mis productos tienen que llevar a lo mismo. Las
// otras son los escenarios que faltaban para poder ver cada situación.
//
// ESCENARIOS (vía query del hash, en #/garantia/producto):
//   ?factura=error     → la consulta falla
//   ?factura=cargando  → nunca contesta, para revisar el estado de espera
//
// NÚMEROS PARA LA DEMOSTRACIÓN:
//   FAC-2025-884512  un producto
//   FAC-2026-100045  tres productos, se elige
//   FAC-2026-100046  ninguno admite garantía por la app
//   FAC-2026-100047  la factura trae el producto con datos incompletos
//   cualquier otro   no se encuentra

import type { FacturaDemo, ResultadoFactura } from "../logic/busquedaFactura";
import { buscarEnFacturas } from "../logic/busquedaFactura";

export type EscenarioFactura = "ok" | "error" | "cargando";

const LATENCIA_MS = 350;

export const FACTURAS_DEMO: FacturaDemo[] = [
  // ── Un solo producto. El caso más corto: no hay nada que elegir. ──
  {
    numero: "FAC-2025-884512",
    fecha: "2025-10-12",
    comercio: "Novey",
    productos: [
      {
        id: "f1-aire",
        nombre: "Aire acondicionado Panasonic 12,000 BTU Inverter",
        marca: "Panasonic",
        tipo: "Aire acondicionado",
        codigo: "NOV-412938",
        modelo: "CS-RE12UKA",
        elegibleGarantia: true,
      },
    ],
  },
  // ── La misma compra que ya está en Mis productos, para que los dos
  //    caminos lleven al mismo producto. ──
  {
    numero: "FAC-2024-447902",
    fecha: "2024-11-28",
    comercio: "Cochez",
    productos: [
      {
        id: "f2-lavadora",
        nombre: "Lavadora Whirlpool carga superior 18 kg",
        marca: "Whirlpool",
        tipo: "Lavadora",
        codigo: "COC-318045",
        modelo: "WTW5057LW",
        elegibleGarantia: true,
      },
    ],
  },
  // ── Varios productos: hay que elegir por cuál es el reclamo. ──
  {
    numero: "FAC-2026-100045",
    fecha: "2026-11-14",
    comercio: "Novey",
    productos: [
      {
        id: "f3-microondas",
        nombre: "Microondas LG 1.1 pies digital",
        marca: "LG",
        tipo: "Microondas",
        codigo: "NOV-620114",
        modelo: "MS1142X",
        elegibleGarantia: true,
      },
      {
        id: "f3-abanico",
        nombre: "Abanico de pie Mabe 16 pulgadas",
        marca: "Mabe",
        tipo: "Abanico",
        codigo: "NOV-620388",
        modelo: "AB16MB",
        elegibleGarantia: true,
      },
      {
        // Un consumible de la misma compra. Aparece en la factura pero no se
        // ofrece: por una extensión eléctrica no se abre un caso de garantía.
        id: "f3-extension",
        nombre: "Extensión eléctrica 3 metros",
        codigo: "NOV-118002",
        elegibleGarantia: false,
      },
    ],
  },
  // ── Ningún producto admite garantía por la app. ──
  {
    numero: "FAC-2026-100046",
    fecha: "2026-10-02",
    comercio: "Cochez",
    productos: [
      {
        id: "f4-pintura",
        nombre: "Pintura acrílica blanca 5 galones",
        codigo: "COC-901233",
        elegibleGarantia: false,
      },
      {
        id: "f4-cemento",
        nombre: "Cemento gris 42.5 kg",
        codigo: "COC-901887",
        elegibleGarantia: false,
      },
    ],
  },
  // ── La factura existe pero viene corta: solo la descripción y el código.
  //    Lo que falta se pide, no se completa con algo parecido. ──
  {
    numero: "FAC-2026-100047",
    fecha: "2026-09-27",
    comercio: "Novey",
    productos: [
      {
        id: "f5-secadora",
        nombre: "Secadora de ropa 22 libras",
        codigo: "NOV-701554",
        elegibleGarantia: true,
      },
    ],
  },
];

export function leerEscenarioFactura(search: string): EscenarioFactura {
  const crudo = new URLSearchParams(search).get("factura");
  return crudo === "error" || crudo === "cargando" ? crudo : "ok";
}

/**
 * Consulta una factura. La demora simulada es la misma que usa el resto del
 * prototipo, para que el estado de espera se vea igual en todas partes.
 */
export function buscarFacturaDemo(
  numero: string,
  escenario: EscenarioFactura = "ok",
): Promise<ResultadoFactura> {
  return new Promise((resolve, reject) => {
    // "cargando" nunca resuelve: es para revisar el estado de espera.
    if (escenario === "cargando") return;
    setTimeout(() => {
      if (escenario === "error") {
        reject(new Error("No se pudo consultar la factura"));
        return;
      }
      resolve(buscarEnFacturas(numero, FACTURAS_DEMO));
    }, LATENCIA_MS);
  });
}
