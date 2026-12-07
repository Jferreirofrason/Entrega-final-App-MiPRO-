// QUÉ SE ESTÁ CONTRATANDO EN ESTE RECORRIDO.
//
// El problema que esto resuelve: el botón del cuestionario decía "Continuar
// con la inspección" y a partir de ahí todas las pantallas seguían hablando
// del servicio completo. Configurar decía "Precio del servicio: $350", el
// resumen totalizaba el servicio y la confirmación mostraba ese mismo monto
// como "Total estimado". El cliente creía estar contratando (y pagando) el
// servicio cuando lo que iba a pasar era una inspección de $20.
//
// La causa no era el texto de un botón: era que cada pantalla decidía por su
// cuenta qué mostrar. Acá vive esa decisión UNA vez, y la toman todas:
// ficha, cuestionario, configuración, resumen, pago y confirmación. Si el
// recorrido determina inspección, el concepto y el monto son los de la
// inspección de punta a punta.
//
// Lo que este módulo NO hace, porque no es una regla cerrada del negocio:
// no decide si el cliente puede ELEGIR entre servicio e inspección. Eso lo
// siguen determinando las preguntas del lugar (data/cuestionarioLugar.ts) y
// el flag inspeccionObligatoria del SKU. Ver docs/refinamiento-diciembre.md.
//
// Módulo puro, sin React (node --test).

import { formatearMonto, type ServicioCatalogo } from "./catalogo.ts";
import {
  PRECIO_INSPECCION_USD,
  totalConAdicionales,
  type BorradorServicio,
  type FormaDePago,
} from "./solicitudServicio.ts";

export type TipoDeContratacion = "servicio" | "inspeccion";

export interface ConceptoContratado {
  tipo: TipoDeContratacion;
  /** Lo que el cliente contrata, tal cual se muestra en pantalla. */
  titulo: string;
  /** Monto del recorrido. null cuando todavía no hay precio cerrado. */
  monto: number | null;
  /** true cuando el monto es de referencia y se escribe "Desde $N". */
  esDesde: boolean;
  /**
   * true cuando el monto ya tiene la inspección adentro: es el pago total de
   * un servicio que empieza con una visita. Las pantallas lo dicen, porque
   * si no el cliente ve desaparecer el costo de inspección y no sabe si lo
   * están cobrando dos veces.
   */
  incluyeInspeccion: boolean;
}

/** Los datos del servicio que hacen falta para decidir el concepto. */
export type ServicioParaConcepto = Pick<
  ServicioCatalogo,
  | "nombre"
  | "precioDesde"
  | "precioFijo"
  | "precioCotizable"
  | "requiereInspeccion"
  | "inspeccionObligatoria"
  | "costoEvaluacion"
  | "unidad"
>;

type BorradorParaConcepto = Pick<
  BorradorServicio,
  | "cantidad"
  | "condiciones"
  | "incluyeDesinstalacion"
  | "precioDesinstalacion"
  | "formaDePago"
>;

/**
 * SI UNA INSPECCIÓN NECESARIA SE COMPRA PRIMERO.
 *
 * Decisión del 3 de diciembre de 2026, de Julieta: "si el servicio sale 20
 * por revisión, primero se compra eso". Un servicio que necesita inspección
 * se contrata COMO inspección: se paga la visita, y el servicio se cotiza y
 * se cobra después, cuando el cliente acepta.
 *
 * Qué cambia respecto de antes: el caso intermedio (el PIM lo llama
 * "depende", 39 de los 328 artículos) se resolvía con las preguntas del
 * lugar. Con las preguntas fuera del recorrido
 * (`data/cuestionarioLugar.ts`) ese caso quedaba comprando el servicio
 * completo, y la ficha tenía que prometer que un agente coordinaría la
 * inspección después, fuera de la app, sin forma de cobrarla. Ahora no hay
 * caso intermedio: o el servicio necesita inspección y se compra la
 * inspección, o no la necesita y se compra el servicio.
 *
 * Los 267 artículos marcados "nunca" no cambian: siguen comprándose como
 * servicio.
 *
 * Para volver atrás, esta constante en `false`: vuelve a decidir solo el SKU
 * obligatorio más lo que digan las preguntas.
 */
export const INSPECCION_SE_COMPRA_PRIMERO = true;

/**
 * Si este recorrido se contrata como inspección. Ninguno de los caminos es
 * una elección libre del cliente: el SKU que la pide, el SKU que la puede
 * necesitar, y el resultado de las preguntas del lugar cuando están activas.
 */
export function determinaInspeccion(
  servicio: Pick<
    ServicioParaConcepto,
    "inspeccionObligatoria" | "requiereInspeccion"
  >,
  borrador: Pick<BorradorParaConcepto, "condiciones">,
): boolean {
  if (servicio.inspeccionObligatoria) return true;
  if (INSPECCION_SE_COMPRA_PRIMERO && servicio.requiereInspeccion) return true;
  return borrador.condiciones === "inspeccion";
}

/**
 * Lo que cuesta la inspección de este servicio. El monto por SKU manda; el
 * general es el piso mientras el negocio no cargue el propio. Antes este
 * número estaba escrito a mano en el cuestionario ($20) y leído del SKU en
 * la ficha, así que una misma inspección podía mostrarse con dos precios.
 */
export function costoDeInspeccion(
  servicio: Pick<ServicioParaConcepto, "costoEvaluacion">,
): number {
  return servicio.costoEvaluacion ?? PRECIO_INSPECCION_USD;
}

/**
 * Si a este servicio se le puede ofrecer el pago total.
 *
 * Un servicio marcado `precioCotizable` no tiene monto hasta la cotización:
 * ofrecer "pagá el total" sin saber cuál es el total sería pedir un cheque
 * en blanco. Ahí la única forma de pago es la básica.
 */
export function puedePagarTotal(
  servicio: Pick<ServicioParaConcepto, "precioCotizable" | "precioDesde">,
): boolean {
  return !servicio.precioCotizable && servicio.precioDesde !== undefined;
}

/**
 * La forma de pago que vale para este servicio.
 *
 * El borrador puede traer "total" de un servicio al que esa opción no
 * corresponde (se eligió y después cambió el dato, o se escribió a mano en
 * sessionStorage). En ese caso manda el servicio, no el borrador: se cobra
 * la inspección y nada más, que es el comportamiento seguro.
 */
export function formaDePagoEfectiva(
  servicio: Pick<ServicioParaConcepto, "precioCotizable" | "precioDesde">,
  borrador: Pick<BorradorParaConcepto, "formaDePago">,
): FormaDePago {
  if (borrador.formaDePago !== "total") return "basico";
  return puedePagarTotal(servicio) ? "total" : "basico";
}

/**
 * El concepto del recorrido. Es la única fuente para el título y el monto
 * que muestran el resumen, el pago y la confirmación.
 */
export function conceptoContratado(
  servicio: ServicioParaConcepto,
  borrador: BorradorParaConcepto,
): ConceptoContratado {
  const totalDelServicio = servicio.precioCotizable
    ? null
    : totalConAdicionales(
        servicio.precioDesde,
        borrador.cantidad,
        borrador.incluyeDesinstalacion ? borrador.precioDesinstalacion : undefined,
      );

  if (determinaInspeccion(servicio, borrador)) {
    // Pago total: la visita ocurre igual, pero el cliente paga el servicio
    // estimado ahora en vez de esperar la cotización. El concepto pasa a ser
    // el servicio, con la inspección adentro.
    if (formaDePagoEfectiva(servicio, borrador) === "total") {
      return {
        tipo: "servicio",
        titulo: servicio.nombre,
        monto: totalDelServicio,
        esDesde: !servicio.precioFijo,
        incluyeInspeccion: true,
      };
    }
    return {
      tipo: "inspeccion",
      titulo: `Inspección de ${servicio.nombre}`,
      // La inspección sí tiene precio cerrado: es una visita, no un trabajo
      // a cotizar. Por eso nunca se escribe "Desde".
      monto: costoDeInspeccion(servicio),
      esDesde: false,
      incluyeInspeccion: false,
    };
  }
  return {
    tipo: "servicio",
    titulo: servicio.nombre,
    monto: totalDelServicio,
    // "Desde" salvo que el negocio haya confirmado que el precio es cerrado.
    esDesde: !servicio.precioFijo,
    incluyeInspeccion: false,
  };
}

/**
 * El monto del concepto, escrito. Un solo lugar decide si lleva "Desde",
 * así que dos pantallas no pueden contradecirse sobre el mismo monto.
 */
export function presentarMontoDelConcepto(concepto: ConceptoContratado): string | null {
  if (concepto.monto === null) return null;
  const monto = `$${formatearMonto(concepto.monto)}`;
  return concepto.esDesde ? `Desde ${monto}` : monto;
}
