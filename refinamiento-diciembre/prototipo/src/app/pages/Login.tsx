import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import logoUrl from "../../imports/logo.svg";
import {
  MENSAJES_DE_ACCESO,
  clasificarFalloDeAcceso,
  leerEscenarioAcceso,
  type FalloDeAcceso,
} from "../logic/acceso";
import {
  useAltoDelTeclado,
  useCampoVisibleConTeclado,
} from "../lib/campoVisibleConTeclado";

// Los campos son blancos sobre el fondo oscuro, así que el borde no sirve
// para separarlos del fondo: queda transparente y se usa solo para el foco
// (amarillo) y para el error (rojo). Transparente y no "sin borde" para que
// al enfocar no se mueva nada.
const inputStyle = (hasError: boolean): React.CSSProperties => ({
  width: "100%",
  // 48px. El mínimo táctil del sistema es 44; acá entran 48 de sobra y la
  // pantalla gana presencia. Antes eran 38, una desviación de estiloInput
  // que arrastraban las pantallas de acceso.
  height: "48px",
  borderRadius: "var(--radius)",
  padding: "10px 14px",
  border: hasError ? "1px solid var(--error-red)" : "1px solid transparent",
  fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
  fontSize: "15px",
  color: "var(--primary-black)",
  backgroundColor: "var(--primary-white)",
  outline: "none",
  boxSizing: "border-box" as const,
});

// Sobre el degradado oscuro la etiqueta va en blanco. El gris de interfaz
// (--gray-60) acá no se lee.
const labelStyle: React.CSSProperties = {
  fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
  fontSize: "13px",
  lineHeight: "19px",
  fontWeight: "var(--font-weight-medium)" as any,
  color: "var(--primary-white)",
};

const errorStyle: React.CSSProperties = {
  fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
  fontSize: "12px",
  color: "var(--error-red)",
  fontWeight: "var(--font-weight-medium)" as any,
};

// Pantalla de acceso.
//
// ─── Por qué esta pantalla está armada así ────────────────────────────
//
// 1. EL TECLADO TAPABA CONTENIDO. Esta pantalla no está dentro de Layout
//    (ver routes.tsx: las de acceso van sueltas, sin barra inferior), así
//    que no recibía nada del manejo de teclado que sí tienen todas las
//    demás.
//
//    La corrección de la primera ronda fue reservar el alto del teclado al
//    pie y volver a traer el campo enfocado. Eso alcanzó para el botón,
//    pero no para el resto: la hoja blanca ocupaba todo el alto del marco
//    (flex-1) y el enlace de registro iba empujado al borde de abajo con
//    mt-auto, o sea exactamente donde aparece el teclado.
//
//    DICIEMBRE, REDISEÑO. La pantalla es UNA SOLA, de punta a punta: el
//    degradado de acceso es todo el fondo y el formulario va apoyado
//    directo encima. No hay hoja blanca, ni tarjeta, ni esquinas
//    redondeadas arriba. Eso último fue pedido explícito de Julieta, dos
//    veces: la hoja blanca sobre la franja oscura se leía como un popup o
//    un panel que sube, y lo que ella quiere es la pantalla completa de
//    una app de banco.
//
//    Consecuencia visual: los campos son blancos sobre oscuro, las
//    etiquetas van en blanco y los enlaces secundarios en amarillo de
//    marca. El amarillo como texto está permitido acá porque el fondo es
//    oscuro; sobre blanco sigue prohibido (va #8A7A00).
//
//    El contenido termina donde termina y abajo queda fondo vacío. Ese
//    vacío es el lugar donde entra el teclado, así que no tapa nada.
//
//    Medido en 390 × 844 con el teclado de iOS (336pt, quedan 508
//    visibles): entra todo, enlace de registro incluido, con mucho aire.
//    En el iPhone SE (667pt, quedan 407) no alcanzaba, así que con el
//    teclado abierto el encabezado se contrae: baja el padding de arriba,
//    el logo se va y el formulario sube. Nada de contraerlo con
//    min-height ni con espacios vacíos: cambia el padding y listo.
//
//    No hay mt-auto en esta pantalla. Si alguien lo vuelve a poner, el
//    bug vuelve.
//
// 2. TODO FALLO SE LEÍA IGUAL. Ver logic/acceso.ts: contraseña equivocada,
//    corte de conexión y servicio caído son tres mensajes distintos.
//
// Lo que NO se tocó, a propósito: nada de sesión. Esta pantalla no guarda
// credenciales ni token, y en toda la app no hay un solo listener de
// visibilitychange, blur o focus que cierre la sesión al cambiar de app.
// La pérdida de sesión que reportó José no se pudo reproducir (Victoria no
// la vio) y parte de ese reporte venía de una versión vieja publicada. Si
// vuelve a aparecer, hay que mirarlo con la versión actual a la vista:
// agregar acá una "corrección" a ciegas sería inventar una causa.
//
// Tampoco se agregó el banner de promoción que tiene la referencia del
// banco. No hay contenido de campaña aprobado para acá, y la app nunca
// muestra un espacio de negocio vacío ni inventado.
export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // Que el campo enfocado no quede abajo del teclado, igual que en el resto
  // de la app.
  useCampoVisibleConTeclado();
  const altoTeclado = useAltoDelTeclado();
  const tecladoAbierto = altoTeclado > 0;
  // Dos grados de contracción, no uno.
  //
  // Con el teclado abierto siempre se va el logo y sube el formulario: con
  // eso alcanza en un iPhone de 844 pt, que deja 508 px a la vista.
  //
  // En un iPhone SE quedan 407 y, si además hay un aviso de fallo, el botón
  // se iba abajo de la línea del teclado. Ahí se va también el título. No se
  // decide por modelo de teléfono sino por el alto que queda libre, que es
  // el dato real: debajo de 460 px la pantalla entra en modo compacto.
  const altoVisible =
    typeof window === "undefined" ? 0 : window.innerHeight - altoTeclado;
  const compacto = tecladoAbierto && altoVisible < 460;

  // El inicio de sesión es únicamente con correo electrónico.
  const [email, setEmail] = useState("");

  // Password
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  // El fallo del último intento. Es distinto de `errors`, que son los
  // campos incompletos del formulario: esto es lo que contestó (o no
  // contestó) el servicio.
  const [fallo, setFallo] = useState<FalloDeAcceso | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = "Ingresa tu correo electrónico";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Correo inválido";
    if (!password) e.password = "Ingresa tu contraseña";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    setFallo(null);
    if (!validate()) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const cual = clasificarFalloDeAcceso(
        // navigator.onLine puede no existir en un entorno de prueba.
        navigator.onLine ?? true,
        leerEscenarioAcceso(location.search),
      );
      if (cual) {
        // Lo escrito se conserva: se reintenta sin volver a cargar nada. La
        // contraseña se deja para que se pueda corregir una letra, que es
        // lo que falla casi siempre.
        setFallo(cual);
        return;
      }
      navigate("/?servicios=vacio");
    }, 1200);
  };

  const mensaje = fallo ? MENSAJES_DE_ACCESO[fallo] : null;

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>, field: string) => {
    if (!errors[field]) e.currentTarget.style.borderColor = "var(--primary-yellow)";
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>, field: string) => {
    if (!errors[field]) e.currentTarget.style.borderColor = "transparent";
  };

  return (
    <div
      className="flex flex-col h-full relative auth-gradient !overflow-y-auto overflow-x-hidden"
      // Con el teclado abierto, este padding es lo que permite desplazar si
      // algún caso (un aviso de fallo en una pantalla corta) pasa la línea
      // del teclado. Sin teclado es 0 y la pantalla se ve igual que siempre.
      style={{ paddingBottom: altoTeclado || undefined }}
    >
      {/* Encabezado: solo el logo, centrado.
          NO hay flecha de volver, y es a propósito. Esta es la puerta de
          entrada: si abrís la app sin sesión, lo primero que ves es este
          formulario, y atrás no hay nada a donde volver. Las otras tres
          pantallas de acceso (registro, olvido de contraseña) sí la tienen,
          porque de ahí se vuelve acá. */}
      <div
        className="relative z-20 flex items-center justify-center px-6 flex-shrink-0"
        style={{
          paddingTop: tecladoAbierto ? "10px" : "64px",
          paddingBottom: 0,
          transition: "padding-top 180ms ease",
        }}
      >
        <img
          src={logoUrl}
          alt="MiPRO"
          style={{
            height: tecladoAbierto ? "0px" : "44px",
            width: "auto",
            opacity: tecladoAbierto ? 0 : 1,
            transition: "height 180ms ease, opacity 120ms ease",
          }}
        />
      </div>

      {/* El formulario va directo sobre el degradado: no hay hoja blanca ni
          tarjeta. La pantalla es una sola, de punta a punta, como la de
          acceso del banco que trajo Julieta de referencia.
          El contenido termina donde termina y lo que queda abajo es fondo
          vacío: ahí entra el teclado y no tapa nada. Nada de mt-auto acá. */}
      <div
        className="relative z-10 flex flex-col gap-5 flex-shrink-0 px-6"
        style={{
          marginTop: compacto ? "8px" : tecladoAbierto ? "20px" : "40px",
          transition: "margin-top 180ms ease",
        }}
      >
        {/* El saludo se va en modo compacto. No se oculta con display:none
            para que el lector de pantalla lo siga anunciando: queda con
            alto 0 y sin opacidad. */}
        <h1
          style={{
            fontFamily: "'Bebas Neue', Arial, sans-serif",
            fontSize: "34px",
            fontWeight: "var(--font-weight-normal)" as any,
            letterSpacing: "1px",
            color: "var(--primary-white)",
            lineHeight: "1.05",
            margin: 0,
            height: compacto ? 0 : undefined,
            opacity: compacto ? 0 : 1,
            overflow: "hidden",
            transition: "height 180ms ease, opacity 120ms ease",
          }}
        >
          Bienvenido de vuelta
        </h1>

        {/* Correo y contraseña */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-[6px]">
            <label style={labelStyle} htmlFor="login-correo">Correo electrónico</label>
            <input
              id="login-correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: undefined as any })); }}
              placeholder="tu@correo.com"
              style={inputStyle(!!errors.email || Boolean(mensaje?.enLosCampos))}
              onFocus={(e) => handleFocus(e, "email")}
              onBlur={(e) => handleBlur(e, "email")}
            />
            {errors.email && <span style={errorStyle}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-[6px]">
            <label style={labelStyle} htmlFor="login-contrasena">Contraseña</label>
            <div className="relative">
              <input
                id="login-contrasena"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined as any })); }}
                placeholder="Ingresa tu contraseña"
                style={{
                  ...inputStyle(!!errors.password || Boolean(mensaje?.enLosCampos)),
                  paddingRight: "46px",
                }}
                onFocus={(e) => handleFocus(e, "password")}
                onBlur={(e) => handleBlur(e, "password")}
              />
              <button aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 h-full w-[46px] flex items-center justify-center"
                style={{ background: "none", border: "none", cursor: "pointer" }}
              >
                {showPassword ? <EyeOff size={18} strokeWidth={2} color="var(--gray-60)" /> : <Eye size={18} strokeWidth={2} color="var(--gray-60)" />}
              </button>
            </div>
            {errors.password && <span style={errorStyle}>{errors.password}</span>}
          </div>

          {/* "¿Olvidaste tu contraseña?" alineado a la derecha, abajo del
              campo. En la fila de la etiqueta quedaba apretado contra el
              blanco de arriba; acá respira y sigue sin sumar alto propio. */}
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            className="self-end"
            style={{
              fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
              fontSize: "13px",
              fontWeight: "var(--font-weight-medium)" as any,
              color: "var(--primary-yellow)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              marginTop: "-4px",
            }}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {/* Qué pasó en el último intento.
            Va arriba del botón y no al lado de un campo: con conexión o
            servicio no hay ningún campo que revisar, y poner el error
            siempre en el correo (como hacía el flujo de garantía) manda a
            corregir un dato que estaba bien. Con credenciales, además, los
            dos campos quedan con borde rojo.
            El recuadro es blanco, igual que los campos: sobre el degradado
            un fondo gris claro no se lee, y no hace falta inventar un rojo
            oscuro que no está en los tokens. */}
        {mensaje && (
          <div
            role="alert"
            className="flex items-start gap-2"
            style={{
              padding: "12px 14px",
              borderRadius: "10px",
              backgroundColor: "var(--primary-white)",
              borderLeft: mensaje.enLosCampos
                ? "3px solid var(--error-red)"
                : "3px solid var(--primary-yellow)",
            }}
          >
            <AlertCircle
              size={16}
              strokeWidth={2.5}
              color={mensaje.enLosCampos ? "var(--error-red)" : "var(--gray-60)"}
              style={{ flexShrink: 0, marginTop: "2px" }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p
                style={{
                  fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
                  fontSize: "14px",
                  lineHeight: "20px",
                  fontWeight: "var(--font-weight-medium)" as any,
                  color: mensaje.enLosCampos ? "var(--error-red)" : "var(--primary-black)",
                  margin: 0,
                }}
              >
                {mensaje.texto}
              </p>
              {/* Hay fallos cuyo texto ya dice qué hacer: ahí no va una
                  segunda línea vacía debajo. */}
              {mensaje.salida && (
                <p
                  style={{
                    fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
                    fontSize: "13px",
                    lineHeight: "19px",
                    color: "var(--gray-80)",
                    margin: "2px 0 0",
                  }}
                >
                  {mensaje.salida}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          style={{
            height: "50px",
            borderRadius: "var(--radius)",
            backgroundColor: "var(--primary-yellow)",
            border: "none",
            cursor: isLoading ? "default" : "pointer",
          }}
        >
          <span style={{ fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif", fontSize: "15px", fontWeight: "var(--font-weight-medium)" as any, color: "var(--primary-black)" }}>
            {isLoading ? "Ingresando..." : "Iniciar sesión"}
          </span>
        </button>

        {/* El registro, pegado al botón. Antes iba con mt-auto contra el
            borde de abajo del marco, que es donde aparece el teclado: ese
            era el elemento que quedaba tapado. */}
        <div className="flex items-center justify-center">
          <span style={{ fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif", fontSize: "14px", color: "var(--gray-20)" }}>
            ¿No tienes cuenta?{" "}
          </span>
          <button
            onClick={() => navigate("/signup")}
            style={{
              fontFamily: "'Helvetica Neue LT Std', Arial, sans-serif",
              fontSize: "14px",
              fontWeight: "var(--font-weight-medium)" as any,
              color: "var(--primary-white)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              marginLeft: "4px",
              textDecoration: "underline",
              textUnderlineOffset: "2px",
            }}
          >
            Regístrate aquí
          </button>
        </div>
      </div>
    </div>
  );
}
