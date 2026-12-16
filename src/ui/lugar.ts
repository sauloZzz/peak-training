import type { Municipio } from "../ubicacion";

/** Campos de lugar que guardan el atleta y la competencia a partir de un municipio. */
export const lugar = (m: Municipio) => ({ municipio: m.codigo, ciudad: m.nombre.replace(", D.C.", ""), altitudM: m.altitudM });
