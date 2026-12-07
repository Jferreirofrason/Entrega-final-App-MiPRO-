import { test } from "node:test";
import assert from "node:assert/strict";
import {
  type FacturaDemo,
  buscarEnFacturas,
  comercioDelFormulario,
  datosQueFaltan,
  normalizarNumeroFactura,
  precargaDesdeFactura,
} from "../src/app/logic/busquedaFactura.ts";
import { faltantesPaso1 } from "../src/app/logic/solicitudGarantia.ts";

const completa: FacturaDemo = {
  numero: "FAC-2026-100045",
  fecha: "2026-11-14",
  comercio: "Novey",
  productos: [
    {
      id: "micro",
      nombre: "Microondas LG 1.1 pies digital",
      marca: "LG",
      tipo: "Microondas",
      codigo: "NOV-620114",
      modelo: "MS1142X",
      elegibleGarantia: true,
    },
    {
      id: "extension",
      nombre: "Extensión eléctrica 3 metros",
      codigo: "NOV-118002",
      elegibleGarantia: false,
    },
  ],
};

const sinElegibles: FacturaDemo = {
  numero: "FAC-2026-100046",
  fecha: "2026-10-02",
  comercio: "Cochez",
  productos: [
    { id: "pintura", nombre: "Pintura acrílica blanca", elegibleGarantia: false },
  ],
};

const incompleta: FacturaDemo = {
  numero: "FAC-2026-100047",
  fecha: "2026-09-27",
  comercio: "Novey",
  productos: [
    {
      id: "secadora",
      nombre: "Secadora de ropa 22 libras",
      codigo: "NOV-701554",
      elegibleGarantia: true,
    },
  ],
};

const FACTURAS = [completa, sinElegibles, incompleta];

// ── Cómo se escribe el número ──

test("el número se compara sin guiones, espacios ni mayúsculas", () => {
  assert.equal(normalizarNumeroFactura("FAC-2026-100045"), "FAC2026100045");
  assert.equal(normalizarNumeroFactura(" fac 2026 100045 "), "FAC2026100045");
  assert.equal(normalizarNumeroFactura("fac2026100045"), "FAC2026100045");
});

test("las tres formas de escribir la misma factura la encuentran", () => {
  for (const escrito of ["FAC-2026-100045", "fac 2026 100045", "FAC2026100045"]) {
    const r = buscarEnFacturas(escrito, FACTURAS);
    assert.equal(r.estado, "encontrada", `falló con "${escrito}"`);
  }
});

// ── Las situaciones ──

test("una factura con un solo producto elegible lo devuelve solo", () => {
  const r = buscarEnFacturas("FAC-2026-100047", FACTURAS);
  assert.equal(r.estado, "encontrada");
  if (r.estado !== "encontrada") return;
  assert.equal(r.elegibles.length, 1);
});

test("lo que no admite garantía por la app no se ofrece", () => {
  const r = buscarEnFacturas("FAC-2026-100045", FACTURAS);
  assert.equal(r.estado, "encontrada");
  if (r.estado !== "encontrada") return;
  assert.equal(r.factura.productos.length, 2);
  assert.equal(r.elegibles.length, 1);
  assert.equal(r.elegibles[0]?.id, "micro");
});

test("una factura sin ningún producto elegible se distingue de una que no existe", () => {
  // Son dos mensajes distintos: una existe y no se puede reclamar por acá;
  // la otra no apareció. Decirle lo mismo a las dos manda a revisar un
  // número que estaba bien.
  assert.equal(buscarEnFacturas("FAC-2026-100046", FACTURAS).estado, "sin-elegibles");
  assert.equal(buscarEnFacturas("FAC-0000-000000", FACTURAS).estado, "sin-resultado");
});

test("sin número no se busca nada", () => {
  assert.equal(buscarEnFacturas("", FACTURAS).estado, "sin-resultado");
  assert.equal(buscarEnFacturas("   ", FACTURAS).estado, "sin-resultado");
});

// ── Qué se precarga ──

test("la precarga trae los datos de la factura y el nombre impreso", () => {
  const datos = precargaDesdeFactura(completa, completa.productos[0]!);
  assert.equal(datos.numeroFactura, "FAC-2026-100045");
  assert.equal(datos.fechaCompra, "2026-11-14");
  assert.equal(datos.comercio, "Novey");
  assert.equal(datos.marca, "LG");
  assert.equal(datos.tipo, "Microondas");
  assert.equal(datos.codigo, "NOV-620114");
  assert.equal(datos.modelo, "MS1142X");
  assert.equal(datos.alias, "Microondas LG 1.1 pies digital");
});

test("lo que la factura no trae queda vacío, no se parece a nada", () => {
  const datos = precargaDesdeFactura(incompleta, incompleta.productos[0]!);
  assert.equal(datos.marca, "");
  assert.equal(datos.tipo, "");
  assert.equal(datos.modelo, "");
  assert.equal(datos.codigo, "NOV-701554");
  assert.deepEqual(datosQueFaltan(incompleta.productos[0]!), ["marca", "tipo", "modelo"]);
  assert.deepEqual(datosQueFaltan(completa.productos[0]!), []);
});

test("un comercio que el formulario no lista cae en Otro comercio", () => {
  assert.equal(comercioDelFormulario("Novey"), "Novey");
  assert.equal(comercioDelFormulario("cochez"), "Cochez");
  assert.equal(comercioDelFormulario("Kohler"), "Otro comercio");
});

test("una precarga completa deja el paso 1 listo menos el número de serie", () => {
  // El número de serie no está en ninguna factura, y es el único campo
  // opcional del paso: la precarga alcanza para continuar.
  const datos = precargaDesdeFactura(completa, completa.productos[0]!);
  const faltantes = faltantesPaso1({
    producto: {
      nombre: datos.alias,
      numeroFactura: datos.numeroFactura,
      fechaCompra: datos.fechaCompra,
      comercio: datos.comercio,
      marca: datos.marca,
      tipo: datos.tipo,
      codigoProducto: datos.codigo,
      modelo: datos.modelo,
      alias: datos.alias,
    },
  });
  assert.deepEqual(faltantes, []);
});

test("una precarga incompleta deja pendiente exactamente lo que falta", () => {
  const datos = precargaDesdeFactura(incompleta, incompleta.productos[0]!);
  const faltantes = faltantesPaso1({
    producto: {
      nombre: datos.alias,
      numeroFactura: datos.numeroFactura,
      fechaCompra: datos.fechaCompra,
      comercio: datos.comercio,
      marca: datos.marca,
      tipo: datos.tipo,
      codigoProducto: datos.codigo,
      modelo: datos.modelo,
      alias: datos.alias,
    },
  });
  assert.deepEqual(
    faltantes.map((f) => f.campo),
    ["marca", "tipo", "modelo"],
  );
});

// ── El error va al campo que falta ──

test("cada faltante del paso 1 sabe a qué campo pertenece", () => {
  const faltantes = faltantesPaso1({ producto: { nombre: "" } });
  assert.equal(faltantes.length, 8);
  assert.deepEqual(
    faltantes.map((f) => f.campo),
    ["factura", "fechaCompra", "comercio", "marca", "tipo", "codigo", "modelo", "alias"],
  );
  // Y el mensaje de la marca habla de la marca, no de la factura: era lo
  // que se mostraba debajo del número de factura pasara lo que pasara.
  const marca = faltantes.find((f) => f.campo === "marca");
  assert.ok(marca?.mensaje.toLowerCase().includes("marca"));
});

test("sin producto, lo que falta no es un campo", () => {
  const faltantes = faltantesPaso1({});
  assert.equal(faltantes.length, 1);
  assert.equal(faltantes[0]?.campo, null);
});
