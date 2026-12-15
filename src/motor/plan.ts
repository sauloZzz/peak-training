import { avisosAltitud, requiereRefuerzoAerobico } from "./ambiente";
import { avisosEvaluacion, calcularMetricas, cargaKg, UMBRALES } from "./evaluacion";
import { diasEntre, indiceDiaSemana, lunesDe, nombreDia, sumarDias } from "./fechas";
import { evaluarPeso } from "./peso";
import type {
  Atleta, Aviso, Bloque, Competencia, Dia, Evaluacion, Fase, FormatoEvento,
  PerfilDisciplina, Plan, Semana, Sesion,
} from "./tipos";

export const REGLAS_PLAN = {
  semanasMesociclo: 4,
  /** Nada de sparring duro a menos de estos días de competir. */
  diasSinSparringDuro: 5,
  /** Días antes de la competencia que siempre son taper. */
  diasTaper: 6,
  /** Espera entre combates en la simulación de torneo. */
  esperaSimulacionMin: 15,
};

const FASES_POR_SEMANAS: Record<number, Fase[]> = {
  4: ["acumulacion", "intensificacion", "realizacion", "taper"],
  3: ["intensificacion", "realizacion", "taper"],
  2: ["realizacion", "taper"],
  1: ["taper"],
};

const INFO_FASE: Record<Fase, { objetivo: string; carga: string }> = {
  acumulacion: { objetivo: "Base: fuerza máxima, base aeróbica y volumen técnico", carga: "Volumen alto · intensidad media" },
  intensificacion: { objetivo: "Potencia e intervalos específicos de combate", carga: "Volumen alto · intensidad alta" },
  realizacion: { objetivo: "Simular y superar las exigencias del combate y del torneo", carga: "Volumen medio · intensidad máxima" },
  taper: { objetivo: "Llegar fresco a la competencia", carga: "Volumen bajo · intensidad alta y breve" },
};

interface Contexto {
  atleta: Atleta;
  ev: Evaluacion;
  comp: Competencia;
  disc: PerfilDisciplina;
  formato: FormatoEvento;
  refuerzoAerobico: boolean;
}

export function generarPlan(
  atleta: Atleta,
  ev: Evaluacion,
  comp: Competencia,
  disc: PerfilDisciplina,
  hoy: string,
): Plan {
  const formato = disc.formatos.find((f) => f.id === comp.formatoId) ?? disc.formatos[0];
  if (diasEntre(hoy, comp.fecha) < 0) throw new Error("La competencia ya pasó.");

  const metricas = calcularMetricas(ev);
  const avisos: Aviso[] = [];
  const peso = evaluarPeso(atleta, ev, comp, hoy);
  avisos.push(peso.aviso, ...avisosAltitud(atleta, comp), ...avisosEvaluacion(metricas));

  const lunesComp = lunesDe(comp.fecha);
  const semanasDisponibles = diasEntre(lunesDe(hoy), lunesComp) / 7 + 1;
  const n = Math.min(REGLAS_PLAN.semanasMesociclo, semanasDisponibles);
  const fases = FASES_POR_SEMANAS[n];

  if (semanasDisponibles > REGLAS_PLAN.semanasMesociclo) {
    avisos.push({
      nivel: "ok", tema: "Calendario",
      mensaje: `Faltan ${semanasDisponibles} semanas. Este mesociclo cubre las últimas 4; antes, haz preparación general (otro bloque de acumulación) y repite la evaluación al empezar este.`,
    });
  } else if (n < REGLAS_PLAN.semanasMesociclo) {
    avisos.push({
      nivel: "aviso", tema: "Calendario",
      mensaje: `Solo hay ${n} semana(s) hasta la competencia: el mesociclo se comprime y empieza en la fase de ${fases[0]}.`,
    });
  }
  if (comp.prioridad !== "A") {
    avisos.push({
      nivel: "ok", tema: "Prioridad",
      mensaje: `Competencia ${comp.prioridad}: se hace un ajuste corto de 3 días en lugar del taper completo, para no cortar la carga de fondo.`,
    });
  }
  if (formato.combatesPorDia.max > 1) {
    avisos.push({
      nivel: "ok", tema: "Torneo",
      mensaje: `En este formato peleas de ${formato.combatesPorDia.min} a ${formato.combatesPorDia.max} veces en un día. La meta no es solo aguantar ${formato.combate.rounds} rounds, sino recuperarte entre combates.`,
    });
  }
  if (disc.estado === "borrador") {
    avisos.push({
      nivel: "aviso", tema: "Disciplina",
      mensaje: `El contenido de ${disc.nombre} aún no está validado por alguien con experiencia en la disciplina.`,
    });
  }
  avisos.push({
    nivel: "ok", tema: "Re-evaluación",
    mensaje: "Tras la competencia y 2–3 días de recuperación, repite la evaluación para armar el siguiente mesociclo.",
  });

  const refuerzoAerobico =
    requiereRefuerzoAerobico(atleta, comp) ||
    (metricas.recuperacionMediaLpm != null && metricas.recuperacionMediaLpm < UMBRALES.recuperacionBajaLpm);

  const ctx: Contexto = { atleta, ev, comp, disc, formato, refuerzoAerobico };
  const inicio = sumarDias(lunesComp, -7 * (n - 1));
  const semanas: Semana[] = fases.map((fase, i) => {
    const lunes = sumarDias(inicio, 7 * i);
    const dias: Dia[] = [];
    for (let d = 0; d < 7; d++) {
      const fecha = sumarDias(lunes, d);
      dias.push(construirDia(ctx, fase, fecha));
    }
    return { numero: i + 1, fase, ...INFO_FASE[fase], dias };
  });

  return { competencia: comp, inicio, semanas, avisos, metricas };
}

// ---------------------------------------------------------------------------

function construirDia(ctx: Contexto, fase: Fase, fecha: string): Dia {
  const base = { fecha, nombreDia: nombreDia(fecha) };
  // El taper se cuenta en días hasta la competencia, no por semana de calendario:
  // si la competencia cae a mitad de semana, los últimos días de la semana anterior ya son taper.
  if (fase === "taper" || diasEntre(fecha, ctx.comp.fecha) <= REGLAS_PLAN.diasTaper) {
    return { ...base, ...diaTaper(ctx, fecha) };
  }
  return { ...base, sesiones: sesionesNormales(ctx, fase, indiceDiaSemana(fecha)) };
}

function sesionesNormales(ctx: Contexto, fase: Fase, dia: number): Sesion[] {
  if (dia === 6) return [{ momento: "Día completo", titulo: "Descanso", bloques: [{ nombre: "Descanso total", detalle: "Sueño, alimentación e hidratación." }] }];
  if (dia === 5) return [sabadoSparring(ctx, fase)];
  return [gimnasio(ctx, fase, dia), tarde(ctx, fase, dia)];
}

function gimnasio(ctx: Contexto, fase: Fase, dia: number): Sesion {
  const rm = ctx.ev.rm;
  const s = (pct: number) => `${cargaKg(rm.sentadilla, pct)} kg`;
  const pm = (pct: number) => `${cargaKg(rm.pesoMuerto, pct)} kg`;
  const pb = (pct: number) => `${cargaKg(rm.pressBanca, pct)} kg`;
  const enfasis = ctx.disc.enfasisFisico;
  const aerobico = ctx.refuerzoAerobico ? "45'" : "30–35'";

  const plantillas: Record<Exclude<Fase, "taper">, Omit<Sesion, "momento">[]> = {
    acumulacion: [
      ses("Fuerza máxima", ["Sentadilla", `4×6 con ${s(0.75)} (75%)`], ["Press de banca", `4×6 con ${pb(0.75)} (75%)`], ["Remo con barra", "4×8"], [enfasis[2] ?? "Core", "3 series"]),
      ses("Base aeróbica", ["Rodaje o bicicleta", `${aerobico} en zona 2 (puedes hablar)`], [enfasis[0] ?? "Movilidad", "15'"]),
      ses("Fuerza máxima", ["Peso muerto", `4×5 con ${pm(0.75)} (75%)`], ["Técnica de cargada", "5×3 con carga ligera"], ["Zancadas", "3×8 por pierna"]),
      ses("Intervalos largos", ["Carrera", "4×4' al 85–90% de FC máx, 3' de recuperación"], [enfasis[0] ?? "Movilidad", "10'"]),
      ses("Fuerza-resistencia (crossfit)", ["Circuito", "4 vueltas: 10 thrusters, 10 burpees, 15 swings con pesa rusa, 200 m de carrera"]),
    ],
    intensificacion: [
      ses("Potencia", ["Cargada colgante", "5×3, rápida"], ["Sentadilla", `4×4 con ${s(0.82)} (80–85%)`], ["Saltos al cajón", "4×5"]),
      ses("Base aeróbica y movilidad", ["Rodaje suave", `${aerobico} en zona 2`], [enfasis[0] ?? "Movilidad", "15'"]),
      ses("Fuerza", ["Peso muerto", `4×4 con ${pm(0.82)} (82%)`], ["Press de banca", `4×4 con ${pb(0.8)} (80%)`], [enfasis[1] ?? "Pliometría", "4×6 por pierna"]),
      ses("Velocidad", ["Patadas al máximo", "6×10\" con 50\" de pausa"], ["Sprints", "6×20 m"]),
      ses("Metcon corto (crossfit)", ["AMRAP 12'", "5 cargadas de potencia, 10 saltos al cajón, 15 sentadillas con salto"]),
    ],
    realizacion: [
      ses("Fuerza de mantenimiento", ["Sentadilla", `3×3 con ${s(0.85)} (85%)`], ["Cargada de potencia", "4×2"]),
      ses("Movilidad", [enfasis[0] ?? "Movilidad", "20'"], ["Rodaje regenerativo", "20'"]),
      ses("Potencia por contraste", ["Sentadilla + salto", `3×(3 con ${s(0.8)} + 5 saltos máximos)`]),
      ses("Velocidad corta", ["Patadas al máximo", "5×8\" con 60\" de pausa"]),
      ses("Regenerativo", ["Movilidad y estiramientos", "30'"]),
    ],
  };
  return { momento: "AM", ...plantillas[fase as Exclude<Fase, "taper">][dia] };
}

function tarde(ctx: Contexto, fase: Fase, dia: number): Sesion {
  const t = ctx.disc.tecnica[fase];
  const c = ctx.formato.combate;
  const drill = (i: number): [string, string] => {
    const d = t[i % t.length];
    return [d.nombre, d.descripcion];
  };
  const hiit = (rounds: number, descanso: number): [string, string] => [
    "Intervalos específicos de combate",
    `${rounds} rounds × ${fmt(c.duracionRoundSeg)} con ${fmt(descanso)} de descanso, ráfagas al máximo cada 5–10\". Mide el pulso al final de cada round y tras el descanso.`,
  ];

  if (fase === "intensificacion" && dia === 1) {
    return { momento: "PM", ...ses("Intervalos específicos", hiit(c.rounds, c.descansoSeg), ["Series", "3 series con 4' entre series"]) };
  }
  if (fase === "realizacion" && dia === 1) {
    return { momento: "PM", ...ses("Rounds de sobrecarga", hiit(c.rounds + 2, Math.round((c.descansoSeg * 0.75) / 15) * 15), drill(0)) };
  }
  if (fase === "realizacion" && dia === 3) {
    return { momento: "PM", ...simulacionEvento(ctx) };
  }
  if (fase !== "acumulacion" && dia === 4) {
    return { momento: "PM", ...ses("Táctica", drill(2), ["Sombra con plan de pelea", `${c.rounds} rounds × ${fmt(c.duracionRoundSeg)}`]) };
  }
  return { momento: "PM", ...ses(`${ctx.disc.nombre.split(" (")[0]}: técnica y táctica`, drill(dia), drill(dia + 1)) };
}

function simulacionEvento(ctx: Contexto): Omit<Sesion, "momento"> {
  const { formato } = ctx;
  const c = formato.combate;
  if (formato.combatesPorDia.max > 1) {
    const n = Math.min(formato.combatesPorDia.max - 1, 5);
    return ses(
      "Simulación de torneo",
      ["Combates", `${n} combates de ${c.rounds}×${fmt(c.duracionRoundSeg)} (${fmt(c.descansoSeg)} de descanso), con ${REGLAS_PLAN.esperaSimulacionMin}' de espera entre combates`],
      ["Entre combates", "Practica lo que harás el día de la competencia: hidratación, algo de carbohidrato, movilidad y recalentar 5' antes de cada combate"],
    );
  }
  return ses("Simulación de combate", ["Combate", `${c.rounds + 1} rounds × ${fmt(c.duracionRoundSeg)} (uno más que en competencia)`]);
}

function sabadoSparring(ctx: Contexto, fase: Fase): Sesion {
  const sp = ctx.disc.sparring[fase];
  const bloques: Bloque[] = [{ nombre: sp.nombre, detalle: sp.descripcion }];
  if (fase === "realizacion") {
    bloques.push({ nombre: "Estilos a buscar", detalle: ctx.disc.estilosRival.join(", ") });
  }
  return { momento: "Día completo", titulo: "Sparring", bloques };
}

function diaTaper(ctx: Contexto, fecha: string): { sesiones: Sesion[]; esCompetencia?: boolean } {
  const d = diasEntre(fecha, ctx.comp.fecha); // días que faltan
  const dia = indiceDiaSemana(fecha);
  const t = ctx.disc.tecnica.taper;
  const c = ctx.formato.combate;

  if (d === 0) {
    const bloques: Bloque[] = [
      { nombre: "Calentamiento", detalle: "15–20' antes del primer combate, terminando con 2–3 acciones explosivas." },
    ];
    if (ctx.formato.combatesPorDia.max > 1) {
      bloques.push({ nombre: "Entre combates", detalle: "Hidratación en sorbos, carbohidrato fácil de digerir, movilidad suave, mantente abrigado y recalienta 5–10' antes de cada combate." });
    }
    return { esCompetencia: true, sesiones: [{ momento: "Día completo", titulo: `Competencia: ${ctx.comp.nombre}`, bloques }] };
  }
  if (d < 0) {
    return { sesiones: [d === -1
      ? ses2("Día completo", "Recuperación activa", ["Caminata o bici suave", "20–30'"], ["Movilidad", "15'"])
      : ses2("Día completo", "Descanso", ["Descanso", "Recuperación tras la competencia"])] };
  }
  if (d === 1) {
    const pesaje = ctx.comp.pesaje === "dia_anterior" ? [["Pesaje", "Hoy es el pesaje. Después, rehidrátate y come de forma progresiva."] as [string, string]] : [];
    return { sesiones: [ses2("PM", "Activación", ["Activación", "20–30': movilidad, 3–4 rondas cortas de sombra a ritmo de competencia"], ...pesaje)] };
  }
  if (d === 2) {
    return { sesiones: [ses2("PM", "Velocidad y táctica (ligera)", [t[0].nombre, t[0].descripcion], [t[1 % t.length].nombre, t[1 % t.length].descripcion])] };
  }
  // Competencias B y C: se mantiene la carga de fondo hasta 4 días antes.
  if (ctx.comp.prioridad !== "A" && dia < 5 && d >= 4) {
    return { sesiones: sesionesNormales(ctx, "intensificacion", dia).map((s) => ({ ...s, titulo: `${s.titulo} (volumen -20%)` })) };
  }
  if (dia === 6) return { sesiones: sesionesNormales(ctx, "taper", 6) };
  if (dia === 5) {
    const sp = d >= REGLAS_PLAN.diasSinSparringDuro ? ctx.disc.sparring.taper : { nombre: "Técnica liviana", descripcion: "Sin sparring: faltan pocos días para competir." };
    return { sesiones: [ses2("Día completo", "Sábado", [sp.nombre, sp.descripcion])] };
  }
  const am = d >= 4
    ? ses2("AM", "Fuerza de bajo volumen", ["Sentadilla", `2×2 con ${cargaKg(ctx.ev.rm.sentadilla, 0.8)} kg (80%), rápida`], ["Saltos", "3×3 máximos"])
    : ses2("AM", "Movilidad", ["Movilidad", "20'"]);
  const pm = ses2("PM", "Técnica (volumen reducido)", [t[0].nombre, t[0].descripcion], ["Rounds cortos", `${c.rounds} × ${fmt(Math.round(c.duracionRoundSeg / 2))} a ritmo de competencia`]);
  return { sesiones: [am, pm] };
}

// --- utilidades ------------------------------------------------------------

function ses(titulo: string, ...bloques: [string, string][]): Omit<Sesion, "momento"> {
  return { titulo, bloques: bloques.map(([nombre, detalle]) => ({ nombre, detalle })) };
}

function ses2(momento: Sesion["momento"], titulo: string, ...bloques: [string, string][]): Sesion {
  return { momento, ...ses(titulo, ...bloques) };
}

function fmt(seg: number): string {
  if (seg % 60 === 0) return `${seg / 60}'`;
  if (seg > 60) return `${Math.floor(seg / 60)}'${seg % 60}"`;
  return `${seg}"`;
}
