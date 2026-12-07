import { STR } from "../../i18n/strings";
import {
  PRECIO_BASE_REFERENCIAL_USD,
  ServicioCatalogo,
  formatearMonto,
  presentarPrecio,
} from "../../logic/catalogo";
import {
  conceptoContratado,
  costoDeInspeccion,
} from "../../logic/recorridoContratacion";
import {
  totalEstimado,
  totalConAdicionales,
  type FormaDePago,
} from "../../logic/solicitudServicio";

// Desglose del costo, compartido entre la configuración y el resumen.
//
// Tiene DOS formas, según qué se esté contratando, y esa es la corrección
// de diciembre. Antes había una sola: el monto destacado era siempre el
// costo estimado del SERVICIO y la inspección colgaba abajo como un
// concepto aparte. En un recorrido de inspección eso mostraba "$700" en
// negrita cuando lo que se iba a cobrar eran $20.
//
// - Recorrido de SERVICIO: igual que antes. Base por cantidad, adicionales
//   con precio real y el total destacado.
// - Recorrido de INSPECCIÓN: lo destacado es el total de la inspección,
//   porque es lo único que se paga en este recorrido. El servicio sigue
//   apareciendo, pero como lo que viene después y con su monto en gris, de
//   referencia: nunca como un total.
export function DesgloseCosto({
  servicio,
  cantidad,
  condiciones,
  incluyeDesinstalacion,
  precioDesinstalacion,
  formaDePago,
}: {
  servicio: ServicioCatalogo;
  cantidad: number;
  condiciones?: "estandar" | "inspeccion";
  incluyeDesinstalacion?: boolean;
  precioDesinstalacion?: number;
  formaDePago?: FormaDePago;
}) {
  const meta = { fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif" } as const;

  const borrador = {
    cantidad,
    condiciones,
    incluyeDesinstalacion,
    precioDesinstalacion,
    formaDePago,
  };
  // Cuál de las dos formas se dibuja la decide el CONCEPTO, no
  // `determinaInspeccion`. Es la misma pregunta mientras el pago sea el
  // básico, pero con el pago total el recorrido sigue empezando por una
  // inspección y lo que se cobra ya es el servicio: preguntando por el
  // recorrido, este desglose destacaba $20 mientras el pago cobraba $140.
  const concepto = conceptoContratado(servicio, borrador);
  const esInspeccion = concepto.tipo === "inspeccion";

  const fila = (etiqueta: string, valor: string) => (
    <div className="flex items-baseline justify-between gap-3" style={{ marginTop: "6px" }}>
      <span style={{ ...meta, fontSize: "14px", lineHeight: "20px", color: "var(--gray-80)" }}>
        {etiqueta}
      </span>
      <span
        className="flex-shrink-0"
        style={{ ...meta, fontSize: "14px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)" }}
      >
        {valor}
      </span>
    </div>
  );

  const itbms = (
    <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-60)", margin: "4px 0 0" }}>
      {STR.agendar.itbms}
    </p>
  );

  // ── Recorrido de inspección ──
  //
  // Las tres cifras juntas y en este orden, que es lo que pidió el
  // refinamiento: cuánto cuesta la inspección, cuánto puede costar el
  // servicio (en gris, como referencia) y cuánto se paga en este paso.
  // El total destacado es SIEMPRE el de la inspección.
  if (esInspeccion) {
    const aPagar = concepto.monto ?? costoDeInspeccion(servicio);
    return (
      <div>
        {fila(STR.concepto.costoInspeccionRotulo, `$${formatearMonto(aPagar)}`)}

        {/* El servicio, como referencia. Mismo renglón que el costo de la
            inspección para que se comparen de un vistazo, pero en gris: no
            es un monto de este pago. */}
        <div className="flex items-baseline justify-between gap-3" style={{ marginTop: "6px" }}>
          <span style={{ ...meta, fontSize: "14px", lineHeight: "20px", color: "var(--gray-60)" }}>
            {STR.concepto.precioEstimadoRotulo}
          </span>
          <span
            className="flex-shrink-0"
            style={{ ...meta, fontSize: "14px", color: "var(--gray-60)" }}
          >
            {servicio.precioCotizable
              ? STR.concepto.servicioSinPrecio
              : presentarPrecio(servicio)}
          </span>
        </div>
        <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "4px 0 0" }}>
          {STR.concepto.servicioDespues}
        </p>

        <div
          className="flex items-baseline justify-between gap-3"
          style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid var(--gray-8)" }}
        >
          <span style={{ ...meta, fontSize: "14px", lineHeight: "20px", color: "var(--gray-80)" }}>
            {STR.concepto.totalAhora}
          </span>
          <span style={{ ...meta, fontSize: "20px", fontWeight: "var(--font-weight-bold, 700)", color: "var(--primary-black)" }}>
            ${formatearMonto(aPagar)}
          </span>
        </div>
        <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "6px 0 0" }}>
          {STR.concepto.inspeccionDescuento}
        </p>
        {itbms}
      </div>
    );
  }

  // ── Recorrido de servicio ──
  const base = totalEstimado(servicio.precioDesde, cantidad);
  const total = totalConAdicionales(
    servicio.precioDesde,
    cantidad,
    incluyeDesinstalacion ? precioDesinstalacion : undefined,
  );
  const conAdicional = Boolean(incluyeDesinstalacion);
  const abierto =
    servicio.requiereInspeccion || servicio.inspeccionObligatoria || servicio.precioCotizable;

  return (
    <div>
      {(cantidad > 1 || conAdicional) &&
        fila(
          cantidad > 1 && servicio.precioDesde !== undefined
            ? `${servicio.nombre} ($${formatearMonto(servicio.precioDesde)} × ${cantidad})`
            : servicio.nombre,
          `$${formatearMonto(base ?? PRECIO_BASE_REFERENCIAL_USD)}`,
        )}
      {conAdicional &&
        fila(
          STR.agendar.desgloseDesinstalacion,
          `$${precioDesinstalacion ?? PRECIO_BASE_REFERENCIAL_USD}`,
        )}
      <div
        className="flex items-baseline justify-between gap-3"
        style={
          cantidad > 1 || conAdicional
            ? { marginTop: "10px", paddingTop: "10px", borderTop: "1px solid var(--gray-8)" }
            : { marginTop: "6px" }
        }
      >
        <span style={{ ...meta, fontSize: "14px", color: "var(--gray-80)" }}>
          {servicio.precioFijo
            ? STR.agendar.costoServicio
            : STR.agendar.costoEstimadoServicio}
        </span>
        <span style={{ ...meta, fontSize: "20px", fontWeight: "var(--font-weight-bold, 700)", color: "var(--primary-black)" }}>
          ${formatearMonto(total ?? PRECIO_BASE_REFERENCIAL_USD)}
        </span>
      </div>
      {/* Pago total de un servicio que empieza con inspección: el costo de
          la inspección desaparece de las filas porque ya está adentro del
          total, y eso hay que decirlo. Sin esta línea el cliente ve $20 en
          la ficha, no los ve acá, y no sabe si se los cobran aparte. */}
      {concepto.incluyeInspeccion && (
        <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: "6px 0 0" }}>
          {STR.concepto.incluyeInspeccion(
            `$${formatearMonto(costoDeInspeccion(servicio))}`,
          )}
        </p>
      )}
      {abierto && (
        <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "6px 0 0" }}>
          {STR.agendar.desgloseNotaInsumos}
        </p>
      )}
      {itbms}
    </div>
  );
}
