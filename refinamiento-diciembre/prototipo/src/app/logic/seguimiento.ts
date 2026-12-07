// La línea de tiempo de una solicitud (módulo puro, node --test).
//
// REGLA ÚNICA DE ESTE ARCHIVO: solo se devuelve lo que YA PASÓ. Una etapa
// futura no aparece, ni apagada ni "pendiente": una línea de tiempo que
// dibuja el camino completo con la mitad en gris promete un recorrido que
// nadie confirmó, y a la segunda vez que no se cumple deja de creerse.
//
// Tampoco se inventan eventos. "Técnico en camino" no existe en el modelo:
// no hay de dónde sacarlo, así que no está. Lo mismo con las fechas: una
// etapa alcanzada sin fecha conocida se muestra sin fecha, no con una
// aproximada.
//
// Las etapas salen de los datos que ya tienen el servicio y el caso de
// garantía. Si mañana el backend manda eventos propios, se reemplaza este
// módulo y las pantallas no se enteran.

import {
  estadoGeneralServicio,
  type EstadoGeneralServicio,
  type ServicioCliente,
} from "./servicios.ts";
import { normalizarEstadoCita } from "./estadosCita.ts";
import type { ReclamoGarantiaCliente } from "./reclamos.ts";

export interface EtapaAlcanzada {
  /** Lo que pasó, con el vocabulario de la app. */
  titulo: string;
  /** Cuándo, en ISO. Ausente cuando el dato no existe: no se estima. */
  fecha?: string;
  /** La última alcanzada se dibuja distinto: es donde está el caso hoy. */
  ultima?: boolean;
  /** Una cancelación cierra la línea y se marca aparte. */
  cancelada?: boolean;
}

function cerrar(etapas: EtapaAlcanzada[]): EtapaAlcanzada[] {
  if (etapas.length > 0) etapas[etapas.length - 1].ultima = true;
  return etapas;
}

/**
 * Cómo se llama cada estado del caso en la línea de tiempo.
 *
 * Son LOS MISMOS cinco que muestra el badge del encabezado (ver
 * PRESENTACION_SERVICIO en i18n/estados.ts). La prueba
 * `pruebas/seguimiento.test.ts` verifica contra esa tabla, para todos los
 * casos de ejemplo, que las dos digan lo mismo.
 */
const ETAPA_DEL_ESTADO: Record<EstadoGeneralServicio, string> = {
  "solicitud-recibida": "Solicitud recibida",
  coordinando: "En revisión",
  "visita-agendada": "Cita programada",
  completado: "Completada",
  cancelado: "Cancelada",
};

/**
 * El seguimiento de un servicio: los estados del CASO que ya alcanzó.
 *
 * SE DERIVA DEL MISMO DATO QUE EL BADGE del encabezado
 * (estadoGeneralServicio), y por eso los dos no se pueden separar. Antes la
 * línea tenía etapas propias y se leía "Cita programada" en el badge con
 * "Visita realizada" como paso activo: dos respuestas distintas a la misma
 * pregunta, en la misma pantalla.
 *
 * Una cita NO es un estado del caso. El estado de cada cita se muestra en
 * su propia tarjeta, abajo, y nunca acá.
 *
 * "En revisión" se alcanza cuando ya hay una cita creada, aunque todavía no
 * tenga fecha: significa que operación tomó el caso. No tiene fecha propia
 * en el modelo y por eso va sin fecha.
 */
export function seguimientoDelServicio(s: ServicioCliente): EtapaAlcanzada[] {
  const estado = estadoGeneralServicio(s);

  // La fecha de "Cita programada": la primera cita que llegó a confirmarse.
  const primeraCitaConFecha = s.visitas
    .filter((v) => {
      const e = normalizarEstadoCita(v.estado ?? "");
      return e === "Cita confirmada" || e === "Completada";
    })
    .map((v) => v.visitAt)
    .filter((f): f is string => Boolean(f))
    .sort()[0];

  const etapas: EtapaAlcanzada[] = [
    { titulo: ETAPA_DEL_ESTADO["solicitud-recibida"], fecha: s.creadaEl },
  ];

  // Lo alcanzado, en orden. Un caso cancelado conserva lo que sí pasó antes
  // de cancelarse: la cancelación cierra el recorrido, no lo borra.
  if (s.visitas.length > 0) etapas.push({ titulo: ETAPA_DEL_ESTADO.coordinando });
  if (primeraCitaConFecha) {
    etapas.push({
      titulo: ETAPA_DEL_ESTADO["visita-agendada"],
      fecha: primeraCitaConFecha,
    });
  }

  if (estado === "cancelado") {
    etapas.push({
      titulo: ETAPA_DEL_ESTADO.cancelado,
      fecha: s.canceladoEl,
      cancelada: true,
    });
    return cerrar(etapas);
  }

  if (estado === "completado") {
    etapas.push({ titulo: ETAPA_DEL_ESTADO.completado, fecha: s.finalizadoEl });
  }

  return cerrar(etapas);
}

/**
 * El seguimiento de un caso de garantía.
 *
 * La fecha de cada etapa sale del historial de la cita cuando existe (es el
 * registro de cuándo cambió de estado) y, si no, de la fecha de la cita.
 */
export function seguimientoDeLaGarantia(r: ReclamoGarantiaCliente): EtapaAlcanzada[] {
  const etapas: EtapaAlcanzada[] = [
    { titulo: "Solicitud recibida", fecha: r.iniciadoEl },
  ];

  if (r.citas.length > 0) etapas.push({ titulo: "En revisión" });

  const cuandoLlegoA = (estado: string): string | undefined => {
    const fechas = r.citas
      .map((c) => c.historial?.find((h) => h.estado === estado)?.fecha ?? undefined)
      .filter((f): f is string => Boolean(f))
      .sort();
    return fechas[0];
  };

  const coordinada = r.citas.some(
    (c) =>
      c.estado === "Cita confirmada" ||
      c.estado === "Completada" ||
      c.historial?.some((h) => h.estado === "Cita confirmada"),
  );
  if (coordinada) {
    const fechaCita = r.citas
      .filter((c) => Boolean(c.fecha))
      .map((c) => c.fecha as string)
      .sort()[0];
    etapas.push({
      titulo: "Atención coordinada",
      fecha: cuandoLlegoA("Cita confirmada") ?? fechaCita,
    });
  }

  const resuelta = r.citas.some((c) => c.estado === "Completada");
  if (resuelta) {
    etapas.push({
      titulo: "Resolución registrada",
      fecha: cuandoLlegoA("Completada"),
    });
  }

  if (r.cancelado) {
    etapas.push({ titulo: "Solicitud cancelada", cancelada: true });
    return cerrar(etapas);
  }

  if (resuelta && r.resueltoEl) {
    etapas.push({ titulo: "Solicitud completada", fecha: r.resueltoEl });
  }

  return cerrar(etapas);
}

/**
 * Si se puede ofrecer reagendar.
 *
 * Hace falta que el caso siga abierto Y que exista una cita con fecha: sin
 * cita no hay nada que mover. No alcanza con que esté activo.
 *
 * ⚠️ NO HAY AGENDA CONTRA LA QUE ESCRIBIR. La acción abre el contacto con
 * MiPRO, que es como se reprograma hoy de verdad. No se simula un cambio
 * de fecha que después no existe en ningún lado.
 */
export function sePuedeReagendar(opciones: {
  activa: boolean;
  tieneCitaConFecha: boolean;
}): boolean {
  return opciones.activa && opciones.tieneCitaConFecha;
}
