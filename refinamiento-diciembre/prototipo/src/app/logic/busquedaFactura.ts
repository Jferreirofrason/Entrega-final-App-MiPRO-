// BUSCAR LA COMPRA POR EL NÚMERO DE FACTURA.
//
// Para qué: el paso 1 de garantía pide nueve datos que están todos en el
// mismo papel. Si la persona ya está escribiendo el número de la factura,
// el resto se puede traer de ahí en lugar de hacerle copiar marca, modelo y
// código de una etiqueta que suele estar detrás del equipo.
//
// ⚠️ ESTO ES UNA EXPLORACIÓN FUNCIONAL CON DATOS FICTICIOS. No hay
// integración, no hay endpoint y la app no accede a facturas de nadie: lo
// que se busca es una lista fija del prototipo (data/facturas.ts). Lo que
// se está probando acá es el DISEÑO de la interacción y sus seis
// situaciones, para poder discutirlo con algo a la vista.
//
// Lo que falta del lado del negocio, y queda explícito como pendiente:
//
// - De dónde salen las facturas (Cochez y Novey son dos sistemas) y con qué
//   endpoint se consultan.
// - Cómo se valida que la factura sea de quien la está consultando. Con el
//   número solo, cualquiera que lo tenga ve qué compró otra persona: hace
//   falta una regla de propiedad (cuenta, documento, teléfono del ticket) y
//   la define negocio, no el prototipo.
// - Qué productos de una factura admiten garantía por la app.
// - Cuánto tiempo atrás se puede consultar.
//
// Módulo puro, sin React (node --test).

import type { CampoPaso1 } from "./solicitudGarantia.ts";

export interface ProductoDeFactura {
  id: string;
  /** Nombre tal como lo imprime la factura. */
  nombre: string;
  marca?: string;
  /** Tipo de producto, con el vocabulario del formulario. */
  tipo?: string;
  /** Código de producto (SKU). */
  codigo?: string;
  modelo?: string;
  /**
   * Si por este producto se puede pedir garantía desde la app. Lo decide
   * negocio; el prototipo solo lo refleja.
   */
  elegibleGarantia: boolean;
}

export interface FacturaDemo {
  numero: string;
  /** ISO, como la pide el formulario. */
  fecha: string;
  comercio: string;
  productos: ProductoDeFactura[];
}

export type ResultadoFactura =
  /** La factura existe y tiene al menos un producto con garantía por la app. */
  | { estado: "encontrada"; factura: FacturaDemo; elegibles: ProductoDeFactura[] }
  /** La factura existe, pero por ninguno de sus productos se pide garantía acá. */
  | { estado: "sin-elegibles"; factura: FacturaDemo }
  /** No hay ninguna factura con ese número. */
  | { estado: "sin-resultado" };

/**
 * El número, comparable.
 *
 * La gente escribe "FAC-2025-884512", "fac 2025 884512" o "2025884512", y
 * las tres son la misma factura. Se comparan solo las letras y los números.
 */
export function normalizarNumeroFactura(valor: string): string {
  return valor.replace(/[^0-9a-zA-Z]/g, "").toUpperCase();
}

/** Busca una factura por su número, sin importar cómo esté escrito. */
export function buscarEnFacturas(
  numero: string,
  facturas: FacturaDemo[],
): ResultadoFactura {
  const buscado = normalizarNumeroFactura(numero);
  if (!buscado) return { estado: "sin-resultado" };
  const factura = facturas.find((f) => normalizarNumeroFactura(f.numero) === buscado);
  if (!factura) return { estado: "sin-resultado" };
  const elegibles = factura.productos.filter((p) => p.elegibleGarantia);
  if (elegibles.length === 0) return { estado: "sin-elegibles", factura };
  return { estado: "encontrada", factura, elegibles };
}

/**
 * Qué datos del formulario NO vienen en la factura para este producto.
 *
 * La factura no siempre trae todo: hay comercios que imprimen la
 * descripción y el precio y nada más. Lo que no viene se deja vacío y lo
 * completa la persona; nunca se rellena con algo parecido para que el
 * formulario pase.
 */
export function datosQueFaltan(producto: ProductoDeFactura): CampoPaso1[] {
  const faltan: CampoPaso1[] = [];
  if (!producto.marca?.trim()) faltan.push("marca");
  if (!producto.tipo?.trim()) faltan.push("tipo");
  if (!producto.codigo?.trim()) faltan.push("codigo");
  if (!producto.modelo?.trim()) faltan.push("modelo");
  return faltan;
}

/** Los comercios que ofrece el formulario. */
export const COMERCIOS_DEL_FORMULARIO = ["Novey", "Cochez", "Otro comercio"] as const;

/**
 * El comercio de la factura, dicho como lo nombra el formulario.
 *
 * Un comercio que el formulario no lista se mapea a "Otro comercio" en vez
 * de dejar el campo vacío o agregar una opción que negocio no definió.
 */
export function comercioDelFormulario(comercio: string): string {
  const encontrado = COMERCIOS_DEL_FORMULARIO.find(
    (c) => c.toLowerCase() === comercio.trim().toLowerCase(),
  );
  return encontrado ?? "Otro comercio";
}

export interface PrecargaDeFactura {
  numeroFactura: string;
  fechaCompra: string;
  comercio: string;
  marca: string;
  tipo: string;
  codigo: string;
  modelo: string;
  alias: string;
}

/**
 * Los campos del paso 1, armados con lo que trae la factura.
 *
 * El alias arranca con el nombre que imprime la factura: es lo que la
 * persona reconoce, y lo puede cambiar. El número de serie NO sale de acá:
 * no está en ninguna factura, y es el único campo opcional del paso.
 */
export function precargaDesdeFactura(
  factura: FacturaDemo,
  producto: ProductoDeFactura,
): PrecargaDeFactura {
  return {
    numeroFactura: factura.numero,
    fechaCompra: factura.fecha,
    comercio: comercioDelFormulario(factura.comercio),
    marca: producto.marca ?? "",
    tipo: producto.tipo ?? "",
    codigo: producto.codigo ?? "",
    modelo: producto.modelo ?? "",
    alias: producto.nombre,
  };
}
