import type { Aviso, Evaluacion, MetricasEvaluacion } from "./tipos";

// Umbrales iniciales: son una propuesta, pendientes de validar con datos reales.
export const UMBRALES = {
  /** Índice de fatiga por encima del cual se prioriza la recuperación. */
  fatigaAltaPct: 25,
  /** Pulsaciones recuperadas en el descanso por debajo de las cuales se prioriza la recuperación. */
  recuperacionBajaLpm: 30,
};

export function calcularMetricas(e: Evaluacion): MetricasEvaluacion {
  const acciones = e.prueba.map((s) => s.acciones);
  const primera = acciones[0] ?? 0;
  const ultima = acciones[acciones.length - 1] ?? 0;
  const conPulso = e.prueba.filter(
    (s) => s.fcFinal != null && s.fcTrasDescanso != null,
  );
  return {
    masaMagraKg: redondear(e.pesoKg * (1 - e.grasaPct / 100), 1),
    accionesTotales: acciones.reduce((a, b) => a + b, 0),
    indiceFatigaPct: primera > 0 ? redondear(((primera - ultima) / primera) * 100, 1) : 0,
    recuperacionMediaLpm: conPulso.length
      ? redondear(
          conPulso.reduce((a, s) => a + (s.fcFinal! - s.fcTrasDescanso!), 0) / conPulso.length,
          0,
        )
      : null,
    sentadillaRelativa: e.pesoKg > 0 ? redondear(e.rm.sentadilla / e.pesoKg, 2) : 0,
  };
}

/** Qué falencias muestra la evaluación, para orientar el plan. */
export function avisosEvaluacion(m: MetricasEvaluacion): Aviso[] {
  const avisos: Aviso[] = [];
  if (m.indiceFatigaPct > UMBRALES.fatigaAltaPct) {
    avisos.push({
      nivel: "aviso",
      tema: "Resistencia",
      mensaje: `Pierdes un ${m.indiceFatigaPct}% de acciones de la primera a la última serie. El plan prioriza los intervalos específicos y los rounds de sobrecarga.`,
    });
  }
  if (m.recuperacionMediaLpm != null && m.recuperacionMediaLpm < UMBRALES.recuperacionBajaLpm) {
    avisos.push({
      nivel: "aviso",
      tema: "Recuperación",
      mensaje: `Recuperas ${m.recuperacionMediaLpm} lpm en el descanso. Conviene sumar base aeróbica (rodajes suaves) además de los intervalos.`,
    });
  }
  return avisos;
}

export function redondear(n: number, decimales: number): number {
  const f = 10 ** decimales;
  return Math.round(n * f) / f;
}

/** Carga en kg a partir de un % del RM, redondeada a 2,5 kg (discos estándar). */
export function cargaKg(rm: number, pct: number): number {
  return Math.round((rm * pct) / 2.5) * 2.5;
}
