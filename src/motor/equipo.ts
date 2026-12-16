import { cargaKg } from "./evaluacion";
import type { Equipo, Evaluacion } from "./tipos";

// El 1RM se mide siempre con barra en un gimnasio. Con lo que el atleta tiene a mano para entrenar a diario,
// cada ejercicio se cambia por la mejor variante posible, manteniendo el estímulo (patrón, series y repeticiones).

export interface InfoEquipo {
  id: Equipo;
  nombre: string;
  /** Lo óptimo para un deportista de combate. Lo demás sirve de reemplazo. */
  recomendado: boolean;
  /** Para qué sirve o qué reemplaza. */
  uso: string;
}

export const EQUIPOS: InfoEquipo[] = [
  { id: "barra", nombre: "Barra olímpica", recomendado: true, uso: "Sentadilla, peso muerto, press de banca y cargadas con cargas exactas según tu RM." },
  { id: "discos", nombre: "Discos", recomendado: true, uso: "Para cargar la barra. Sin discos, la barra no sirve para fuerza." },
  { id: "rack", nombre: "Rack o soporte de sentadilla", recomendado: true, uso: "Para sacar la barra a la espalda con cargas pesadas. Sin rack, se hace sentadilla frontal." },
  { id: "banco", nombre: "Banco plano", recomendado: true, uso: "Press de banca. Sin banco, el press se hace en el suelo." },
  { id: "dominadas", nombre: "Barra de dominadas", recomendado: true, uso: "Dominadas. Sin ella, se hace remo invertido bajo una mesa." },
  { id: "cajon", nombre: "Cajón pliométrico", recomendado: true, uso: "Saltos al cajón. Sin cajón, saltos largos." },
  { id: "mancuernas", nombre: "Mancuernas", recomendado: false, uso: "Reemplazan la barra: sentadilla, peso muerto, press, remo y cargadas con mancuernas." },
  { id: "pesaRusa", nombre: "Pesa rusa (kettlebell)", recomendado: false, uso: "Swings, sentadilla goblet y peso muerto ligero." },
  { id: "bandas", nombre: "Bandas elásticas", recomendado: false, uso: "Remo y core antirrotación (press Pallof)." },
];

export const TODO_EL_EQUIPO: Equipo[] = EQUIPOS.map((e) => e.id);

export const PRESETS_EQUIPO: { nombre: string; equipo: Equipo[] }[] = [
  { nombre: "Gimnasio completo", equipo: TODO_EL_EQUIPO },
  { nombre: "Mancuernas en casa", equipo: ["mancuernas", "bandas"] },
  { nombre: "Sin equipo", equipo: [] },
];

/**
 * Carga de mancuernas frente a la barra para las mismas repeticiones (suma de las dos manos).
 * Aproximaciones prácticas: con mancuernas se mueve menos peso total que con barra.
 */
export const FACTOR_MANCUERNAS = { sentadilla: 0.6, pesoMuerto: 0.7, press: 0.8 };

/** Repeticiones que deben quedar en reserva según la intensidad: guía cuando la carga no se puede calcular exacta. */
export function rir(pct: number): string {
  if (pct >= 0.84) return "que te queden 1–2 repeticiones en reserva";
  if (pct >= 0.78) return "que te queden 2 repeticiones en reserva";
  if (pct >= 0.7) return "que te queden 2–3 repeticiones en reserva";
  return "que te queden 4 repeticiones en reserva, técnica impecable";
}

/** Peso de cada mancuerna, redondeado a 2 kg (los saltos habituales en mancuernas). */
function porMancuerna(rm: number, pct: number, factor: number): number {
  return Math.max(2, Math.round((rm * pct * factor) / 2 / 2) * 2);
}

type B = [string, string];
const pctTxt = (pct: number) => `${Math.round(pct * 1000) / 10}%`;

/** Variantes de cada ejercicio según el equipo disponible. Devuelven [nombre, detalle] como los bloques del plan. */
export function variantes(equipo: Equipo[], rm: Evaluacion["rm"]) {
  const tiene = (...e: Equipo[]) => e.every((x) => equipo.includes(x));
  const barra = tiene("barra", "discos");

  return {
    /** Hay barra cargable: las cargas del plan son exactas. */
    barra,

    sentadilla(series: number, reps: number, pct: number, nota = ""): B {
      const n = nota ? `, ${nota}` : "";
      if (barra && tiene("rack")) return ["Sentadilla", `${series}×${reps} con ${cargaKg(rm.sentadilla, pct)} kg (${pctTxt(pct)})${n}`];
      if (barra) return ["Sentadilla frontal", `${series}×${reps} con ~${cargaKg(rm.sentadilla, pct * 0.8)} kg: sube la barra a los hombros con una cargada (${rir(pct)})`];
      if (tiene("mancuernas")) return ["Sentadilla con mancuernas", `${series}×${reps} con 2 mancuernas de ~${porMancuerna(rm.sentadilla, pct, FACTOR_MANCUERNAS.sentadilla)} kg (${rir(pct)})`];
      if (tiene("pesaRusa")) return ["Sentadilla goblet", `${series}×${reps + 2} con tu pesa rusa más pesada, bajando en 3"`];
      return ["Sentadilla búlgara", `${series}×${reps + 2} por pierna con peso corporal, bajando en 3"`];
    },

    pressBanca(series: number, reps: number, pct: number): B {
      if (barra && tiene("banco")) return ["Press de banca", `${series}×${reps} con ${cargaKg(rm.pressBanca, pct)} kg (${pctTxt(pct)})`];
      if (tiene("mancuernas")) {
        const donde = tiene("banco") ? "en banco" : "acostado en el suelo";
        return ["Press con mancuernas", `${series}×${reps} ${donde} con 2 mancuernas de ~${porMancuerna(rm.pressBanca, pct, FACTOR_MANCUERNAS.press)} kg (${rir(pct)})`];
      }
      if (barra) return ["Press de suelo con barra", `${series}×${reps} acostado en el suelo con ~${cargaKg(rm.pressBanca, pct * 0.9)} kg (${rir(pct)})`];
      return ["Flexiones", `${series}× ${pct >= 0.75 ? "con los pies elevados, " : ""}hasta ${rir(pct).replace("que te queden", "dejar")}`];
    },

    pesoMuerto(series: number, reps: number, pct: number): B {
      if (barra) return ["Peso muerto", `${series}×${reps} con ${cargaKg(rm.pesoMuerto, pct)} kg (${pctTxt(pct)})`];
      if (tiene("mancuernas")) return ["Peso muerto con mancuernas", `${series}×${reps} con 2 mancuernas de ~${porMancuerna(rm.pesoMuerto, pct, FACTOR_MANCUERNAS.pesoMuerto)} kg (${rir(pct)})`];
      if (tiene("pesaRusa")) return ["Peso muerto con pesa rusa", `${series}×${reps + 4} con tu pesa rusa más pesada (${rir(pct)})`];
      return ["Peso muerto a una pierna", `${series}×${reps + 2} por pierna con peso corporal, lento y controlado`];
    },

    remo(series: number, reps: number): B {
      if (barra) return ["Remo con barra", `${series}×${reps}`];
      if (tiene("mancuernas")) return ["Remo con mancuerna", `${series}×${reps} por brazo`];
      if (tiene("bandas")) return ["Remo con banda elástica", `${series}×${reps + 4}`];
      return ["Remo invertido", `${series}×${reps} bajo una mesa firme o una barra baja`];
    },

    dominadas(series: number): B {
      if (tiene("dominadas")) return ["Dominadas", `${series}× al máximo`];
      return ["Remo invertido", `${series}× al máximo bajo una mesa firme o una barra baja`];
    },

    zancadas(series: number, reps: number): B {
      return ["Zancadas", `${series}×${reps} por pierna${tiene("mancuernas") ? " con mancuernas" : ""}`];
    },

    /** `tipo`: "Técnica de cargada", "Cargada colgante"…; `esquema`: "5×3"; `nota`: solo aplica con barra. */
    cargada(tipo: string, esquema: string, nota = ""): B {
      if (barra) return [tipo, nota ? `${esquema}, ${nota}` : esquema];
      if (tiene("mancuernas")) return ["Cargada con mancuerna", `${esquema} por brazo, mancuerna moderada y rápida`];
      if (tiene("pesaRusa")) return ["Swing con pesa rusa", `${esquema.split("×")[0]}×10, explosivo`];
      return ["Saltos verticales", `${esquema.split("×")[0]}×5 máximos, recuperando bien entre saltos`];
    },

    /** Nombres de ejercicio para los circuitos (en plural, como se cuentan). */
    thrusters: barra ? "thrusters" : tiene("mancuernas") ? "thrusters con mancuernas" : tiene("pesaRusa") ? "thrusters con pesa rusa" : "sentadillas con salto",
    swings: tiene("pesaRusa") ? "swings con pesa rusa" : tiene("mancuernas") ? "swings con mancuerna" : "saltos largos",
    goblet: tiene("pesaRusa") || tiene("mancuernas") ? "sentadillas goblet" : "sentadillas con salto",
    cajon: tiene("cajon") ? "saltos al cajón" : "saltos largos",
    cargadasPotencia: barra ? "cargadas de potencia" : tiene("mancuernas") ? "cargadas con mancuerna" : tiene("pesaRusa") ? "swings con pesa rusa" : "burpees",
  };
}
