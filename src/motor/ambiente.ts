import type { Atleta, Aviso, Competencia } from "./tipos";

// Diferencias de altitud entre dónde vives y dónde compites.
export const REGLAS_ALTITUD = {
  diferenciaModeradaM: 800,
  diferenciaAltaM: 1500,
};

export function avisosAltitud(a: Atleta, c: Competencia): Aviso[] {
  const dif = c.altitudM - a.altitudM;
  if (dif >= REGLAS_ALTITUD.diferenciaAltaM) {
    return [{
      nivel: "alerta", tema: "Altitud",
      mensaje: `${c.ciudad} está ${dif} m más alto que ${a.ciudad}. Llega menos de 24 h antes de competir o con 2 semanas o más de adaptación; llegar 3–7 días antes suele ser lo peor. El plan pone más peso en la capacidad de recuperación.`,
    }];
  }
  if (dif >= REGLAS_ALTITUD.diferenciaModeradaM) {
    return [{
      nivel: "aviso", tema: "Altitud",
      mensaje: `${c.ciudad} está ${dif} m más alto que ${a.ciudad}: notarás algo más de fatiga entre rounds. Hidrátate bien y llega con tiempo para descansar del viaje.`,
    }];
  }
  if (dif <= -REGLAS_ALTITUD.diferenciaAltaM) {
    return [{
      nivel: "ok", tema: "Altitud",
      mensaje: `Compites ${-dif} m más abajo de donde vives: tu adaptación a la altura juega a tu favor.`,
    }];
  }
  return [];
}

/** La diferencia es suficiente para reforzar el trabajo de recuperación. */
export function requiereRefuerzoAerobico(a: Atleta, c: Competencia): boolean {
  return c.altitudM - a.altitudM >= REGLAS_ALTITUD.diferenciaModeradaM;
}
