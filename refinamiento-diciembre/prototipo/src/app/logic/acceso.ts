// QUÉ SALIÓ MAL AL INICIAR SESIÓN.
//
// El problema: la pantalla de acceso tenía un solo final posible, y en el
// reporte de José cualquier tropiezo se leía igual. Un error de servicio, un
// corte de conexión y una contraseña equivocada son tres cosas distintas y
// se resuelven distinto: la primera no depende de la persona, la segunda se
// arregla sola y la tercera se arregla escribiendo de nuevo o recuperando la
// contraseña. Un único mensaje genérico mandaba a todo el mundo al mismo
// lugar, casi siempre al equivocado.
//
// ⚠️ ESTO NO ES AUTENTICACIÓN. El prototipo no valida credenciales contra
// nada, no guarda contraseñas y no toca ninguna política real de acceso: lo
// que vive acá es la CLASIFICACIÓN del fallo y el texto de cada caso, para
// cerrar el diseño de los tres mensajes. Cuando exista backend, el servidor
// dirá cuál es y estos textos se usan tal cual. La cuenta bloqueada se
// muestra ÚNICAMENTE si el backend informa ese estado: la app no cuenta
// intentos fallidos ni bloquea a nadie.
//
// Módulo puro, sin React (node --test).

export type FalloDeAcceso =
  | "credenciales"
  | "conexion"
  | "servicio"
  | "bloqueada";

export interface MensajeDeAcceso {
  /** Qué pasó, en una línea, sin tecnicismos. */
  texto: string;
  /** Qué puede hacer la persona ahora. Vacío cuando no hay nada que hacer. */
  salida: string;
  /**
   * Si el fallo apunta a lo que la persona escribió. Decide dónde se muestra
   * el error: con credenciales va pegado a los campos, porque ahí está lo
   * que hay que revisar; los otros dos no son culpa de nadie y van arriba
   * del botón, sin marcar los campos en rojo.
   */
  enLosCampos: boolean;
}

export const MENSAJES_DE_ACCESO: Record<FalloDeAcceso, MensajeDeAcceso> = {
  // Textos del refinamiento del 2 de diciembre, literales.
  //
  // Lo que importa de este bloque: credenciales NO comparte mensaje con los
  // otros. Mostrar "error de servidor" cuando la contraseña estaba mal era
  // el defecto reportado, y es lo que esta tabla hace imposible.
  //
  // No dice CUÁL de los dos datos está mal, a propósito: decirlo le
  // confirma a cualquiera qué correos están registrados.
  credenciales: {
    texto: "Revisa tu correo y contraseña e inténtalo nuevamente.",
    // El propio texto ya dice qué hacer, y la pantalla tiene arriba el
    // acceso a recuperar la contraseña: repetirlo acá sería decir dos veces
    // lo mismo.
    salida: "",
    enLosCampos: true,
  },
  // Conexión y servicio se CLASIFICAN aparte (el navegador sabe si no hay
  // señal, y el backend sabe si se cayó) pero el refinamiento pidió un solo
  // mensaje para los dos: desde el lado de la persona son lo mismo, algo
  // falló afuera y se reintenta en un rato.
  conexion: {
    texto: "No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.",
    salida: "",
    enLosCampos: false,
  },
  servicio: {
    texto: "No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.",
    salida: "",
    enLosCampos: false,
  },
  // ⚠️ PROPUESTA DE COPY. El refinamiento pidió el estado pero no dio el
  // texto, y pidió además que se muestre SOLO si el backend informa ese
  // estado: la app nunca lo deduce por sí misma (no cuenta intentos ni
  // bloquea a nadie). Falta validar el texto y los minutos reales.
  bloqueada: {
    texto: "Tu cuenta está bloqueada temporalmente.",
    salida: "Inténtalo de nuevo más tarde o recupera tu contraseña.",
    enLosCampos: false,
  },
};

/** Los fallos que el prototipo puede simular desde la URL. */
export const ESCENARIOS_DE_ACCESO: FalloDeAcceso[] = [
  "credenciales",
  "conexion",
  "servicio",
  "bloqueada",
];

/**
 * El escenario de acceso que pide la URL, para poder mostrar los tres
 * mensajes en una demostración. Sin parámetro, el acceso funciona.
 *
 * Es el mismo mecanismo que usan los otros escenarios de prueba del
 * prototipo (ver data/cuestionarioLugar.ts). No hay credenciales de
 * demostración escritas en ninguna parte: el recorrido feliz entra con
 * cualquier correo y contraseña válidos de formato.
 */
export function leerEscenarioAcceso(search: string): FalloDeAcceso | null {
  const crudo = new URLSearchParams(search).get("acceso");
  return ESCENARIOS_DE_ACCESO.find((e) => e === crudo) ?? null;
}

/**
 * Qué falló en este intento.
 *
 * `enLinea` es lo que informa el navegador. Va primero porque sin conexión
 * ningún servidor puede haber contestado "credenciales incorrectas": decir
 * eso cuando el teléfono está sin señal manda a revisar una contraseña que
 * estaba bien.
 */
export function clasificarFalloDeAcceso(
  enLinea: boolean,
  escenario: FalloDeAcceso | null,
): FalloDeAcceso | null {
  if (!enLinea) return "conexion";
  return escenario;
}
