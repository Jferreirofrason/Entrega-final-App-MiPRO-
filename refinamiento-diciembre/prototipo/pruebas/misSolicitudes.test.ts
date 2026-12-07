import test from "node:test";
import assert from "node:assert/strict";
import {
  aplicarFiltros,
  buscarSolicitudes,
  cuantasAbiertas,
  desdeElServicio,
  desdeLaGarantia,
  estadoDeGarantia,
  estadoDeServicio,
  estaActiva,
  estaFinalizada,
  ESTADOS_ACTIVOS,
  ESTADOS_SOLICITUD,
  filtrosDesdeLaDireccion,
  filtrosPuestos,
  hayFiltros,
  listarHistorial,
  ordenarSolicitudes,
  PENDIENTE_DE_MIS_SOLICITUDES,
  quitarFiltro,
  SIN_FILTROS,
  type SolicitudUnificada,
} from "../src/app/logic/misSolicitudes.ts";
import { ESTADOS_CASO_RECLAMO } from "../src/app/logic/reclamos.ts";
import type { ServicioCliente } from "../src/app/logic/servicios.ts";
import type { ReclamoGarantiaCliente } from "../src/app/logic/reclamos.ts";

const servicio = (parcial: Partial<ServicioCliente> = {}): ServicioCliente => ({
  id: "s-1",
  nombre: "Instalación de aire acondicionado",
  visitas: [],
  ...parcial,
});

const garantia = (parcial: Partial<ReclamoGarantiaCliente> = {}): ReclamoGarantiaCliente => ({
  id: "r-1",
  numero: "REC-2024-0001",
  producto: "Aire acondicionado de la sala",
  citas: [],
  ...parcial,
});

const fila = (parcial: Partial<SolicitudUnificada> = {}): SolicitudUnificada => ({
  id: "x",
  tipo: "servicio",
  titulo: "Algo",
  estado: "Solicitud recibida",
  ruta: "/servicios/x",
  ...parcial,
});

test("MS · el vocabulario de estados es UNO solo en toda la app", () => {
  assert.deepEqual(
    [...ESTADOS_SOLICITUD],
    [...ESTADOS_CASO_RECLAMO],
    "si se separan, un mismo caso puede mostrar dos estados distintos",
  );
  assert.deepEqual(
    [...ESTADOS_SOLICITUD],
    ["Solicitud recibida", "En revisión", "Cita programada", "Completada", "Cancelada"],
  );
});

test("MS · el estado de un servicio sale del estado que ya tenía", () => {
  assert.equal(estadoDeServicio(servicio()), "Solicitud recibida", "sin visitas");
  assert.equal(estadoDeServicio(servicio({ cancelado: true })), "Cancelada");
  assert.equal(
    estadoDeServicio(
      servicio({ visitas: [{ id: 1, estado: "Cita confirmada", visitAt: "2026-11-20T14:00:00" }] }),
    ),
    "Cita programada",
  );
  assert.equal(
    estadoDeServicio(servicio({ visitas: [{ id: 1, estado: "Por coordinar" }] })),
    "En revisión",
  );
  assert.equal(
    estadoDeServicio(servicio({ visitas: [{ id: 1, estado: "Completada" }] })),
    "Completada",
  );
});

test("MS · el estado de UNA visita no clasifica a la solicitud entera", () => {
  // "En curso" ya no es un estado: se lee como cita confirmada, y para quien
  // espera lo que hay es una cita en pie. Sin fecha todavía se está coordinando.
  const enCurso = servicio({ visitas: [{ id: 1, estado: "En curso", visitAt: "2026-11-20T14:00:00" }] });
  assert.equal(estadoDeServicio(enCurso), "Cita programada");
  assert.ok(ESTADOS_SOLICITUD.includes(estadoDeServicio(enCurso)));
});

test("MS · el estado de una garantía ya viene en este vocabulario", () => {
  assert.equal(estadoDeGarantia(garantia()), "Solicitud recibida");
  assert.equal(estadoDeGarantia(garantia({ cancelado: true })), "Cancelada");
  assert.equal(
    estadoDeGarantia(
      garantia({ citas: [{ id: 1, tipo: "Inspección", estado: "Cita confirmada", fecha: "2026-11-18T09:00:00" }] }),
    ),
    "Cita programada",
  );
});

test("MS · la fila lleva al detalle que ya existe, no a uno nuevo", () => {
  assert.equal(desdeElServicio(servicio({ id: "s-9" })).ruta, "/servicios/s-9");
  assert.equal(desdeLaGarantia(garantia({ id: "r-9" })).ruta, "/reclamos/r-9");
});

test("MS · la fila de garantía toma la fecha, que se llama distinto", () => {
  const f = desdeLaGarantia(
    garantia({
      codigoProducto: "SKU-7",
      citas: [
        {
          id: 1,
          tipo: "Inspección",
          estado: "Cita confirmada",
          fecha: "2026-11-18T09:00:00",
          horario: "8:00 a. m. a 12:00 p. m.",
          tecnico: "Luis Pérez",
        },
      ],
    }),
  );
  assert.equal(f.citaAt, "2026-11-18T09:00:00");
  assert.equal(f.tecnico, "Luis Pérez");
  assert.equal(f.sku, "SKU-7");
});

test("MS · activa es lo que todavía puede pasar", () => {
  for (const estado of ESTADOS_ACTIVOS) {
    assert.equal(estaActiva(fila({ estado })), true, estado);
  }
  assert.equal(estaActiva(fila({ estado: "Completada" })), false);
  assert.equal(estaActiva(fila({ estado: "Cancelada" })), false);
  assert.equal(estaFinalizada(fila({ estado: "Cancelada" })), true);
});

test("MS · los filtros recortan por estado y por tipo a la vez", () => {
  const lista = [
    fila({ id: "a", tipo: "servicio", estado: "Cita programada" }),
    fila({ id: "b", tipo: "garantia", estado: "Completada" }),
    fila({ id: "c", tipo: "garantia", estado: "En revisión" }),
  ];
  assert.equal(aplicarFiltros(lista, SIN_FILTROS).length, 3);
  assert.deepEqual(
    aplicarFiltros(lista, { estado: "Cita programada", tipo: "todos" }).map((s) => s.id),
    ["a"],
  );
  assert.deepEqual(
    aplicarFiltros(lista, { estado: "Completada", tipo: "todos" }).map((s) => s.id),
    ["b"],
  );
  assert.deepEqual(
    aplicarFiltros(lista, { estado: "En revisión", tipo: "garantia" }).map((s) => s.id),
    ["c"],
    "los filtros se suman, no se reemplazan",
  );
});

test("MS · los accesos contextuales entran con su recorte puesto", () => {
  assert.deepEqual(filtrosDesdeLaDireccion("?tipo=servicios"), {
    estado: "todos",
    tipo: "servicio",
  });
  assert.deepEqual(filtrosDesdeLaDireccion("?tipo=garantias"), {
    estado: "todos",
    tipo: "garantia",
  });
  assert.deepEqual(filtrosDesdeLaDireccion("?estado=cita-programada"), {
    estado: "Cita programada",
    tipo: "todos",
  });
  assert.deepEqual(filtrosDesdeLaDireccion("?estado=en-revision"), {
    estado: "En revisión",
    tipo: "todos",
  });
  // Los valores viejos ya no se entienden: caen en "todos" en vez de adivinar.
  assert.deepEqual(filtrosDesdeLaDireccion("?estado=activos"), SIN_FILTROS);
  assert.deepEqual(filtrosDesdeLaDireccion("?estado=finalizados"), SIN_FILTROS);
  assert.deepEqual(filtrosDesdeLaDireccion(""), SIN_FILTROS, "desde Perfil, sin filtros");
  assert.deepEqual(filtrosDesdeLaDireccion("?tipo=cualquiera"), SIN_FILTROS);
});

test("MS · cada filtro puesto es un chip que se quita solo", () => {
  const filtros = { estado: "Cita programada" as const, tipo: "garantia" as const };
  assert.equal(hayFiltros(SIN_FILTROS), false);
  assert.equal(hayFiltros(filtros), true);
  assert.deepEqual(filtrosPuestos(SIN_FILTROS), []);
  assert.equal(filtrosPuestos(filtros).length, 2);

  const sinEstado = quitarFiltro(filtros, { dimension: "estado", valor: "Cita programada" });
  assert.equal(sinEstado.estado, "todos");
  assert.equal(sinEstado.tipo, "garantia", "quitar uno no toca al otro");
  assert.equal(filtros.estado, "Cita programada", "no muta el estado anterior");
});

test("MS · la búsqueda encuentra por número, por nombre y por código", () => {
  const lista = [
    fila({ id: "a", numero: "REC-2024-0892", titulo: "Aire acondicionado de la sala" }),
    fila({ id: "b", numero: "MPR-3061-1", titulo: "Instalación de lavadora", sku: "SKU-9" }),
  ];
  assert.deepEqual(buscarSolicitudes(lista, "0892").map((s) => s.id), ["a"], "un pedazo del número");
  assert.deepEqual(buscarSolicitudes(lista, "mpr-3061").map((s) => s.id), ["b"], "sin importar mayúsculas");
  assert.deepEqual(buscarSolicitudes(lista, "lavadora").map((s) => s.id), ["b"]);
  assert.deepEqual(buscarSolicitudes(lista, "sku-9").map((s) => s.id), ["b"]);
  assert.deepEqual(buscarSolicitudes(lista, "acondicionado").map((s) => s.id), ["a"]);
  assert.equal(buscarSolicitudes(lista, "   ").length, 2, "espacios no filtran");
  assert.equal(buscarSolicitudes(lista, "televisor").length, 0);
});

test("MS · lo abierto arriba, y dentro de cada grupo lo creado más recientemente", () => {
  const ordenadas = ordenarSolicitudes([
    fila({ id: "cerrada-vieja", estado: "Cancelada", creadaEl: "2026-09-01T10:00:00" }),
    fila({ id: "cerrada-nueva", estado: "Completada", creadaEl: "2026-12-01T10:00:00" }),
    // Se ordena por cuándo se pidió, no por la cita: la cita más lejana no la hace menos reciente.
    fila({ id: "creada-antes", estado: "Cita programada", creadaEl: "2026-10-01T10:00:00", citaAt: "2026-11-10T10:00:00" }),
    fila({ id: "creada-despues", estado: "Cita programada", creadaEl: "2026-11-01T10:00:00", citaAt: "2026-12-20T10:00:00" }),
  ]);
  assert.deepEqual(
    ordenadas.map((s) => s.id),
    ["creada-despues", "creada-antes", "cerrada-nueva", "cerrada-vieja"],
  );
});

test("MS · la lista aplica filtros, búsqueda y orden a la vez", () => {
  const lista = [
    fila({ id: "a", tipo: "servicio", estado: "Completada", titulo: "Pintura interior" }),
    fila({ id: "b", tipo: "servicio", estado: "Cita programada", titulo: "Pintura exterior", citaAt: "2026-11-10T10:00:00" }),
    fila({ id: "c", tipo: "garantia", estado: "Cita programada", titulo: "Pintura de algo" }),
  ];
  assert.deepEqual(
    listarHistorial(lista, { estado: "Cita programada", tipo: "servicio" }, "pintura").map((s) => s.id),
    ["b"],
  );
});

test("MS · el contador del acceso cuenta solo lo abierto", () => {
  assert.equal(
    cuantasAbiertas([
      fila({ estado: "Solicitud recibida" }),
      fila({ estado: "Completada" }),
      fila({ estado: "Cita programada" }),
      fila({ estado: "Cancelada" }),
    ]),
    2,
  );
});

test("MS · lo pendiente queda declarado en el código", () => {
  assert.ok(PENDIENTE_DE_MIS_SOLICITUDES.length >= 4);
  const texto = PENDIENTE_DE_MIS_SOLICITUDES.join(" ").toLowerCase();
  for (const tema of ["endpoint", "garantía", "paginado", "reprogramar", "factura"]) {
    assert.ok(texto.includes(tema), `falta declarar: ${tema}`);
  }
});

// ── El número que muestra la fila es el de la CITA ───────────────────
//
// La fila del historial dejó de mostrar el número de reserva del caso y
// muestra el de la cita de la que habla. El caso sin ninguna cita no
// inventa un número.

test("fila · el número de la fila es el de la cita vigente, no el del caso", () => {
  const s = desdeElServicio(
    servicio({
      numeroReserva: "MPR-2214-7",
      visitas: [
        { id: 1, numero: "CIT-8401", estado: "Completada", visitAt: "2025-03-03T10:00:00" },
        { id: 2, numero: "CIT-8402", estado: "Cita confirmada", visitAt: "2025-03-12T14:00:00" },
      ],
    }),
  );
  assert.equal(s.numeroCita, "CIT-8402", "tiene que ser la próxima, no la hecha");
  assert.equal(s.numero, "MPR-2214-7", "el número del caso se conserva para buscar");
});

test("fila · un caso cerrado muestra el número de su última cita", () => {
  const s = desdeElServicio(
    servicio({
      visitas: [
        { id: 1, numero: "CIT-8410", estado: "Completada", visitAt: "2025-03-03T10:00:00" },
        { id: 2, numero: "CIT-8411", estado: "Completada", visitAt: "2025-03-07T09:00:00" },
      ],
    }),
  );
  assert.equal(s.numeroCita, "CIT-8411");
});

test("fila · sin ninguna cita no hay número de cita", () => {
  assert.equal(desdeElServicio(servicio({ visitas: [] })).numeroCita, undefined);
});

test("fila · la garantía también muestra el número de su cita", () => {
  const g = desdeLaGarantia(
    garantia({
      citas: [
        { id: 1, numero: "CIT-8431", tipo: "Inspección", estado: "Cita confirmada", fecha: "2024-06-03T09:00:00" },
      ],
    }),
  );
  assert.equal(g.numeroCita, "CIT-8431");
});

test("fila · se puede buscar por el número de cita que se ve en la fila", () => {
  const filas = [
    desdeElServicio(
      servicio({
        numeroReserva: "MPR-2214-7",
        visitas: [{ id: 1, numero: "CIT-8402", estado: "Cita confirmada", visitAt: "2025-03-12T14:00:00" }],
      }),
    ),
    desdeElServicio(servicio({ id: "s-2", nombre: "Pintura interior", visitas: [] })),
  ];
  assert.equal(buscarSolicitudes(filas, "CIT-8402").length, 1);
  assert.equal(buscarSolicitudes(filas, "cit-8402").length, 1, "sin importar mayúsculas");
  // El número del caso sigue encontrando la fila aunque ya no se muestre.
  assert.equal(buscarSolicitudes(filas, "MPR-2214").length, 1);
});
