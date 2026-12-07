import { useLayoutEffect, useRef } from "react";

// Devuelve el listado donde estaba, no arriba de todo.
//
// Volver de la ficha de un servicio al listado y aparecer en la primera
// fila obliga a buscar de nuevo lo que ya se había encontrado. Se guarda
// la posición por NIVEL (categoría y subcategoría), así que cada nivel
// recuerda la suya y entrar a uno nuevo arranca arriba, que es lo
// esperable.
//
// El scroll no es el de la ventana: Layout.tsx tiene su propio contenedor
// con overflow-y-auto y es el único que scrollea, así que hay que buscar
// ese ancestro. Es el mismo truco que usa SelectorBuscable para acotar su
// menú.
//
// Guardar y restaurar van los dos en useLayoutEffect a propósito. React
// corre la limpieza del efecto anterior ANTES del efecto nuevo, así que al
// cambiar de nivel se guarda la posición del nivel que se deja y recién
// después se restaura la del que se abre. Con useEffect para guardar, el
// orden se invierte y se guarda una posición ya pisada por la restauración.

const PREFIJO = "mipro-scroll-";

function leer(clave: string): number {
  try {
    return Number(sessionStorage.getItem(PREFIJO + clave)) || 0;
  } catch {
    return 0;
  }
}

function escribir(clave: string, y: number) {
  try {
    sessionStorage.setItem(PREFIJO + clave, String(y));
  } catch {
    // Sin sessionStorage el listado arranca arriba: se pierde la comodidad,
    // no la pantalla.
  }
}

export function useMemoriaDeScroll(clave: string) {
  const ancla = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let caja: HTMLElement | null = ancla.current;
    while (caja && !caja.classList.contains("overflow-y-auto")) {
      caja = caja.parentElement;
    }
    if (!caja) return;

    // Siempre se asigna, incluso 0: un nivel sin posición guardada tiene que
    // arrancar arriba, no quedarse donde estaba el nivel anterior.
    caja.scrollTop = leer(clave);

    let ultimo = caja.scrollTop;
    const alScrollear = () => {
      ultimo = (caja as HTMLElement).scrollTop;
    };
    caja.addEventListener("scroll", alScrollear, { passive: true });
    return () => {
      caja?.removeEventListener("scroll", alScrollear);
      escribir(clave, ultimo);
    };
  }, [clave]);

  return ancla;
}
