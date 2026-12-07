import { useRef, useState } from "react";
import { STR } from "../../i18n/strings";
import { DireccionNueva, validarDireccionNueva } from "../../logic/solicitudServicio";
import { BuscadorDireccionMapa } from "./BuscadorDireccionMapa";
import { Campo, estiloInput } from "../garantia/Campo";

export const DIRECCION_VACIA: DireccionNueva = {
  alias: "",
  provincia: "",
  distrito: "",
  corregimiento: "",
  barrio: "",
  calle: "",
  casa: "",
  edificio: "",
  piso: "",
  numero: "",
  detalles: "",
};

/**
 * Los campos que determina la ubicación elegida, y los únicos que el
 * prototipo escribe solo.
 *
 * Importa que sean estos cuatro y no más: `calle`, `casa`, `numero` y las
 * indicaciones los escribe la persona, así que elegir otro punto en el mapa
 * no los puede pisar.
 */
const CAMPOS_DE_ZONA = ["provincia", "distrito", "corregimiento", "barrio"] as const;

// Alta de una dirección: el buscador simulado arriba y los campos debajo.
//
// Es UNA sola implementación a propósito. Antes había dos: la de
// agendamiento pedía once campos y la de garantía solo cuatro, con otro
// encabezado y otra validación, así que la misma tarea se hacía distinto
// según desde dónde se llegara. Dar de alta una dirección es lo mismo en
// los dos casos y ahora comparten formulario, orden de campos, validación
// y textos; lo único que cambia es el encabezado de cada flujo y a dónde
// se vuelve al guardar, que resuelve la pantalla que lo monta.
//
// Qué se corrigió en diciembre, y por qué:
//
// 1. Elegir una ubicación hacía `{...d, ...l.datos}`. Si el punto nuevo no
//    traía corregimiento, quedaba el del punto ANTERIOR, sin avisar: la
//    dirección terminaba con la zona de un lugar y la calle de otro. Ahora
//    los cuatro campos de zona se limpian primero y después se escribe lo
//    que el punto realmente trae.
// 2. Lo que el punto no trae queda vacío, nunca deducido, y el formulario
//    lo pide con un aviso. Ni el distrito ni el corregimiento se inventan a
//    partir de la provincia.
// 3. Guardar tenía un solo camino y ninguna protección: dos toques creaban
//    dos direcciones y un fallo dejaba la pantalla igual, sin decir nada.
//    Ahora hay estado de envío, guarda contra el doble toque y, si algo
//    falla, el error se muestra y lo escrito se conserva para reintentar.
export function FormularioDireccion({
  titulo,
  mensajeAyuda,
  onGuardar,
  textoGuardar = STR.agendar.guardarDireccion,
  inicial,
}: {
  titulo: string;
  mensajeAyuda: string;
  onGuardar: (direccion: DireccionNueva) => void;
  textoGuardar?: string;
  /**
   * Valores con los que arranca el formulario, para editar una dirección ya
   * cargada. Sin esto, arranca vacío, que es como lo usan los dos flujos
   * que ya lo montaban.
   */
  inicial?: DireccionNueva;
}) {
  const [nueva, setNueva] = useState<DireccionNueva>(inicial ?? DIRECCION_VACIA);
  const [busqueda, setBusqueda] = useState("");
  const [ubicacion, setUbicacion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Qué quedó sin completar de lo que debía traer la ubicación. Solo se
  // calcula al elegir un punto: si la persona vacía un campo a mano, el
  // aviso no tiene nada que explicar.
  const [faltanDeLaUbicacion, setFaltanDeLaUbicacion] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const enviando = useRef(false);

  const meta = { fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif" } as const;

  const campoNueva = (clave: keyof DireccionNueva, valor: string) => {
    setNueva((d) => ({ ...d, [clave]: valor }));
    setError(null);
  };

  const guardar = () => {
    // Dos toques seguidos daban de alta la dirección dos veces. El ref corta
    // en el mismo tick; el estado es lo que se ve.
    if (enviando.current) return;
    const errores = validarDireccionNueva(nueva);
    if (errores.length > 0) {
      setError(errores[0]);
      return;
    }
    enviando.current = true;
    setGuardando(true);
    setError(null);
    try {
      onGuardar(nueva);
      // El estado de progreso se apaga SIEMPRE, incluso con éxito: si la
      // pantalla que monta el formulario no navegara, el botón quedaría
      // deshabilitado para siempre. Lo que no se suelta es el ref: ya se
      // guardó una vez y un segundo toque no puede dar de alta otra.
      setGuardando(false);
    } catch {
      // Lo cargado NO se toca: se reintenta desde donde estaba.
      enviando.current = false;
      setGuardando(false);
      setError(STR.agendar.errorGuardarDireccion);
    }
  };

  const inputTexto = (
    clave: keyof DireccionNueva,
    etiqueta: string,
    placeholder?: string,
  ) => (
    <Campo id={`dir-${clave}`} etiqueta={etiqueta} obligatorio>
      <input
        id={`dir-${clave}`}
        type="text"
        value={nueva[clave] ?? ""}
        placeholder={placeholder}
        onChange={(e) => campoNueva(clave, e.target.value)}
        style={estiloInput()}
      />
    </Campo>
  );

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8">
        <h2
          style={{
            ...meta,
            fontSize: "16px",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--primary-black)",
            margin: 0,
          }}
        >
          {titulo}
        </h2>

        <div className="flex flex-col gap-4 mt-4">
          <BuscadorDireccionMapa
            busqueda={busqueda}
            onBusquedaChange={setBusqueda}
            ubicacion={ubicacion}
            mensajeAyuda={mensajeAyuda}
            onSeleccionar={(l) => {
              setNueva((d) => {
                const sinZona = { ...d };
                // Primero se borra la zona del punto anterior. Después se
                // escribe solo lo que trae el punto nuevo.
                for (const clave of CAMPOS_DE_ZONA) sinZona[clave] = "";
                return { ...sinZona, ...l.datos };
              });
              setFaltanDeLaUbicacion(
                CAMPOS_DE_ZONA.some((clave) => !(l.datos[clave] ?? "").trim()),
              );
              setUbicacion(`${l.titulo}, ${l.detalle}`);
              setBusqueda("");
              setError(null);
            }}
          />

          {/* Qué falta, cuando la ubicación no trajo todo. Va en gris y con
              role="status": es una indicación de qué sigue, no un error de
              algo que la persona hizo mal. */}
          {faltanDeLaUbicacion && (
            <p
              role="status"
              style={{
                ...meta,
                fontSize: "13px",
                lineHeight: "19px",
                color: "var(--gray-80)",
                margin: 0,
                padding: "10px 12px",
                backgroundColor: "var(--gray-3)",
                borderRadius: "10px",
              }}
            >
              {STR.agendar.completaFaltantes}
            </p>
          )}

          {/* Diez campos obligatorios: si falta uno, el técnico puede no
              llegar y el prototipo no tiene cómo pedirlo después. Las
              indicaciones para llegar van aparte, abajo. */}
          {inputTexto("alias", STR.agendar.alias, STR.agendar.aliasPlaceholder)}
          {inputTexto("provincia", STR.agendar.provincia)}
          {inputTexto("distrito", STR.agendar.distrito)}
          {inputTexto("corregimiento", STR.agendar.corregimiento)}
          {inputTexto("barrio", STR.agendar.barrio)}
          {inputTexto("calle", STR.agendar.calle)}
          {inputTexto("casa", STR.agendar.casa)}
          {inputTexto("edificio", STR.agendar.edificio)}
          {inputTexto("piso", STR.agendar.piso)}
          {inputTexto("numero", STR.agendar.numero)}

          {/* Indicaciones para llegar o acceder.
              ⚠️ Opcional es una PROPUESTA a validar con negocio, no una
              decisión aprobada: ver validarDireccionNueva. Va en textarea
              porque lo que se pide acá es una frase, no un dato corto. */}
          <Campo
            id="dir-detalles"
            etiqueta={STR.agendar.detalles}
            ayuda={
              <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-60)", margin: 0 }}>
                {STR.agendar.detallesAyuda}
              </p>
            }
          >
            <textarea
              id="dir-detalles"
              value={nueva.detalles ?? ""}
              placeholder={STR.agendar.detallesPlaceholder}
              onChange={(e) => campoNueva("detalles", e.target.value)}
              rows={2}
              style={{ ...estiloInput(), height: "auto", minHeight: "66px", paddingTop: "10px", resize: "vertical" }}
            />
          </Campo>
        </div>

        {error && (
          <p
            role="alert"
            style={{ ...meta, fontSize: "12px", color: "var(--error-red)", margin: "10px 0 0" }}
          >
            {error}
          </p>
        )}
      </div>

      <div
        className="px-6 py-4 bg-white flex-shrink-0"
        style={{ borderTop: "1px solid var(--gray-8)" }}
      >
        {/* El CTA está siempre activo y valida al tocarlo. `disabled` acá es
            la excepción de siempre: el envío en curso. */}
        <button
          onClick={guardar}
          disabled={guardando}
          aria-busy={guardando}
          className="w-full transition-transform hover:scale-[1.01] active:scale-[0.99] border-none"
          style={{
            height: "44px",
            backgroundColor: "var(--primary-yellow)",
            borderRadius: "12px",
            ...meta,
            fontSize: "14px",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--primary-black)",
            cursor: guardando ? "default" : "pointer",
            opacity: guardando ? 0.7 : 1,
          }}
        >
          {guardando ? STR.agendar.guardandoDireccion : textoGuardar}
        </button>
      </div>
    </>
  );
}
