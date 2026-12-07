import { test } from "node:test";
import assert from "node:assert/strict";
import {
  conceptoContratado,
  costoDeInspeccion,
  formaDePagoEfectiva,
  INSPECCION_SE_COMPRA_PRIMERO,
  determinaInspeccion,
  presentarMontoDelConcepto,
  puedePagarTotal,
} from "../src/app/logic/recorridoContratacion.ts";
import { PRECIO_INSPECCION_USD } from "../src/app/logic/solicitudServicio.ts";

// El defecto que estas pruebas encierran: el cuestionario decía "Continuar
// con la inspección" y las pantallas siguientes mostraban el precio del
// servicio. Acá se fija que el concepto y el monto sean los mismos de punta
// a punta, y que el del servicio no se cuele en un recorrido de inspección.

const aire = {
  nombre: "Instalación de aire acondicionado",
  precioDesde: 350,
  costoEvaluacion: 25,
};

const uno = { cantidad: 1 } as const;

// ── Cuándo el recorrido es una inspección ──

test("el SKU que siempre la pide determina inspección, sin preguntar nada", () => {
  assert.equal(determinaInspeccion({ inspeccionObligatoria: true }, {}), true);
});

test("el resultado del cuestionario también la determina", () => {
  assert.equal(determinaInspeccion({}, { condiciones: "inspeccion" }), true);
  assert.equal(determinaInspeccion({}, { condiciones: "estandar" }), false);
  assert.equal(determinaInspeccion({}, {}), false);
});

test("un servicio que necesita inspección se contrata como inspección", () => {
  // La regla del 3 de diciembre: "si el servicio sale 20 por revisión,
  // primero se compra eso". Antes esta prueba afirmaba lo contrario, porque
  // el caso lo resolvían las preguntas del lugar; sin preguntas, un servicio
  // que necesita inspección y la cobra aparte no puede venderse como
  // servicio completo.
  assert.equal(
    determinaInspeccion({ requiereInspeccion: true, inspeccionObligatoria: false }, {}),
    INSPECCION_SE_COMPRA_PRIMERO,
  );
});

test("el servicio que no necesita inspección se sigue comprando como servicio", () => {
  // Son 267 de los 328 artículos del PIM. La regla nueva no los toca.
  assert.equal(
    determinaInspeccion({ requiereInspeccion: false, inspeccionObligatoria: false }, {}),
    false,
  );
});

test("con la inspección obligatoria, el concepto no depende de la constante", () => {
  // Aunque se revierta INSPECCION_SE_COMPRA_PRIMERO, el SKU obligatorio
  // sigue determinando inspección: esa regla es anterior y no se tocó.
  assert.equal(
    determinaInspeccion({ inspeccionObligatoria: true, requiereInspeccion: true }, {}),
    true,
  );
});

// ── Qué cuesta la inspección ──

test("manda el costo del SKU; si no hay, el general", () => {
  assert.equal(costoDeInspeccion({ costoEvaluacion: 25 }), 25);
  assert.equal(costoDeInspeccion({}), PRECIO_INSPECCION_USD);
});

// ── El concepto ──

test("con inspección, el concepto la nombra y cobra su costo", () => {
  const c = conceptoContratado({ ...aire, inspeccionObligatoria: true }, uno);
  assert.equal(c.tipo, "inspeccion");
  assert.equal(c.titulo, "Inspección de Instalación de aire acondicionado");
  assert.equal(c.monto, 25);
  assert.notEqual(c.monto, 350, "nunca el precio del servicio");
});

test("la inspección nunca se escribe con Desde: tiene precio cerrado", () => {
  const c = conceptoContratado({ ...aire, inspeccionObligatoria: true }, uno);
  assert.equal(c.esDesde, false);
  assert.equal(presentarMontoDelConcepto(c), "$25");
});

test("sin inspección, el concepto es el servicio con su total", () => {
  const c = conceptoContratado(aire, { cantidad: 2 });
  assert.equal(c.tipo, "servicio");
  assert.equal(c.titulo, "Instalación de aire acondicionado");
  assert.equal(c.monto, 700);
  assert.equal(c.esDesde, true);
  assert.equal(presentarMontoDelConcepto(c), "Desde $700");
});

test("el adicional de desinstalación suma solo si el cliente lo pidió", () => {
  const con = conceptoContratado(aire, {
    cantidad: 1,
    incluyeDesinstalacion: true,
    precioDesinstalacion: 40,
  });
  assert.equal(con.monto, 390);
  const sin = conceptoContratado(aire, {
    cantidad: 1,
    incluyeDesinstalacion: false,
    precioDesinstalacion: 40,
  });
  assert.equal(sin.monto, 350);
});

test("el adicional del servicio no se cuela en el monto de la inspección", () => {
  const c = conceptoContratado(
    { ...aire, inspeccionObligatoria: true },
    { cantidad: 3, incluyeDesinstalacion: true, precioDesinstalacion: 40 },
  );
  assert.equal(c.monto, 25);
});

test("precioFijo saca el Desde; sin el flag, se mantiene", () => {
  const fijo = conceptoContratado({ ...aire, precioFijo: true }, uno);
  assert.equal(fijo.esDesde, false);
  assert.equal(presentarMontoDelConcepto(fijo), "$350");
});

test("un servicio a cotizar no tiene monto, y eso no es cero", () => {
  const c = conceptoContratado({ nombre: "Remodelación", precioCotizable: true }, uno);
  assert.equal(c.monto, null);
  assert.equal(presentarMontoDelConcepto(c), null);
});

test("un servicio a cotizar con inspección sí tiene monto", () => {
  const c = conceptoContratado(
    { nombre: "Remodelación", precioCotizable: true, inspeccionObligatoria: true },
    uno,
  );
  assert.equal(c.tipo, "inspeccion");
  assert.equal(c.monto, PRECIO_INSPECCION_USD);
});

// ── Cuánto se paga ahora: pago básico o pago total ──
//
// Las dos formas comparten una cosa que no se negocia: la inspección ocurre
// igual. Lo único que cambia es si el servicio se cobra ahora o con la
// cotización.

const conInspeccion = { ...aire, inspeccionObligatoria: true } as const;

test("sin elegir nada se cobra solo la inspección", () => {
  // El predeterminado es el comportamiento que tenía el flujo antes de que
  // la opción existiera: un borrador viejo no cambia de monto solo.
  const c = conceptoContratado(conInspeccion, uno);
  assert.equal(c.tipo, "inspeccion");
  assert.equal(c.monto, 25);
  assert.equal(c.incluyeInspeccion, false);
});

test("pago básico: el monto es el de la inspección", () => {
  const c = conceptoContratado(conInspeccion, { ...uno, formaDePago: "basico" });
  assert.equal(c.tipo, "inspeccion");
  assert.equal(c.monto, 25);
  assert.equal(presentarMontoDelConcepto(c), "$25");
});

test("pago total: el monto es el del servicio, con la inspección adentro", () => {
  const c = conceptoContratado(conInspeccion, { ...uno, formaDePago: "total" });
  assert.equal(c.tipo, "servicio");
  assert.equal(c.titulo, "Instalación de aire acondicionado");
  assert.equal(c.monto, 350);
  assert.equal(c.incluyeInspeccion, true);
  // Sigue siendo "Desde": el precio del servicio no está cerrado aunque se
  // pague por adelantado. Decir "$350" pelado prometería un precio final.
  assert.equal(presentarMontoDelConcepto(c), "Desde $350");
});

test("pago total con cantidad y adicional suma igual que el servicio", () => {
  const c = conceptoContratado(conInspeccion, {
    cantidad: 2,
    formaDePago: "total",
    incluyeDesinstalacion: true,
    precioDesinstalacion: 40,
  });
  assert.equal(c.monto, 350 * 2 + 40);
});

test("un servicio a cotizar no puede ofrecer el pago total", () => {
  // No hay total que cobrar hasta la cotización: ofrecerlo sería pedir un
  // cheque en blanco.
  const cotizable = { ...conInspeccion, precioCotizable: true };
  assert.equal(puedePagarTotal(cotizable), false);
  assert.equal(formaDePagoEfectiva(cotizable, { formaDePago: "total" }), "basico");
  const c = conceptoContratado(cotizable, { ...uno, formaDePago: "total" });
  assert.equal(c.tipo, "inspeccion");
  assert.equal(c.monto, 25);
});

test("un servicio sin precio cargado tampoco", () => {
  const sinPrecio = { nombre: "X", inspeccionObligatoria: true };
  assert.equal(puedePagarTotal(sinPrecio), false);
  assert.equal(formaDePagoEfectiva(sinPrecio, { formaDePago: "total" }), "basico");
});

test("la forma de pago no toca a un servicio que no necesita inspección", () => {
  // Son 267 de los 328 artículos: no tienen inspección que pagar aparte, así
  // que la opción no existe y el concepto es el mismo con cualquier valor.
  const simple = { nombre: "Mantenimiento", precioDesde: 45, precioFijo: true };
  for (const forma of ["basico", "total"] as const) {
    const c = conceptoContratado(simple, { ...uno, formaDePago: forma });
    assert.equal(c.tipo, "servicio");
    assert.equal(c.monto, 45);
    assert.equal(c.incluyeInspeccion, false);
  }
});

test("el pago total de un precio cerrado se escribe sin Desde", () => {
  const cerrado = { ...conInspeccion, precioFijo: true };
  const c = conceptoContratado(cerrado, { ...uno, formaDePago: "total" });
  assert.equal(presentarMontoDelConcepto(c), "$350");
});
