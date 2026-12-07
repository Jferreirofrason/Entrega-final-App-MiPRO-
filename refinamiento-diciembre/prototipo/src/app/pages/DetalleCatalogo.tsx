import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AlertTriangle, ArrowLeft, Info } from "lucide-react";
import { STR } from "../i18n/strings";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { buscarServicioCatalogo } from "../data/catalogo";
import {
  PREGUNTAS_PREVIAS_ACTIVAS,
  preguntasEnElRecorrido,
} from "../data/cuestionarioLugar";
import {
  leerBorradorServicio,
  guardarBorradorServicio,
} from "../data/borradorServicio";
import { avisoEvaluacion, presentarPrecio } from "../logic/catalogo";
import {
  costoDeInspeccion,
  determinaInspeccion,
  puedePagarTotal,
} from "../logic/recorridoContratacion";
import { totalEstimado, type FormaDePago } from "../logic/solicitudServicio";
import { formatearMonto } from "../logic/catalogo";

// Detalle de un servicio del catálogo (MIPRO-1472): qué es, qué incluye y
// cómo sigue. La acción principal crea la solicitud y lleva a la
// confirmación; la solicitud queda visible en "Mis Citas".
export function DetalleCatalogo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const servicio = id ? buscarServicioCatalogo(id) : null;
  const procesando = useRef(false);

  const meta = {
    fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
  } as const;

  if (!servicio) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 py-20">
        <p style={{ ...meta, fontSize: "14px", color: "var(--gray-60)" }}>
          {STR.catalogo.noEncontrado}
        </p>
        <button
          onClick={() => navigate("/catalogo")}
          className="mt-4 px-4 transition-opacity hover:opacity-80"
          style={{
            height: "44px",
            backgroundColor: "var(--primary-yellow)",
            borderRadius: "12px",
            ...meta,
            fontSize: "14px",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--primary-black)",
            border: "none",
            cursor: "pointer",
          }}
        >
          {STR.catalogo.volver}
        </button>
      </div>
    );
  }

  // Una sola regla para el aviso de evaluación previa, la misma que usa el
  // catálogo: así el listado y el detalle no pueden decir cosas distintas
  // del mismo servicio.
  const aviso = avisoEvaluacion(servicio);

  // Si este servicio se contrata COMO inspección. La ficha todavía no tiene
  // borrador, así que se pregunta con uno vacío: lo que decide acá es el
  // servicio, no nada que haya elegido el cliente. Es la misma función que
  // usan la configuración, el resumen, el pago y la confirmación.
  const seCompraInspeccion = determinaInspeccion(servicio, {});

  // Cuánto se paga en este recorrido. Arranca en lo que haya quedado en el
  // borrador, así que volver atrás desde la configuración no pierde la
  // elección. El predeterminado es el pago básico: es lo que hacía el flujo
  // antes de que esta opción existiera.
  const [formaDePago, setFormaDePago] = useState<FormaDePago>(
    leerBorradorServicio(servicio.id).formaDePago === "total" ? "total" : "basico",
  );
  const ofrecePagoTotal = seCompraInspeccion && puedePagarTotal(servicio);
  // La forma que de verdad aplica: si no hay opción, siempre la básica.
  const pagoEfectivo = ofrecePagoTotal ? formaDePago : "basico";
  // Qué se agenda con lo elegido. Con el pago total lo contratado es el
  // servicio (la inspección va adentro), así que el botón no puede seguir
  // diciendo "Agendar inspección".
  const agendaSoloInspeccion = seCompraInspeccion && pagoEfectivo === "basico";
  const montoInspeccion = costoDeInspeccion(servicio);
  // El total del servicio para UNA unidad: en la ficha todavía no se eligió
  // la cantidad, así que el monto es el mismo que muestra el precio de
  // arriba. La cantidad se aplica en la configuración.
  const montoTotal = totalEstimado(servicio.precioDesde, 1);

  /**
   * Una opción de pago.
   *
   * La elegida se distingue por tres cosas a la vez, no solo por el color:
   * el punto lleno, el borde más marcado y el fondo. El borde se dibuja con
   * `boxShadow` hacia adentro y no engrosando el borde, para que al cambiar
   * de opción las tarjetas no se muevan un píxel.
   */
  const opcionDePago = (
    valor: FormaDePago,
    titulo: string,
    monto: string,
    detalle: string,
  ) => {
    const elegida = formaDePago === valor;
    return (
      <button
        type="button"
        role="radio"
        aria-checked={elegida}
        onClick={() => setFormaDePago(valor)}
        className="w-full text-left transition-colors"
        style={{
          display: "flex",
          gap: "12px",
          padding: "14px",
          borderRadius: "12px",
          border: `1px solid ${elegida ? "var(--primary-black)" : "var(--gray-20)"}`,
          boxShadow: elegida ? "inset 0 0 0 1px var(--primary-black)" : "none",
          // La elegida en blanco y la otra en gris: la seleccionada se
          // levanta y la otra se va al fondo. El amarillo queda reservado
          // para el aviso, que es lo que tiene que saltar; con las dos cosas
          // en amarillo competían entre sí.
          backgroundColor: elegida ? "var(--primary-white)" : "var(--gray-3)",
          cursor: "pointer",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            border: `2px solid ${elegida ? "var(--primary-black)" : "var(--gray-20)"}`,
            backgroundColor: "var(--primary-white)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginTop: "2px",
          }}
        >
          {elegida && (
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: "var(--primary-black)",
              }}
            />
          )}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="flex items-baseline justify-between gap-3">
            <span
              style={{
                ...meta,
                fontSize: "15px",
                fontWeight: elegida ? 700 : "var(--font-weight-medium)",
                color: "var(--primary-black)",
              }}
            >
              {titulo}
            </span>
            <span
              style={{
                ...meta,
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--primary-black)",
                whiteSpace: "nowrap",
              }}
            >
              {monto}
            </span>
          </span>
          <span
            style={{
              ...meta,
              display: "block",
              fontSize: "13px",
              lineHeight: "19px",
              color: "var(--gray-80)",
              marginTop: "4px",
            }}
          >
            {detalle}
          </span>
        </span>
      </button>
    );
  };

  const onSolicitar = () => {
    if (procesando.current) return;
    procesando.current = true;
    // Servicios de instalación con cuestionario: primero "Revisar el lugar".
    // El resto entra directo a la configuración. La solicitud se crea al
    // final del flujo (resumen), nunca desde el detalle.
    // Iniciar el agendamiento SIEMPRE hace las preguntas de nuevo: se
    // descarta el resultado de una revisión anterior (el resto del borrador,
    // cantidad o dirección a medias, se conserva).
    // Inspección obligatoria: no hay preguntas que hacer, la visita de
    // evaluación va siempre; el resultado queda decidido en el borrador.
    // La forma de pago elegida acá viaja en el borrador: es lo que hace que
    // la configuración, el resumen y el pago cobren $20 o el total. Se
    // guarda siempre, también cuando el servicio no pasa por los dos `if`
    // de abajo.
    guardarBorradorServicio({
      ...leerBorradorServicio(servicio.id),
      formaDePago: pagoEfectivo,
    });
    if (servicio.inspeccionObligatoria) {
      guardarBorradorServicio({
        ...leerBorradorServicio(servicio.id),
        condiciones: "inspeccion",
        incluyeDesinstalacion: undefined,
      });
    } else if (preguntasEnElRecorrido(servicio.id)) {
      guardarBorradorServicio({
        ...leerBorradorServicio(servicio.id),
        condiciones: undefined,
        incluyeDesinstalacion: undefined,
      });
    }
    const destino =
      !servicio.inspeccionObligatoria && preguntasEnElRecorrido(servicio.id)
        ? `/catalogo/${servicio.id}/revisar-lugar`
        : `/catalogo/${servicio.id}/configurar`;
    navigate(destino);
    setTimeout(() => {
      procesando.current = false;
    }, 600);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "var(--primary-white)" }}>
      <header
        className="flex items-center gap-3 px-6 pt-[20px] pb-4 bg-white sticky top-0 z-20"
        style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}
      >
        <button
          onClick={() => navigate(-1)}
          aria-label={STR.catalogo.volver}
          className="w-11 h-11 rounded-[10px] flex items-center justify-center transition-opacity hover:opacity-80 border flex-shrink-0"
          style={{
            backgroundColor: "var(--primary-white)",
            borderColor: "var(--gray-20)",
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={20} strokeWidth={2} color="var(--primary-black)" aria-hidden="true" />
        </button>
        <div className="flex-1 min-w-0">
          <h1
            className="truncate"
            style={{
              fontFamily: "'Bebas Neue', Arial, sans-serif",
              fontSize: "20px",
              fontWeight: "var(--font-weight-normal)",
              letterSpacing: "1px",
              color: "var(--primary-black)",
              margin: 0,
              textTransform: "uppercase",
            }}
          >
            {STR.catalogo.titulo}
          </h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <section className="px-6 pt-6 pb-8">
          {/* Toda ficha abre con imagen. Que la foto sea todavía la de la
              categoría y no la propia del servicio queda como marca interna
              (imagenProvisional), para que negocio audite qué falta cargar:
              en pantalla NO se aclara nada. */}
          {servicio.imagen && (
            <div
              className="w-full overflow-hidden mb-4"
              style={{ aspectRatio: "2.2 / 1", borderRadius: "14px", backgroundColor: "var(--gray-8)" }}
            >
              <ImageWithFallback
                src={servicio.imagen}
                alt={servicio.imagenAlt ?? ""}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "var(--gray-3)",
              }}
            >
              <servicio.icono size={24} strokeWidth={2} color="var(--primary-black)" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <h2
                style={{
                  fontFamily: "'Bebas Neue', Arial, sans-serif",
                  fontSize: "22px",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--foreground)",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  lineHeight: "1.2",
                  margin: 0,
                }}
              >
                {servicio.nombre}
              </h2>
              <p style={{ ...meta, fontSize: "12px", color: "var(--gray-60)", margin: "2px 0 0" }}>
                {[servicio.categoria, servicio.subcategoria].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>

          {/* El precio, rotulado y con su clase.
              Antes era un monto solo, sin decir de qué era ni si era cerrado:
              "Desde $350" arriba de un aviso de inspección de $20 dejaba al
              cliente sin saber qué iba a pagar. Ahora el rótulo dice de qué
              es el monto, y la nota dice si puede cambiar. */}
          <div style={{ marginTop: "12px" }}>
            <p
              style={{
                ...meta,
                fontSize: "12px",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--gray-60)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                margin: 0,
              }}
            >
              {servicio.precioFijo
                ? STR.catalogo.precioRotulo
                : STR.catalogo.precioRotuloEstimado}
            </p>
            <p style={{ ...meta, fontSize: "18px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: "2px 0 0" }}>
              {presentarPrecio(servicio)}
            </p>
            <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "3px 0 0" }}>
              {servicio.precioCotizable
                ? STR.catalogo.precioNotaCotizable
                : servicio.precioFijo
                  ? STR.catalogo.precioNotaFija
                  : STR.catalogo.precioNotaDesde}
            </p>
          </div>

          {/* Descripción en texto: la estructura de la ficha la incluye
              siempre. Que sea la provisional o la definitiva queda como
              marca interna (descripcionProvisional); en pantalla se lee
              igual, sin ninguna leyenda. */}
          {servicio.descripcion && (
            <p style={{ ...meta, fontSize: "14px", lineHeight: "21px", color: "var(--gray-80)", margin: "14px 0 0" }}>
              {servicio.descripcion}
            </p>
          )}

          {aviso !== "no" && (
            <div
              className="mt-4 border"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--gray-20)",
                borderLeft: "4px solid var(--primary-yellow)",
                borderRadius: "10px",
                padding: "16px",
              }}
            >
              <p
                style={{
                  ...meta,
                  fontSize: "12px",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--gray-60)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  margin: 0,
                }}
              >
                {STR.catalogo.importante}
              </p>
              <p style={{ ...meta, fontSize: "15px", lineHeight: "21px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: "6px 0 0" }}>
                {seCompraInspeccion
                  ? STR.catalogo.inspeccionObligatoriaTitulo
                  : PREGUNTAS_PREVIAS_ACTIVAS
                    ? STR.catalogo.inspeccionTitulo
                    : STR.catalogo.inspeccionQuizasTitulo}
              </p>
              <p style={{ ...meta, fontSize: "14px", lineHeight: "20px", color: "var(--gray-80)", margin: "6px 0 0" }}>
                {seCompraInspeccion
                  ? STR.catalogo.inspeccionObligatoriaDetalle
                  : STR.catalogo.inspeccionDetalle}
              </p>
              {/* El costo de la evaluación, explícito y separado. Antes era
                  una línea de texto con el monto adentro; como fila, el
                  número queda alineado con el resto de los montos de la
                  ficha y se lee de un vistazo. */}
              <div
                style={{
                  marginTop: "12px",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--gray-8)",
                }}
              >
                {/* El costo definido para ESTE servicio (mientras el negocio
                    no cargue montos por SKU, aplica el general de $20). */}
                <div className="flex items-baseline justify-between gap-3">
                  <p style={{ ...meta, fontSize: "14px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: 0 }}>
                    {STR.concepto.costoInspeccionRotulo}
                  </p>
                  <p style={{ ...meta, fontSize: "18px", fontWeight: 700, color: "var(--primary-black)", margin: 0 }}>
                    {`$${formatearMonto(montoInspeccion)}`}
                  </p>
                </div>
                <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "3px 0 0" }}>
                  {STR.catalogo.inspeccionDescuento}
                </p>
                {/* Lo que se contrata en este recorrido. Cuando hay selector
                    de pago, esta línea sobra: lo dice cada opción. */}
                {!ofrecePagoTotal && (
                  <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: "8px 0 0" }}>
                    {seCompraInspeccion
                      ? STR.catalogo.inspeccionQueContratas
                      : PREGUNTAS_PREVIAS_ACTIVAS
                        ? STR.catalogo.inspeccionQueContratasQuizas
                        : STR.catalogo.inspeccionLaCoordinaMipro}
                  </p>
                )}
                {/* Un servicio a cotizar no puede ofrecer el pago total: no
                    hay total hasta la cotización. Se dice, en vez de dejar
                    una sola opción sin explicación. */}
                {seCompraInspeccion && !puedePagarTotal(servicio) && (
                  <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "8px 0 0" }}>
                    {STR.catalogo.pagoSoloBasico}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ── Cuánto se paga en este recorrido ──
              Las dos opciones NO cambian el servicio ni saltean la
              inspección: la visita ocurre en las dos. Lo único que cambia es
              si el servicio se cobra ahora o con la cotización. */}
          {ofrecePagoTotal && (
            <div className="mt-5">
              <p
                style={{
                  ...meta,
                  fontSize: "12px",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--gray-60)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  margin: 0,
                }}
              >
                {STR.catalogo.formaDePagoTitulo}
              </p>
              <div
                role="radiogroup"
                aria-label={STR.catalogo.formaDePagoTitulo}
                className="flex flex-col gap-2 mt-2"
              >
                {opcionDePago(
                  "basico",
                  STR.catalogo.pagoBasico,
                  `$${formatearMonto(montoInspeccion)}`,
                  STR.catalogo.pagoBasicoDetalle,
                )}
                {opcionDePago(
                  "total",
                  STR.catalogo.pagoTotal,
                  montoTotal === null
                    ? ""
                    : servicio.precioFijo
                      ? `$${formatearMonto(montoTotal)}`
                      : `Desde $${formatearMonto(montoTotal)}`,
                  STR.catalogo.pagoTotalDetalle,
                )}
              </div>
              {/* El aviso de la elección. Con el pago básico, que el total
                  todavía puede cambiar; con el total, que el monto es una
                  referencia mientras sea "Desde". Se dice al elegir, no dos
                  pantallas después. */}
              <div
                role="alert"
                className="flex items-start gap-2 mt-2 p-3"
                style={{ backgroundColor: "var(--amarillo-aviso)", borderRadius: "10px" }}
              >
                <AlertTriangle
                  size={16}
                  strokeWidth={2.5}
                  color="var(--oro-oscuro)"
                  style={{ flexShrink: 0, marginTop: "1px" }}
                  aria-hidden="true"
                />
                <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--primary-black)", margin: 0 }}>
                  {formaDePago === "basico"
                    ? STR.catalogo.pagoBasicoAviso
                    : STR.catalogo.pagoTotalAviso}
                </p>
              </div>
            </div>
          )}

          <div
            className="flex items-start gap-1.5 mt-4 p-3"
            style={{ backgroundColor: "var(--gray-3)", borderRadius: "10px" }}
          >
            <Info size={14} color="var(--gray-60)" style={{ flexShrink: 0, marginTop: "2px" }} aria-hidden="true" />
            <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-80)", margin: 0 }}>
              {STR.catalogo.comoSigueDetalle}
            </p>
          </div>
        </section>
      </div>

      {/* Acción primaria del flujo (fija dentro del flujo, no en el Home) */}
      <div
        className="px-6 py-4 bg-white flex-shrink-0"
        style={{ borderTop: "1px solid var(--gray-8)" }}
      >
        <button
          onClick={onSolicitar}
          className="w-full transition-transform hover:scale-[1.01] active:scale-[0.99] border-none"
          style={{
            // CTA primario fijo: misma altura que los Continuar del flujo.
            height: "56px",
            backgroundColor: "var(--primary-yellow)",
            borderRadius: "12px",
            ...meta,
            fontSize: "16px",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--primary-black)",
            cursor: "pointer",
          }}
        >
          {/* El botón lee la MISMA regla que el resto del recorrido. Antes
              miraba `inspeccionObligatoria` por su cuenta, así que un
              servicio que se contrata como inspección podía ofrecer
              "Agendar servicio" y cobrar una inspección dos pantallas
              después. */}
          {/* Con la elección de pago arriba, el botón no repite qué se
              compra: la cita es la misma en los dos casos. Sin esa elección
              el texto no cambió, porque ahí el botón sigue siendo el único
              lugar donde se dice qué se agenda. */}
          {ofrecePagoTotal
            ? STR.catalogo.solicitarCita
            : agendaSoloInspeccion
              ? STR.catalogo.solicitarInspeccion
              : STR.catalogo.solicitar}
        </button>
      </div>
    </div>
  );
}
