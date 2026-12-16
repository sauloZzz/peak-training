import { DEPARTAMENTOS, MUNICIPIOS } from "./datos-colombia";

export interface Municipio {
  codigo: string;
  nombre: string;
  departamento: string;
  codigoDepartamento: string;
  lat: number;
  lon: number;
  altitudM: number;
}

const POR_CODIGO = new Map<string, Municipio>(
  MUNICIPIOS.map(([codigo, nombre, lat, lon, altitudM]) => {
    const codigoDepartamento = codigo.slice(0, 2);
    return [codigo, { codigo, nombre, lat, lon, altitudM, codigoDepartamento, departamento: DEPARTAMENTOS[codigoDepartamento] }];
  }),
);

const orden = (a: string, b: string) => a.localeCompare(b, "es");

/** Departamentos ordenados alfabéticamente. */
export const LISTA_DEPARTAMENTOS = Object.entries(DEPARTAMENTOS)
  .map(([codigo, nombre]) => ({ codigo, nombre }))
  .sort((a, b) => orden(a.nombre, b.nombre));

export function municipiosDe(codigoDepartamento: string): Municipio[] {
  return [...POR_CODIGO.values()].filter((m) => m.codigoDepartamento === codigoDepartamento).sort((a, b) => orden(a.nombre, b.nombre));
}

export function municipio(codigo: string): Municipio | undefined {
  return POR_CODIGO.get(codigo);
}

/** Capital (código terminado en 001) o, si no hay, el primer municipio del departamento. */
export function municipioPrincipal(codigoDepartamento: string): Municipio {
  return POR_CODIGO.get(`${codigoDepartamento}001`) ?? municipiosDe(codigoDepartamento)[0];
}

const sinTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Busca por nombre (para migrar datos guardados que solo tenían la ciudad). */
export function municipioPorNombre(nombre: string): Municipio | undefined {
  const n = sinTildes(nombre.trim());
  if (!n) return undefined;
  const todos = [...POR_CODIGO.values()];
  return todos.find((m) => sinTildes(m.nombre) === n) ?? todos.find((m) => sinTildes(m.nombre).startsWith(n));
}

/** Municipio cuya cabecera está más cerca de unas coordenadas (para "usar mi ubicación"). */
export function municipioMasCercano(lat: number, lon: number): Municipio {
  let mejor: Municipio | undefined;
  let menor = Infinity;
  const k = Math.cos((lat * Math.PI) / 180);
  for (const m of POR_CODIGO.values()) {
    const d = (m.lat - lat) ** 2 + ((m.lon - lon) * k) ** 2;
    if (d < menor) { menor = d; mejor = m; }
  }
  return mejor!;
}
