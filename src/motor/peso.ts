import { diasEntre, fechaLegible, sumarDias } from "./fechas";
import { redondear } from "./evaluacion";
import type { Atleta, Aviso, Competencia, Evaluacion, PerfilDisciplina } from "./tipos";

// Reglas de seguridad para dar el peso.
export const REGLAS_PESO = {
  /** Pérdida semanal cómoda y máxima, como fracción del peso corporal. */
  semanalComoda: 0.005,
  semanalMaxima: 0.01,
  /** % de grasa mínimo que el plan acepta como objetivo (conservador). */
  grasaMinimaPct: { M: 8, F: 14 },
};

export interface ResultadoPeso {
  aviso: Aviso;
  kgAPerder: number;
  fechaPesaje: string;
  kgPorSemana: number | null;
  pesoMinimoSaludable: number;
}

export function evaluarPeso(
  atleta: Atleta,
  e: Evaluacion,
  c: Competencia,
  hoy: string,
): ResultadoPeso {
  const fechaPesaje = c.pesaje === "dia_anterior" ? sumarDias(c.fecha, -1) : c.fecha;
  const semanas = Math.max(diasEntre(hoy, fechaPesaje), 0) / 7;
  const masaMagra = e.pesoKg * (1 - e.grasaPct / 100);
  const pesoMinimoSaludable = redondear(
    masaMagra / (1 - REGLAS_PESO.grasaMinimaPct[atleta.sexo] / 100),
    1,
  );
  const base = { fechaPesaje, pesoMinimoSaludable };

  if (c.categoriaKg == null) {
    return { ...base, kgAPerder: 0, kgPorSemana: null, aviso: { nivel: "ok", tema: "Peso", mensaje: "Categoría abierta: no hay que dar peso." } };
  }

  const kgAPerder = redondear(e.pesoKg - c.categoriaKg, 1);
  if (kgAPerder <= 0) {
    return {
      ...base, kgAPerder: 0, kgPorSemana: null,
      aviso: { nivel: "ok", tema: "Peso", mensaje: `Ya estás dentro de -${c.categoriaKg} kg (margen de ${-kgAPerder} kg). Solo mantén el peso.` },
    };
  }

  const kgPorSemana = semanas > 0 ? redondear(kgAPerder / semanas, 2) : Infinity;
  const comodo = e.pesoKg * REGLAS_PESO.semanalComoda * semanas;
  const maximo = e.pesoKg * REGLAS_PESO.semanalMaxima * semanas;
  const notaPesaje =
    c.pesaje === "mismo_dia"
      ? " El pesaje es el mismo día: no hay tiempo para rehidratarte, así que llega en peso sin deshidratarte."
      : "";

  let aviso: Aviso;
  if (c.categoriaKg < pesoMinimoSaludable) {
    aviso = {
      nivel: "alerta", tema: "Peso",
      mensaje: `-${c.categoriaKg} kg está por debajo de tu peso mínimo saludable estimado (${pesoMinimoSaludable} kg con tu masa magra). Considera la siguiente categoría.`,
    };
  } else if (kgAPerder > maximo) {
    aviso = {
      nivel: "alerta", tema: "Peso",
      mensaje: `Debes bajar ${kgAPerder} kg antes del pesaje (${fechaLegible(fechaPesaje)}): ${kgPorSemana} kg/semana, por encima del máximo seguro (~${redondear(e.pesoKg * REGLAS_PESO.semanalMaxima, 1)} kg/semana). No llegas sano: considera la siguiente categoría o una competencia más adelante.${notaPesaje}`,
    };
  } else if (kgAPerder > comodo) {
    aviso = {
      nivel: "aviso", tema: "Peso",
      mensaje: `Debes bajar ${kgAPerder} kg antes del pesaje (${fechaLegible(fechaPesaje)}): ${kgPorSemana} kg/semana. Es alcanzable pero exigente; vigila el rendimiento y el sueño.${notaPesaje}`,
    };
  } else {
    aviso = {
      nivel: "ok", tema: "Peso",
      mensaje: `Debes bajar ${kgAPerder} kg antes del pesaje (${fechaLegible(fechaPesaje)}): ${kgPorSemana} kg/semana, un ritmo cómodo.${notaPesaje}`,
    };
  }
  return { ...base, kgAPerder, kgPorSemana, aviso };
}

/**
 * Estatura frente a la categoría, con el IMC que tendrías pesando el límite de la categoría.
 * Umbrales propuestos, pendientes de validar con datos de competidores.
 */
export const REGLAS_ESTATURA = {
  /** Por debajo de este IMC la categoría es demasiado ligera para tu estatura (bajo peso según la OMS). */
  imcMinimo: 18.5,
  /** Por debajo: alto y largo para la categoría. Por encima del otro: compacto. */
  imcAlto: 20.5,
  imcCompacto: 23.5,
};

export function imc(pesoKg: number, estaturaCm: number): number {
  return redondear(pesoKg / (estaturaCm / 100) ** 2, 1);
}

export function avisoEstatura(atleta: Atleta, c: Competencia, disc: PerfilDisciplina): Aviso[] {
  if (!atleta.estaturaCm || c.categoriaKg == null) return [];
  const r = REGLAS_ESTATURA;
  const valor = imc(c.categoriaKg, atleta.estaturaCm);
  const base = `Con ${atleta.estaturaCm} cm, pesar ${c.categoriaKg} kg es un IMC de ${valor}.`;
  if (valor < r.imcMinimo) {
    return [{ nivel: "alerta", tema: "Estatura y categoría", mensaje: `${base} Está por debajo de ${r.imcMinimo}, el mínimo saludable: esta categoría es demasiado ligera para tu estatura. Considera la siguiente.` }];
  }
  if (valor < r.imcAlto) return [{ nivel: "ok", tema: "Estatura y categoría", mensaje: `${base} Eres alto para la categoría. ${disc.tacticaEstatura.alto}` }];
  if (valor > r.imcCompacto) return [{ nivel: "ok", tema: "Estatura y categoría", mensaje: `${base} Eres compacto para la categoría. ${disc.tacticaEstatura.compacto}` }];
  return [{ nivel: "ok", tema: "Estatura y categoría", mensaje: `${base} Tu estatura es la habitual para la categoría.` }];
}
