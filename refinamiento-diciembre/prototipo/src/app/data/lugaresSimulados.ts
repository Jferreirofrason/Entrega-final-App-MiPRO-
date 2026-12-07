// Resultados de búsqueda SIMULADOS del prototipo, compartidos por toda
// pantalla de alta de dirección (agendamiento de servicio y garantía): al
// elegir uno, el prototipo trae los datos de zona de ese punto y los deja
// editables. La búsqueda productiva depende de la integración de mapas
// (fuera de alcance).
//
// ⚠️ ESTO NO ES GEOLOCALIZACIÓN. No hay mapa, ni geocodificador, ni API: es
// una lista fija. Lo que sí quedó resuelto acá es la regla de qué pasa
// cuando el punto elegido NO trae todos los datos:
//
// - La app completa SOLO los campos que el punto trae.
// - Los que no trae quedan VACÍOS y editables, y el formulario pide
//   completarlos. Nunca se inventa un distrito ni un corregimiento a partir
//   de la provincia, y nunca se deja el dato de la ubicación anterior.
//
// Para poder mostrar las situaciones en la demo, los últimos lugares son
// escenarios armados a propósito: "Punta Pacífica" llega con todos los
// datos de zona, "Nuevo Chorrillo" llega con la provincia y el distrito
// nada más, y "Punto en el mapa" es un pin suelto. En producción, qué datos
// devuelve cada punto lo decide el proveedor de mapas, no esta lista.
//
// DOS ORÍGENES, DOS RESPUESTAS DISTINTAS. En la reunión del 2 de diciembre
// el equipo explicó que la información puede variar entre buscar un lugar y
// soltar un pin: el lugar viene con nombre y dirección, el pin viene con
// coordenadas y lo que el proveedor sepa deducir de ahí. El modelo lo
// distingue con `origen` para que la diferencia esté a la vista y se pueda
// probar; cuál de los dos trae qué campos en la vida real HAY QUE
// INVESTIGARLO con el proveedor, en especial distrito y corregimiento.
// Esta lista no lo contesta y no pretende contestarlo.
import { DireccionNueva } from "../logic/solicitudServicio";

export interface LugarSimulado {
  id: string;
  titulo: string;
  detalle: string;
  /**
   * De dónde salió el punto. "busqueda" es un lugar buscado por nombre;
   * "pin" es un punto soltado en el mapa. Hoy solo cambia qué datos trae.
   */
  origen: "busqueda" | "pin";
  datos: Partial<DireccionNueva>;
}

export const LUGARES_SIMULADOS: LugarSimulado[] = [
  {
    id: "costa-este",
    titulo: "Costa del Este",
    detalle: "Ciudad de Panamá, Panamá",
    origen: "busqueda",
    datos: { provincia: "Panamá", distrito: "Panamá", corregimiento: "Juan Díaz", barrio: "Costa del Este" },
  },
  {
    id: "el-cangrejo",
    titulo: "El Cangrejo",
    detalle: "Ciudad de Panamá, Panamá",
    origen: "busqueda",
    datos: { provincia: "Panamá", distrito: "Panamá", corregimiento: "Bella Vista", barrio: "El Cangrejo" },
  },
  {
    id: "brisas",
    titulo: "Brisas del Golf",
    detalle: "San Miguelito, Panamá",
    origen: "busqueda",
    datos: { provincia: "Panamá", distrito: "San Miguelito", corregimiento: "Rufina Alfaro", barrio: "Brisas del Golf" },
  },
  {
    id: "coronado",
    titulo: "Coronado",
    detalle: "Chame, Panamá Oeste",
    origen: "busqueda",
    datos: { provincia: "Panamá Oeste", distrito: "Chame", corregimiento: "Las Lajas", barrio: "Coronado" },
  },
  {
    // ESCENARIO DE DEMOSTRACIÓN: datos de zona completos.
    id: "punta-pacifica",
    titulo: "Punta Pacífica",
    detalle: "Ciudad de Panamá, Panamá",
    origen: "busqueda",
    datos: { provincia: "Panamá", distrito: "Panamá", corregimiento: "San Francisco", barrio: "Punta Pacífica" },
  },
  {
    // ESCENARIO DE DEMOSTRACIÓN: datos de zona incompletos. El punto ubica
    // la provincia y el distrito; el corregimiento y el barrio no se
    // deducen, así que llegan vacíos y los completa la persona.
    id: "nuevo-chorrillo",
    titulo: "Nuevo Chorrillo",
    detalle: "Arraiján, Panamá Oeste",
    origen: "busqueda",
    datos: { provincia: "Panamá Oeste", distrito: "Arraiján" },
  },
  {
    // ESCENARIO DE DEMOSTRACIÓN: un pin suelto, no un lugar buscado. Trae
    // la zona pero NO la calle ni el barrio, que es la diferencia que el
    // equipo describió: del punto salen coordenadas, no una dirección
    // escrita. Se busca escribiendo "punto".
    id: "pin-suelto",
    titulo: "Punto en el mapa",
    detalle: "8.9824, -79.5199",
    origen: "pin",
    datos: { provincia: "Panamá", distrito: "Panamá", corregimiento: "Juan Díaz" },
  },
];
