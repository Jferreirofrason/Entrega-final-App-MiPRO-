import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { AlertCircle, ArrowLeft, ChevronRight, Info, Search } from "lucide-react";
import { STR } from "../i18n/strings";
import { leerBorrador, guardarBorrador } from "../data/borradorGarantia";
import {
  type CampoPaso1,
  ProductoSolicitud,
  faltantesPaso1,
} from "../logic/solicitudGarantia";
import {
  type ProductoDeFactura,
  type ResultadoFactura,
  datosQueFaltan,
  precargaDesdeFactura,
} from "../logic/busquedaFactura";
import { buscarFacturaDemo, leerEscenarioFactura } from "../data/facturas";
import { formatearFechaDiaMesAnio } from "../logic/fechas";
import { ProgresoPasos } from "../components/garantia/ProgresoPasos";
import { Campo, estiloInput } from "../components/garantia/Campo";
import { SelectorBuscable } from "../components/garantia/SelectorBuscable";
import { AyudaSheet } from "../components/garantia/AyudaSheet";
import { DiagramaRecibo } from "../components/garantia/ReciboAyuda";

// Paso 1 de la garantía: el formulario del producto, DIRECTO.
//
// "Solicitar ayuda por garantía" aterriza acá sin pantallas intermedias
// (decisión de diseño sobre la referencia visual aprobada). El orden de los
// campos sigue esa referencia: factura, fecha de compra, comercio, marca,
// tipo, código, modelo, serie y nombre del producto. TODOS son
// obligatorios menos el número de serie, el único opcional: es el dato más
// difícil de encontrar y exigirlo dejaría a alguien sin poder pedir su
// garantía. Sin factura no se puede
// crear el reclamo desde la app (no existe la opción de continuar sin
// comprobante). Si se llega desde la revisión final (editar), "Siguiente"
// vuelve directo a ella en lugar de seguir el flujo lineal.
const TIPOS_PRODUCTO = [
  "Aire acondicionado", "Lavadora", "Secadora", "Refrigeradora", "Estufa",
  "Calentador", "Lavavajillas", "Microondas", "Abanico", "Otro",
];
const MARCAS = [
  "Panasonic", "Samsung", "LG", "Whirlpool", "Mabe",
  "Frigidaire", "Carrier", "Rheem", "Otra",
];
const COMERCIOS = ["Novey", "Cochez", "Otro comercio"];

/** A qué control del DOM corresponde cada campo, para poder enfocarlo. */
const IDS_DE_CAMPO: Record<CampoPaso1, string> = {
  factura: "factura",
  fechaCompra: "fecha-compra",
  comercio: "comercio",
  marca: "marca",
  tipo: "tipo",
  codigo: "codigo",
  modelo: "modelo",
  alias: "alias",
};

function fechaISO(d: Date): string {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function GarantiaProducto() {
  const navigate = useNavigate();
  const location = useLocation();
  const desdeRevision = Boolean(
    (location.state as { desdeRevision?: boolean } | null)?.desdeRevision,
  );
  // Entrada desde Mis productos: el formulario llega completo con los datos
  // de la compra y la persona solo revisa. Es el ÚNICO agregado del flujo de
  // garantía: ni un campo, ni una pregunta, ni un estado cambian.
  const estadoCompra = location.state as
    | { desdeCompra?: boolean; manual?: boolean; compraCompleta?: boolean }
    | null;
  const desdeCompra = Boolean(estadoCompra?.desdeCompra);
  // Un producto cargado a mano no tiene compra registrada: el aviso no dice
  // que "no encontramos" datos que nunca existieron, pide los que faltan.
  const desdeManual = desdeCompra && Boolean(estadoCompra?.manual);
  const compraIncompleta =
    desdeCompra && !desdeManual && estadoCompra?.compraCompleta === false;
  const inicial = leerBorrador().producto;

  const [factura, setFactura] = useState(inicial?.numeroFactura ?? "");
  const [fechaCompra, setFechaCompra] = useState(inicial?.fechaCompra ?? "");
  const [comercio, setComercio] = useState(inicial?.comercio ?? "");
  const [tipo, setTipo] = useState(inicial?.tipo ?? "");
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [codigo, setCodigo] = useState(inicial?.codigoProducto ?? "");
  const [modelo, setModelo] = useState(inicial?.modelo ?? "");
  const [serie, setSerie] = useState(inicial?.serie ?? "");
  const [alias, setAlias] = useState(inicial?.alias ?? "");
  const [ayudaVisible, setAyudaVisible] = useState<"modelo" | "serie" | null>(null);
  const [ayudaFactura, setAyudaFactura] = useState(false);
  const [ayudaCodigo, setAyudaCodigo] = useState(false);
  // Un error POR CAMPO. Antes era uno solo y se mostraba siempre debajo del
  // número de factura: faltando la marca, la factura quedaba en rojo y el
  // foco se iba a un campo que estaba bien.
  const [errores, setErrores] = useState<Partial<Record<CampoPaso1, string>>>({});
  const campoFactura = useRef<HTMLInputElement>(null);

  // ── Buscar la compra por la factura ──
  // Exploración funcional con datos ficticios: ver logic/busquedaFactura.ts.
  type FaseFactura =
    | { tipo: "inicio" }
    | { tipo: "buscando" }
    | { tipo: "resultado"; resultado: ResultadoFactura }
    | { tipo: "error" }
    | { tipo: "usada"; comercio: string; fecha: string; incompleto: boolean }
    | { tipo: "aMano" };
  const [faseFactura, setFaseFactura] = useState<FaseFactura>({ tipo: "inicio" });
  const buscando = useRef(false);

  const limpiarError = (campo: CampoPaso1) =>
    setErrores((previos) => {
      if (!previos[campo]) return previos;
      const proximos = { ...previos };
      delete proximos[campo];
      return proximos;
    });

  const buscarCompra = () => {
    if (buscando.current) return;
    if (!factura.trim()) {
      setErrores((p) => ({ ...p, factura: STR.factura.sinNumero }));
      campoFactura.current?.focus();
      return;
    }
    buscando.current = true;
    setFaseFactura({ tipo: "buscando" });
    buscarFacturaDemo(factura, leerEscenarioFactura(location.search))
      .then((resultado) => {
        buscando.current = false;
        setFaseFactura({ tipo: "resultado", resultado });
      })
      .catch(() => {
        buscando.current = false;
        setFaseFactura({ tipo: "error" });
      });
  };

  const usarProductoDeFactura = (
    resultado: Extract<ResultadoFactura, { estado: "encontrada" }>,
    producto: ProductoDeFactura,
  ) => {
    const datos = precargaDesdeFactura(resultado.factura, producto);
    // Se escribe TODO lo que corresponde a este producto, también lo que la
    // factura no trae, que queda vacío y editable: el aviso lo pide.
    //
    // La versión anterior solo escribía los valores presentes, y elegir un
    // producto de factura corta después de haber visto uno completo dejaba
    // la marca y el modelo del producto ANTERIOR en el formulario. Es el
    // mismo error que el del alta de dirección: conservar en silencio los
    // datos de otra cosa es peor que dejarlos en blanco.
    setFactura(datos.numeroFactura);
    setFechaCompra(datos.fechaCompra);
    setComercio(datos.comercio);
    setMarca(datos.marca);
    setTipo(datos.tipo);
    setCodigo(datos.codigo);
    setModelo(datos.modelo);
    setAlias(datos.alias);
    setErrores({});
    setFaseFactura({
      tipo: "usada",
      comercio: resultado.factura.comercio,
      fecha: resultado.factura.fecha,
      incompleto: datosQueFaltan(producto).length > 0,
    });
  };

  const meta = { fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif" } as const;
  const hoy = fechaISO(new Date());

  const continuar = () => {
    const producto: ProductoSolicitud = {
      // Lo que vino de la compra se conserva: el id del producto y los datos
      // de origen viajan en el payload aunque la persona corrija un campo.
      registradoId: inicial?.registradoId,
      compraOriginal: inicial?.compraOriginal,
      nombre: alias.trim() || (tipo ? `${tipo}${marca ? ` ${marca}` : ""}` : ""),
      numeroFactura: factura.trim() || undefined,
      fechaCompra: fechaCompra || undefined,
      comercio: comercio || undefined,
      tipo: tipo || undefined,
      marca: marca || undefined,
      codigoProducto: codigo.trim() || undefined,
      modelo: modelo.trim() || undefined,
      serie: serie.trim() || undefined,
      alias: alias.trim() || undefined,
    };

    const faltantes = faltantesPaso1({ producto });
    if (faltantes.length > 0) {
      const porCampo: Partial<Record<CampoPaso1, string>> = {};
      for (const f of faltantes) {
        if (f.campo) porCampo[f.campo] = f.mensaje;
      }
      setErrores(porCampo);
      // El foco va al primer campo que falta, no siempre a la factura.
      const primero = faltantes[0]?.campo;
      if (primero === "factura") campoFactura.current?.focus();
      else if (primero) document.getElementById(IDS_DE_CAMPO[primero])?.focus();
      return;
    }
    guardarBorrador({ producto });
    if (desdeRevision) {
      navigate(-1);
      return;
    }
    navigate("/garantia/problema");
  };

  const ayudaBoton = (clave: "modelo" | "serie", texto: string) => (
    <button
      type="button"
      onClick={() => setAyudaVisible(ayudaVisible === clave ? null : clave)}
      className="px-0"
      style={{
        ...meta,
        fontSize: "12px",
        fontWeight: "var(--font-weight-medium)",
        color: "var(--info-blue)",
        background: "none",
        border: "none",
        cursor: "pointer",
        minHeight: "24px",
      }}
    >
      {texto}
    </button>
  );

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "var(--primary-white)" }}>
      <header
        className="px-6 pt-[20px] pb-2 bg-white sticky top-0 z-20"
        style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            aria-label={STR.garantiaFlujo.volver}
            className="w-11 h-11 rounded-[10px] flex items-center justify-center transition-opacity hover:opacity-80 border flex-shrink-0"
            style={{ backgroundColor: "var(--primary-white)", borderColor: "var(--gray-20)", cursor: "pointer" }}
          >
            <ArrowLeft size={20} strokeWidth={2} color="var(--primary-black)" aria-hidden="true" />
          </button>
          <h1
            className="truncate flex-1"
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
            {STR.garantiaFlujo.titulo}
          </h1>
        </div>
        <ProgresoPasos paso={1} />
      </header>

      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8">
        <div className="flex flex-col gap-4">
          {/* Precarga desde una compra. Si la compra no traía todo, el aviso
              lo dice con las palabras del pedido y la persona completa SOLO
              lo que falta: nada se inventa para que el formulario pase. */}
          {desdeCompra && (
            <div
              className="flex"
              style={{
                gap: "10px",
                padding: "12px 14px",
                borderRadius: "12px",
                border: "1px solid var(--gray-8)",
                backgroundColor: "var(--gray-3)",
              }}
            >
              <Info
                size={16}
                strokeWidth={2}
                color="var(--gray-60)"
                style={{ flexShrink: 0, marginTop: "1px" }}
                aria-hidden="true"
              />
              <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-80)", margin: 0 }}>
                {desdeManual
                  ? STR.compras.precargaManual
                  : compraIncompleta
                    ? STR.compras.precargaIncompleta
                    : STR.compras.precargaGarantia}
              </p>
            </div>
          )}
          {/* 1. Factura, siempre obligatoria: sin ella no se crea el reclamo */}
          <Campo
            id="factura"
            etiqueta={STR.garantiaFlujo.p1Factura}
            obligatorio
            error={errores.factura}
            ayuda={
              <div>
                <button
                  type="button"
                  onClick={() => setAyudaFactura(true)}
                  className="px-0"
                  style={{
                    ...meta,
                    fontSize: "12px",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--info-blue)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    minHeight: "24px",
                  }}
                >
                  {STR.garantiaFlujo.p1FacturaAyuda}
                </button>
                <AyudaSheet
                  abierto={ayudaFactura}
                  onCerrar={() => setAyudaFactura(false)}
                  titulo={STR.garantiaFlujo.p1FacturaAyuda}
                  imagen={<DiagramaRecibo resaltar="factura" />}
                >
                  <p>{STR.garantiaFlujo.p1FacturaAyudaTexto}</p>
                </AyudaSheet>
              </div>
            }
          >
            <input
              id="factura"
              ref={campoFactura}
              type="text"
              placeholder={STR.garantiaFlujo.p1FacturaPlaceholder}
              value={factura}
              onChange={(e) => {
                setFactura(e.target.value);
                limpiarError("factura");
                // Cambiar el número deja sin sentido el resultado anterior.
                if (faseFactura.tipo !== "aMano") setFaseFactura({ tipo: "inicio" });
              }}
              style={estiloInput(Boolean(errores.factura))}
            />
          </Campo>

          {/* ── Buscar la compra por la factura ──
              EXPLORACIÓN FUNCIONAL CON DATOS FICTICIOS: no hay integración y
              la app no accede a la factura de nadie (ver
              logic/busquedaFactura.ts). Va pegado al campo de la factura y
              no en una pantalla aparte: el número ya se escribe acá, así que
              no hace falta pedirlo dos veces. El formulario de abajo queda
              siempre visible y editable: buscar es un atajo, no un requisito.
              Si la búsqueda no sirve, se completa a mano como siempre. */}
          <div>
            {(faseFactura.tipo === "inicio" || faseFactura.tipo === "aMano") && (
              <>
                <button
                  type="button"
                  onClick={buscarCompra}
                  className="flex items-center justify-center gap-2 w-full border transition-opacity hover:opacity-80"
                  style={{
                    height: "44px",
                    borderRadius: "10px",
                    borderColor: "var(--gray-20)",
                    backgroundColor: "var(--primary-white)",
                    ...meta,
                    fontSize: "14px",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--primary-black)",
                    cursor: "pointer",
                  }}
                >
                  <Search size={16} strokeWidth={2.5} color="var(--primary-black)" aria-hidden="true" />
                  {STR.factura.buscar}
                </button>
                <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-60)", margin: "6px 0 0" }}>
                  {STR.factura.explicacion}
                </p>
              </>
            )}

            {faseFactura.tipo === "buscando" && (
              <p
                role="status"
                aria-busy="true"
                style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: 0, minHeight: "44px" }}
                className="flex items-center"
              >
                {STR.factura.buscando}
              </p>
            )}

            {faseFactura.tipo === "resultado" &&
              faseFactura.resultado.estado === "encontrada" && (
                <div
                  style={{
                    border: "1px solid var(--gray-20)",
                    borderRadius: "12px",
                    padding: "14px",
                    backgroundColor: "var(--primary-white)",
                  }}
                >
                  <p style={{ ...meta, fontSize: "13px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: 0 }}>
                    {STR.factura.compra(
                      faseFactura.resultado.factura.comercio,
                      formatearFechaDiaMesAnio(faseFactura.resultado.factura.fecha) ??
                        faseFactura.resultado.factura.fecha,
                    )}
                  </p>
                  <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-60)", margin: "2px 0 0" }}>
                    {faseFactura.resultado.elegibles.length === 1
                      ? STR.factura.unProducto
                      : STR.factura.variosProductos(faseFactura.resultado.elegibles.length)}
                  </p>
                  <div className="flex flex-col" style={{ marginTop: "10px", gap: "8px" }}>
                    {faseFactura.resultado.elegibles.map((producto) => {
                      const resultado = faseFactura.resultado as Extract<
                        ResultadoFactura,
                        { estado: "encontrada" }
                      >;
                      const detalle = [producto.marca, producto.modelo]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <button
                          key={producto.id}
                          type="button"
                          onClick={() => usarProductoDeFactura(resultado, producto)}
                          className="flex items-center gap-2 w-full text-left border transition-opacity hover:opacity-80"
                          style={{
                            minHeight: "44px",
                            padding: "10px 12px",
                            borderRadius: "10px",
                            borderColor: "var(--gray-20)",
                            backgroundColor: "var(--gray-3)",
                            cursor: "pointer",
                          }}
                        >
                          <span className="flex-1 min-w-0">
                            <span
                              className="block"
                              style={{ ...meta, fontSize: "13px", lineHeight: "18px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)" }}
                            >
                              {producto.nombre}
                            </span>
                            {/* Sin marca ni modelo, esta línea no se dibuja:
                                un rótulo con el valor vacío no se muestra. */}
                            {detalle && (
                              <span
                                className="block"
                                style={{ ...meta, fontSize: "12px", lineHeight: "17px", color: "var(--gray-60)" }}
                              >
                                {detalle}
                              </span>
                            )}
                          </span>
                          <ChevronRight size={16} strokeWidth={2.5} color="var(--gray-60)" style={{ flexShrink: 0 }} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                  {/* Lo que la factura trae y acá no se ofrece, dicho en vez
                      de escondido: si la factura tenía cuatro líneas y se
                      ven dos, hay que explicar por qué. */}
                  {faseFactura.resultado.factura.productos.length >
                    faseFactura.resultado.elegibles.length && (
                    <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-60)", margin: "10px 0 0" }}>
                      {STR.factura.omitidos(
                        faseFactura.resultado.factura.productos.length -
                          faseFactura.resultado.elegibles.length,
                      )}
                    </p>
                  )}
                </div>
              )}

            {/* No encontrada, sin productos elegibles y error de consulta.
                Los tres dicen qué pasó y los tres dejan la salida a mano,
                que es la que siempre funcionó. */}
            {((faseFactura.tipo === "resultado" &&
              faseFactura.resultado.estado !== "encontrada") ||
              faseFactura.tipo === "error") && (
              <div
                className="flex items-start gap-2"
                style={{ padding: "12px 14px", borderRadius: "12px", backgroundColor: "var(--gray-3)" }}
              >
                <AlertCircle size={16} strokeWidth={2} color="var(--gray-60)" style={{ flexShrink: 0, marginTop: "1px" }} aria-hidden="true" />
                <div className="min-w-0">
                  <p role="status" style={{ ...meta, fontSize: "13px", lineHeight: "19px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: 0 }}>
                    {faseFactura.tipo === "error"
                      ? STR.factura.errorTitulo
                      : faseFactura.resultado.estado === "sin-elegibles"
                        ? STR.factura.sinElegiblesTitulo
                        : STR.factura.sinResultadoTitulo}
                  </p>
                  <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-80)", margin: "2px 0 0" }}>
                    {faseFactura.tipo === "error"
                      ? STR.factura.errorTexto
                      : faseFactura.resultado.estado === "sin-elegibles"
                        ? STR.factura.sinElegiblesTexto
                        : STR.factura.sinResultadoTexto}
                  </p>
                  <div className="flex flex-wrap items-center" style={{ gap: "14px", marginTop: "8px" }}>
                    {faseFactura.tipo === "error" && (
                      <button
                        type="button"
                        onClick={buscarCompra}
                        className="px-0"
                        style={{ ...meta, fontSize: "13px", fontWeight: "var(--font-weight-medium)", color: "var(--info-blue)", background: "none", border: "none", cursor: "pointer", minHeight: "44px" }}
                      >
                        {STR.factura.reintentar}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setFaseFactura({ tipo: "aMano" })}
                      className="px-0"
                      style={{ ...meta, fontSize: "13px", fontWeight: "var(--font-weight-medium)", color: "var(--info-blue)", background: "none", border: "none", cursor: "pointer", minHeight: "44px" }}
                    >
                      {STR.factura.aMano}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Ya se usó un producto de la factura: qué se trajo y de dónde,
                más la puerta para volver a buscar. */}
            {faseFactura.tipo === "usada" && (
              <div
                className="flex items-start gap-2"
                style={{ padding: "12px 14px", borderRadius: "12px", backgroundColor: "var(--gray-3)" }}
              >
                <Info size={16} strokeWidth={2} color="var(--gray-60)" style={{ flexShrink: 0, marginTop: "1px" }} aria-hidden="true" />
                <div className="min-w-0">
                  <p style={{ ...meta, fontSize: "13px", lineHeight: "19px", fontWeight: "var(--font-weight-medium)", color: "var(--primary-black)", margin: 0 }}>
                    {STR.factura.compra(
                      faseFactura.comercio,
                      formatearFechaDiaMesAnio(faseFactura.fecha) ?? faseFactura.fecha,
                    )}
                  </p>
                  <p role="status" style={{ ...meta, fontSize: "13px", lineHeight: "19px", color: "var(--gray-80)", margin: "2px 0 0" }}>
                    {faseFactura.incompleto
                      ? STR.factura.precargadoIncompleto
                      : STR.factura.precargado}
                  </p>
                  <button
                    type="button"
                    onClick={() => setFaseFactura({ tipo: "inicio" })}
                    className="px-0"
                    style={{ ...meta, fontSize: "13px", fontWeight: "var(--font-weight-medium)", color: "var(--info-blue)", background: "none", border: "none", cursor: "pointer", minHeight: "44px" }}
                  >
                    {STR.factura.otraFactura}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 2. Fecha de compra, obligatoria */}
          <Campo
            id="fecha-compra"
            etiqueta={STR.garantiaFlujo.p1FechaCompra}
            obligatorio
            error={errores.fechaCompra}
            ayuda={
              <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-60)", margin: 0 }}>
                {STR.garantiaFlujo.p1FechaCompraAyuda}
              </p>
            }
          >
            <input
              id="fecha-compra"
              type="date"
              max={hoy}
              value={fechaCompra}
              onChange={(e) => {
                setFechaCompra(e.target.value);
                limpiarError("fechaCompra");
              }}
              style={estiloInput(Boolean(errores.fechaCompra))}
            />
          </Campo>

          {/* 3. Comprado en */}
          <Campo
            id="comercio"
            etiqueta={STR.garantiaFlujo.p1Comercio}
            obligatorio
            error={errores.comercio}
          >
            {/* La opción vacía lleva texto: sin él el campo se veía en blanco,
                como si estuviera roto, al lado de los que dicen "Selecciona...". */}
            <select
              id="comercio"
              value={comercio}
              onChange={(e) => {
                setComercio(e.target.value);
                limpiarError("comercio");
              }}
              style={{
                ...estiloInput(Boolean(errores.comercio)),
                appearance: "auto",
                color: comercio ? "var(--foreground)" : "var(--gray-60)",
              }}
            >
              <option value="">{STR.garantiaFlujo.p1ComercioPlaceholder}</option>
              {COMERCIOS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Campo>

          {/* 4. Marca: selector predictivo, se escribe y filtra en vivo. Va
              antes del tipo: se elige de qué marca es y recién después qué
              equipo, que es el orden en que la persona mira la etiqueta. */}
          <Campo
            id="marca"
            etiqueta={STR.garantiaFlujo.p1Marca}
            obligatorio
            error={errores.marca}
          >
            <SelectorBuscable
              id="marca"
              value={marca}
              onChange={(valor) => {
                setMarca(valor);
                limpiarError("marca");
              }}
              opciones={MARCAS}
              placeholder={STR.garantiaFlujo.p1MarcaPlaceholder}
              buscarPlaceholder={STR.garantiaFlujo.p1MarcaBuscar}
              sinResultados={STR.garantiaFlujo.p1MarcaSinResultados}
            />
          </Campo>

          {/* 5. Tipo de producto: selector con búsqueda interna, escala sin
              volverse un desplegable larguísimo a medida que crece la lista. */}
          <Campo
            id="tipo"
            etiqueta={STR.garantiaFlujo.p1Tipo}
            obligatorio
            error={errores.tipo}
          >
            <SelectorBuscable
              id="tipo"
              value={tipo}
              onChange={(valor) => {
                setTipo(valor);
                limpiarError("tipo");
              }}
              opciones={TIPOS_PRODUCTO}
              placeholder={STR.garantiaFlujo.p1TipoPlaceholder}
              buscarPlaceholder={STR.garantiaFlujo.p1TipoBuscar}
              sinResultados={STR.garantiaFlujo.p1TipoSinResultados}
            />
          </Campo>

          {/* 6. Código de producto (SKU) */}
          <Campo
            id="codigo"
            etiqueta={STR.garantiaFlujo.p1Codigo}
            obligatorio
            error={errores.codigo}
            ayuda={
              <div>
                <button
                  type="button"
                  onClick={() => setAyudaCodigo(true)}
                  className="px-0"
                  style={{
                    ...meta,
                    fontSize: "12px",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--info-blue)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    minHeight: "24px",
                  }}
                >
                  {STR.garantiaFlujo.p1CodigoAyuda}
                </button>
                <AyudaSheet
                  abierto={ayudaCodigo}
                  onCerrar={() => setAyudaCodigo(false)}
                  titulo={STR.garantiaFlujo.p1CodigoAyuda}
                  imagen={<DiagramaRecibo resaltar="codigo" />}
                >
                  <p>{STR.garantiaFlujo.p1CodigoAyudaTexto}</p>
                </AyudaSheet>
              </div>
            }
          >
            <input
              id="codigo"
              type="text"
              placeholder={STR.garantiaFlujo.p1CodigoPlaceholder}
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value);
                limpiarError("codigo");
              }}
              style={estiloInput(Boolean(errores.codigo))}
            />
          </Campo>

          {/* 7. Modelo */}
          <Campo
            id="modelo"
            etiqueta={STR.garantiaFlujo.p1Modelo}
            obligatorio
            error={errores.modelo}
            ayuda={
              <div>
                {ayudaBoton("modelo", STR.garantiaFlujo.p1ModeloAyuda)}
                {ayudaVisible === "modelo" && (
                  <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-80)", margin: "2px 0 0" }}>
                    {STR.garantiaFlujo.p1ModeloAyudaTexto}
                  </p>
                )}
              </div>
            }
          >
            <input
              id="modelo"
              type="text"
              placeholder={STR.garantiaFlujo.p1ModeloPlaceholder}
              value={modelo}
              onChange={(e) => {
                setModelo(e.target.value);
                limpiarError("modelo");
              }}
              style={estiloInput(Boolean(errores.modelo))}
            />
          </Campo>

          {/* 8. Número de serie, opcional */}
          <Campo
            id="serie"
            etiqueta={STR.garantiaFlujo.p1Serie}
            ayuda={
              <div>
                {ayudaBoton("serie", STR.garantiaFlujo.p1SerieAyuda)}
                {ayudaVisible === "serie" && (
                  <p style={{ ...meta, fontSize: "12px", lineHeight: "18px", color: "var(--gray-80)", margin: "2px 0 0" }}>
                    {STR.garantiaFlujo.p1SerieAyudaTexto}
                  </p>
                )}
              </div>
            }
          >
            <input
              id="serie"
              type="text"
              placeholder={STR.garantiaFlujo.p1SeriePlaceholder}
              value={serie}
              onChange={(e) => setSerie(e.target.value)}
              style={estiloInput()}
            />
          </Campo>

          {/* 9. Nombre del producto */}
          <Campo
            id="alias"
            etiqueta={STR.garantiaFlujo.p1Alias}
            obligatorio
            error={errores.alias}
          >
            <input
              id="alias"
              type="text"
              placeholder={STR.garantiaFlujo.p1AliasPlaceholder}
              value={alias}
              onChange={(e) => {
                setAlias(e.target.value);
                limpiarError("alias");
              }}
              style={estiloInput(Boolean(errores.alias))}
            />
          </Campo>
        </div>
      </div>

      <div className="px-6 py-4 bg-white flex-shrink-0" style={{ borderTop: "1px solid var(--gray-8)" }}>
        <button
          onClick={continuar}
          className="w-full transition-transform hover:scale-[1.01] active:scale-[0.99] border-none"
          style={{
            height: "44px",
            backgroundColor: "var(--primary-yellow)",
            borderRadius: "12px",
            ...meta,
            fontSize: "14px",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--primary-black)",
            cursor: "pointer",
          }}
        >
          {STR.garantiaFlujo.siguiente}
        </button>
      </div>
    </div>
  );
}
