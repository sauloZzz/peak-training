import { avisosAltitud, requiereRefuerzoAerobico } from "./ambiente";
import { avisosEvaluacion, calcularMetricas, cargaKg, UMBRALES } from "./evaluacion";
import { diasEntre, fechaLegible, indiceDiaSemana, lunesDe, nombreDia, sumarDias } from "./fechas";
import { evaluarPeso } from "./peso";
import type {
  Atleta, Aviso, Bloque, Competencia, Dia, Drill, Evaluacion, Fase, FaseContenido, FormatoEvento,
  PerfilDisciplina, Plan, Semana, Sesion, TipoMesociclo,
} from "./tipos";

export const REGLAS_PLAN = {
  /** Duración del mesociclo específico (el último, que termina en la competencia). */
  semanasMesocicloEspecifico: 4,
  /** Mesociclo de preparación general: semanas de carga + 1 de descarga con re-evaluación. */
  semanasCargaGeneral: 3,
  /** Progresión semanal en la preparación general: % del RM y repeticiones. */
  progresionGeneral: [
    { pct: 0.65, reps: 10 },
    { pct: 0.7, reps: 8 },
    { pct: 0.75, reps: 6 },
  ],
  /** Nada de sparring duro a menos de estos días de competir. */
  diasSinSparringDuro: 5,
  /** Días antes de la competencia que siempre son taper. */
  diasTaper: 6,
  /** Espera entre combates en la simulación de torneo. */
  esperaSimulacionMin: 15,
};

const FASES_ESPECIFICAS: Record<number, FaseContenido[]> = {
  4: ["acumulacion", "intensificacion", "realizacion", "taper"],
  3: ["intensificacion", "realizacion", "taper"],
  2: ["realizacion", "taper"],
  1: ["taper"],
};

export const NOMBRE_FASE: Record<Fase, string> = {
  adaptacion: "Adaptación",
  general: "Preparación general",
  descarga: "Descarga y re-evaluación",
  acumulacion: "Acumulación",
  intensificacion: "Intensificación",
  realizacion: "Realización",
  taper: "Taper y competencia",
};

const INFO_FASE: Record<Fase, { objetivo: string; carga: string }> = {
  adaptacion: { objetivo: "Retomar la rutina: técnica de los ejercicios, base aeróbica y fundamentos", carga: "Volumen medio · intensidad baja" },
  general: { objetivo: "Construir la base: fuerza, capacidad aeróbica y técnica", carga: "Volumen alto · intensidad media, en progresión semanal" },
  descarga: { objetivo: "Asimilar la carga y repetir la evaluación", carga: "Volumen bajo · intensidad media" },
  acumulacion: { objetivo: "Base específica: fuerza máxima, base aeróbica y volumen técnico", carga: "Volumen alto · intensidad media" },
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

interface SemanaPlaneada {
  fase: Fase;
  mesociclo: number;
  tipoMesociclo: TipoMesociclo;
  /** Posición dentro del mesociclo (0 = primera semana). */
  semanaEnMeso: number;
}

/**
 * Reparte las semanas entre la fecha de inicio y la competencia:
 * adaptación (semanas sobrantes) → mesociclos generales (3 de carga + 1 de descarga) → mesociclo específico.
 */
export function estructurarSemanas(totalSemanas: number): SemanaPlaneada[] {
  const r = REGLAS_PLAN;
  const especificas = Math.min(r.semanasMesocicloEspecifico, totalSemanas);
  const previas = totalSemanas - especificas;
  const largoGeneral = r.semanasCargaGeneral + 1;
  const mesosGenerales = Math.floor(previas / largoGeneral);
  const adaptacion = previas % largoGeneral;

  const semanas: SemanaPlaneada[] = [];
  let meso = 0;
  if (adaptacion > 0) {
    meso++;
    for (let i = 0; i < adaptacion; i++) semanas.push({ fase: "adaptacion", mesociclo: meso, tipoMesociclo: "adaptacion", semanaEnMeso: i });
  }
  for (let m = 0; m < mesosGenerales; m++) {
    meso++;
    for (let i = 0; i < r.semanasCargaGeneral; i++) semanas.push({ fase: "general", mesociclo: meso, tipoMesociclo: "general", semanaEnMeso: i });
    semanas.push({ fase: "descarga", mesociclo: meso, tipoMesociclo: "general", semanaEnMeso: r.semanasCargaGeneral });
  }
  meso++;
  FASES_ESPECIFICAS[especificas].forEach((fase, i) =>
    semanas.push({ fase, mesociclo: meso, tipoMesociclo: "especifico", semanaEnMeso: i }));
  return semanas;
}

/**
 * Genera el plan completo desde `inicio` (fecha en que el atleta empieza) hasta la competencia.
 */
export function generarPlan(
  atleta: Atleta,
  ev: Evaluacion,
  comp: Competencia,
  disc: PerfilDisciplina,
  inicio: string,
): Plan {
  const formato = disc.formatos.find((f) => f.id === comp.formatoId) ?? disc.formatos[0];
  if (diasEntre(inicio, comp.fecha) < 0) throw new Error("La fecha de inicio es posterior a la competencia.");

  const metricas = calcularMetricas(ev);
  const avisos: Aviso[] = [];
  const peso = evaluarPeso(atleta, ev, comp, inicio);
  avisos.push(peso.aviso, ...avisosAltitud(atleta, comp), ...avisosEvaluacion(metricas));

  const lunesInicio = lunesDe(inicio);
  const totalSemanas = diasEntre(lunesInicio, lunesDe(comp.fecha)) / 7 + 1;
  const estructura = estructurarSemanas(totalSemanas);
  avisos.push(avisoCalendario(estructura, inicio, comp));

  if (comp.prioridad !== "A") {
    avisos.push({
      nivel: "ok", tema: "Prioridad",
      mensaje: `Competencia ${comp.prioridad}: se hace un ajuste corto en lugar del taper completo, para no cortar la carga de fondo.`,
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
    mensaje: "Tras la competencia y 2–3 días de recuperación, repite la evaluación para armar el siguiente ciclo.",
  });

  const refuerzoAerobico =
    requiereRefuerzoAerobico(atleta, comp) ||
    (metricas.recuperacionMediaLpm != null && metricas.recuperacionMediaLpm < UMBRALES.recuperacionBajaLpm);

  const ctx: Contexto = { atleta, ev, comp, disc, formato, refuerzoAerobico };
  const semanas: Semana[] = estructura.map((sp, i) => {
    const lunes = sumarDias(lunesInicio, 7 * i);
    const dias: Dia[] = [];
    for (let d = 0; d < 7; d++) {
      const fecha = sumarDias(lunes, d);
      if (diasEntre(inicio, fecha) < 0) continue; // la primera semana puede empezar a mitad de semana
      dias.push(construirDia(ctx, sp, i, fecha));
    }
    return {
      numero: i + 1, mesociclo: sp.mesociclo, tipoMesociclo: sp.tipoMesociclo,
      fase: sp.fase, ...INFO_FASE[sp.fase], dias,
    };
  });

  return { competencia: comp, inicio, semanas, avisos, metricas };
}

function avisoCalendario(estructura: SemanaPlaneada[], inicio: string, comp: Competencia): Aviso {
  const n = estructura.length;
  const desde = `Del ${fechaLegible(inicio)} al ${fechaLegible(comp.fecha)}`;
  if (n < REGLAS_PLAN.semanasMesocicloEspecifico) {
    return {
      nivel: "aviso", tema: "Calendario",
      mensaje: `${desde} hay solo ${n} semana(s): el mesociclo específico se comprime y empieza en la fase de ${NOMBRE_FASE[estructura[0].fase].toLowerCase()}.`,
    };
  }
  const adaptacion = estructura.filter((s) => s.fase === "adaptacion").length;
  const generales = new Set(estructura.filter((s) => s.tipoMesociclo === "general").map((s) => s.mesociclo)).size;
  const partes = [
    adaptacion ? `${adaptacion} semana(s) de adaptación` : "",
    generales ? `${generales} mesociclo(s) de preparación general con re-evaluación al final de cada uno` : "",
    "el mesociclo específico de 4 semanas",
  ].filter(Boolean);
  const largo = n > 52;
  return {
    nivel: largo ? "aviso" : "ok", tema: "Calendario",
    mensaje: `${desde}: ${n} semanas de preparación. ${capitalizar(partes.join(", "))}.` +
      (largo ? " Es más de un año: considera competencias intermedias (B o C) para medir tu progreso." : ""),
  };
}

// ---------------------------------------------------------------------------

/** Las fases de preparación general reutilizan el contenido de acumulación (sparring y, si no hay fundamentos, técnica). */
function contenido(fase: Fase): FaseContenido {
  return esPreparatoria(fase) ? "acumulacion" : fase;
}

function esPreparatoria(fase: Fase): fase is "adaptacion" | "general" | "descarga" {
  return fase === "adaptacion" || fase === "general" || fase === "descarga";
}

/** Banco de drills técnico-tácticos que corresponde a la fase. */
function bancoTecnica(disc: PerfilDisciplina, fase: Fase): Drill[] {
  if (esPreparatoria(fase) && disc.fundamentos?.length) return disc.fundamentos;
  return disc.tecnica[contenido(fase)];
}

/**
 * Rotación de drills: el primer drill de la tarde avanza 1 por día y 5 por semana (6 si el banco tiene
 * múltiplo de 5 drills, para no repetir el mismo día de la semana siguiente). El segundo va unos puestos
 * más adelante en el banco, así ninguna tarde de la semana repite pareja.
 */
function rotar<T>(lista: T[], semana: number, dia: number, i: number): T {
  const n = lista.length;
  const porSemana = n % 5 === 0 ? 6 : 5;
  const salto = Math.max(1, Math.floor(n / 2) - (n % 2 === 0 ? 1 : 0));
  const k = semana * porSemana + dia + i * salto;
  return lista[k % n];
}

function construirDia(ctx: Contexto, sp: SemanaPlaneada, semana: number, fecha: string): Dia {
  const base = { fecha, nombreDia: nombreDia(fecha) };
  // El taper se cuenta en días hasta la competencia, no por semana de calendario:
  // si la competencia cae a mitad de semana, los últimos días de la semana anterior ya son taper.
  if (sp.fase === "taper" || diasEntre(fecha, ctx.comp.fecha) <= REGLAS_PLAN.diasTaper) {
    return { ...base, ...diaTaper(ctx, fecha) };
  }
  return { ...base, sesiones: sesionesNormales(ctx, sp.fase, indiceDiaSemana(fecha), sp.semanaEnMeso, semana) };
}

function sesionesNormales(ctx: Contexto, fase: Fase, dia: number, semanaEnMeso = 0, semana = 0): Sesion[] {
  if (dia === 6) return [{ momento: "Día completo", titulo: "Descanso", bloques: [{ nombre: "Descanso total", detalle: "Sueño, alimentación e hidratación." }] }];
  if (dia === 5) return [sabado(ctx, fase)];
  return [gimnasio(ctx, fase, dia, semanaEnMeso), tarde(ctx, fase, dia, semana)];
}

function gimnasio(ctx: Contexto, fase: Fase, dia: number, semanaEnMeso: number): Sesion {
  const rm = ctx.ev.rm;
  const s = (pct: number) => `${cargaKg(rm.sentadilla, pct)} kg`;
  const pm = (pct: number) => `${cargaKg(rm.pesoMuerto, pct)} kg`;
  const pb = (pct: number) => `${cargaKg(rm.pressBanca, pct)} kg`;
  const pctTxt = (pct: number) => `${Math.round(pct * 1000) / 10}%`;
  const enfasis = ctx.disc.enfasisFisico;
  const aerobico = ctx.refuerzoAerobico ? "45'" : "30–35'";
  const prog = REGLAS_PLAN.progresionGeneral;
  const g = prog[Math.min(semanaEnMeso, prog.length - 1)];

  const plantillas: Record<Exclude<Fase, "taper">, Omit<Sesion, "momento">[]> = {
    adaptacion: [
      ses("Técnica de fuerza", ["Sentadilla", `3×10 con ${s(0.6)} (60%), técnica impecable`], ["Press de banca", `3×10 con ${pb(0.6)} (60%)`], ["Remo con mancuerna", "3×12"], [enfasis[2] ?? "Core", "3 series"]),
      ses("Base aeróbica", ["Rodaje o bicicleta", `${aerobico} en zona 2 (puedes hablar)`], [enfasis[0] ?? "Movilidad", "15'"]),
      ses("Técnica de fuerza", ["Peso muerto", `3×8 con ${pm(0.6)} (60%)`], ["Técnica de cargada", "5×3 con barra vacía"], ["Zancadas", "3×10 por pierna"]),
      ses("Aeróbico por intervalos suaves", ["Carrera", "6×2' a ritmo moderado, 1' caminando"], [enfasis[0] ?? "Movilidad", "10'"]),
      ses("Circuito general", ["Circuito", "3 vueltas: 10 sentadillas goblet, 10 flexiones, 10 swings con pesa rusa, 200 m de carrera suave"]),
    ],
    general: [
      ses("Fuerza base", ["Sentadilla", `4×${g.reps} con ${s(g.pct)} (${pctTxt(g.pct)})`], ["Press de banca", `4×${g.reps} con ${pb(g.pct)} (${pctTxt(g.pct)})`], ["Dominadas", "4× al máximo"], [enfasis[2] ?? "Core", "3 series"]),
      ses("Base aeróbica", ["Rodaje o bicicleta", `${ctx.refuerzoAerobico ? "50'" : "40'"} en zona 2`], [enfasis[0] ?? "Movilidad", "15'"]),
      ses("Fuerza base y halterofilia", ["Peso muerto", `4×${Math.max(g.reps - 2, 4)} con ${pm(g.pct)} (${pctTxt(g.pct)})`], ["Cargada técnica", "5×3, carga moderada"], ["Zancadas", "3×10 por pierna"]),
      ses("Intervalos aeróbicos", ["Carrera", `${4 + semanaEnMeso}×3' al 85% de FC máx, 2' de recuperación`], [enfasis[0] ?? "Movilidad", "10'"]),
      ses("Fuerza-resistencia (crossfit)", ["Circuito", "5 vueltas: 10 thrusters, 10 burpees, 15 swings con pesa rusa, 200 m de carrera"]),
    ],
    descarga: [
      ses("Fuerza ligera", ["Sentadilla", `3×5 con ${s(0.65)} (65%)`], ["Press de banca", `3×5 con ${pb(0.65)} (65%)`]),
      ses("Aeróbico suave", ["Rodaje suave", "25'"], [enfasis[0] ?? "Movilidad", "15'"]),
      ses("Fuerza ligera", ["Peso muerto", `3×4 con ${pm(0.65)} (65%)`], ["Movilidad", "15'"]),
      ses("Movilidad", ["Movilidad y estiramientos", "30'"]),
      ses("Re-evaluación de fuerza",
        ["1RM", "Sentadilla, peso muerto y press de banca (o estimado a partir de un 3RM)"],
        ["Salto máximo", "3 intentos, cuenta el mejor"]),
    ],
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

function tarde(ctx: Contexto, fase: Fase, dia: number, semana: number): Sesion {
  const t = bancoTecnica(ctx.disc, fase);
  const c = ctx.formato.combate;
  const drill = (i: number): [string, string] => {
    const d = rotar(t, semana, dia, i);
    return [d.nombre, d.descripcion];
  };
  const hiit = (rounds: number, descanso: number): [string, string] => [
    "Intervalos específicos de combate",
    `${rounds} rounds × ${fmt(c.duracionRoundSeg)} con ${fmt(descanso)} de descanso, ráfagas al máximo cada 5–10\". Mide el pulso al final de cada round y tras el descanso.`,
  ];
  const disciplina = ctx.disc.nombre.split(" (")[0];

  if (fase === "descarga") {
    return { momento: "PM", ...ses(`${disciplina}: técnica (volumen reducido)`, drill(0)) };
  }
  if (fase === "intensificacion" && dia === 1) {
    return { momento: "PM", ...ses("Intervalos específicos", hiit(c.rounds, c.descansoSeg), ["Series", "3 series con 4' entre series"]) };
  }
  if (fase === "realizacion" && dia === 1) {
    return { momento: "PM", ...ses("Rounds de sobrecarga", hiit(c.rounds + 2, Math.round((c.descansoSeg * 0.75) / 15) * 15), drill(0)) };
  }
  if (fase === "realizacion" && dia === 3) {
    return { momento: "PM", ...simulacionEvento(ctx) };
  }
  if ((fase === "intensificacion" || fase === "realizacion") && dia === 4) {
    return { momento: "PM", ...ses("Táctica", drill(0), ["Sombra con plan de pelea", `${c.rounds} rounds × ${fmt(c.duracionRoundSeg)}`]) };
  }
  return { momento: "PM", ...ses(`${disciplina}: técnica y táctica`, drill(0), drill(1)) };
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

function sabado(ctx: Contexto, fase: Fase): Sesion {
  if (fase === "descarga") {
    const p = ctx.disc.prueba;
    return ses2("Día completo", "Re-evaluación",
      ["Composición corporal", "Peso y % de grasa, en ayunas"],
      [p.nombre, `Máximo de ${p.accion} en ${p.series}×${fmt(p.duracionSerieSeg)} con ${fmt(p.descansoSeg)} de descanso, midiendo el pulso`],
      ["Actualiza la app", "Registra los resultados de ayer y de hoy para recalcular las cargas del siguiente mesociclo"]);
  }
  if (fase === "adaptacion") {
    return ses2("Día completo", "Sparring", ["Sparring técnico ligero", "Contacto ligero para recuperar la distancia y el timing; sin buscar ganar el round."]);
  }
  const sp = ctx.disc.sparring[contenido(fase)];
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
  const tp = (i: number): [string, string] => [t[i % t.length].nombre, t[i % t.length].descripcion];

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
    return { sesiones: [ses2("PM", "Velocidad y táctica (ligera)", tp(0), tp(1))] };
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
  const pm = ses2("PM", "Técnica (volumen reducido)", tp(d), ["Rounds cortos", `${c.rounds} × ${fmt(Math.round(c.duracionRoundSeg / 2))} a ritmo de competencia`]);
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

function capitalizar(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
