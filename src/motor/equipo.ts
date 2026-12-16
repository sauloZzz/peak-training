import type { Cargas, Equipo, Evaluacion } from "./tipos";

// El 1RM se mide siempre con barra olímpica en un gimnasio. Con lo que el atleta tiene a mano para entrenar a diario,
// cada ejercicio pasa a la mejor variante posible, y las cargas se redondean a lo que de verdad se puede montar:
// discos disponibles + peso de la barra, o la mancuerna más cercana que exista.

export interface InfoEquipo {
  id: Equipo;
  nombre: string;
  grupo: "Barras" | "Discos" | "Mancuernas y pesas" | "Estructuras y bancos" | "Máquinas y poleas" | "Otros";
  /** Lo óptimo para un deportista de combate. Lo demás sirve de reemplazo. */
  recomendado: boolean;
  /** Para qué sirve en el plan o qué reemplaza. */
  uso: string;
}

export const EQUIPOS: InfoEquipo[] = [
  { id: "barra", grupo: "Barras", nombre: "Barra olímpica", recomendado: true, uso: "Sentadilla, peso muerto, press de banca y cargadas con la carga exacta de tu RM." },
  { id: "barraHex", grupo: "Barras", nombre: "Barra hexagonal (trap bar)", recomendado: false, uso: "Peso muerto y saltos con carga. Sin barra olímpica, reemplaza el peso muerto y las cargadas." },
  { id: "discos", grupo: "Discos", nombre: "Discos olímpicos (50 mm)", recomendado: true, uso: "Para cargar la barra. Marca los pesos que hay." },
  { id: "microdiscos", grupo: "Discos", nombre: "Discos fraccionales (0,25–1 kg)", recomendado: false, uso: "Progresiones finas: la carga sube de 0,5 en 0,5 kg en lugar de 2,5." },
  { id: "mancuernas", grupo: "Mancuernas y pesas", nombre: "Mancuernas", recomendado: false, uso: "Reemplazan la barra en sentadilla, peso muerto, press, remo y cargadas." },
  { id: "pesaRusa", grupo: "Mancuernas y pesas", nombre: "Pesa rusa (kettlebell)", recomendado: false, uso: "Swings, sentadilla goblet y peso muerto ligero." },
  { id: "rack", grupo: "Estructuras y bancos", nombre: "Rack o jaula de potencia", recomendado: true, uso: "Sentadilla pesada con soportes de seguridad. Sin rack, sentadilla frontal o en Smith." },
  { id: "bancoPress", grupo: "Estructuras y bancos", nombre: "Banco de press con soporte", recomendado: true, uso: "Press de banca con barra sin necesitar rack." },
  { id: "banco", grupo: "Estructuras y bancos", nombre: "Banco plano", recomendado: false, uso: "Press de banca dentro del rack, o press con mancuernas." },
  { id: "bancoAjustable", grupo: "Estructuras y bancos", nombre: "Banco ajustable (inclinado/declinado)", recomendado: false, uso: "Sirve como banco plano para el press con mancuernas." },
  { id: "dominadas", grupo: "Estructuras y bancos", nombre: "Estación de dominadas y fondos", recomendado: true, uso: "Dominadas. Sin ella, jalón en polea o remo invertido." },
  { id: "cajon", grupo: "Estructuras y bancos", nombre: "Cajón pliométrico", recomendado: true, uso: "Saltos al cajón. Sin cajón, saltos largos." },
  { id: "poleas", grupo: "Máquinas y poleas", nombre: "Torre de poleas (crossover)", recomendado: false, uso: "Press Pallof, remo y jalón al pecho." },
  { id: "smith", grupo: "Máquinas y poleas", nombre: "Máquina Smith (multipower)", recomendado: false, uso: "Sentadilla y press guiados si no hay rack o banco de press." },
  { id: "bandas", grupo: "Otros", nombre: "Bandas elásticas", recomendado: false, uso: "Remo y press Pallof cuando no hay poleas." },
];

export const DISCOS_OLIMPICOS = [25, 20, 15, 10, 5, 2.5, 1.25];
export const MICRODISCOS = [1, 0.75, 0.5, 0.25];
/** Mancuernas de vinilo o neopreno. */
export const MANCUERNAS_LIGERAS = [1, 2, 3, 4, 5];
export const OPCIONES_MANCUERNA_MAX = [10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 35, 40, 45, 50];
export const OPCIONES_PESA_RUSA = [8, 12, 16, 20, 24, 28, 32];

export const CARGAS_INICIALES: Cargas = {
  barraKg: 20, discos: DISCOS_OLIMPICOS, mancuernasMaxKg: 30, mancuernasLigeras: true,
  pesaRusaKg: 16, barraHexKg: 20, smithKg: 15,
};

export const TODO_EL_EQUIPO: Equipo[] = EQUIPOS.map((e) => e.id);

export const PRESETS_EQUIPO: { nombre: string; equipo: Equipo[]; cargas?: Partial<Cargas> }[] = [
  { nombre: "Gimnasio completo", equipo: TODO_EL_EQUIPO, cargas: { discos: DISCOS_OLIMPICOS, mancuernasMaxKg: 40 } },
  {
    nombre: "Gimnasio de barrio",
    equipo: ["barra", "discos", "rack", "banco", "dominadas", "mancuernas", "poleas"],
    cargas: { discos: DISCOS_OLIMPICOS, mancuernasMaxKg: 30 },
  },
  { nombre: "Mancuernas en casa", equipo: ["mancuernas", "bandas"], cargas: { mancuernasMaxKg: 12.5, mancuernasLigeras: true } },
  { nombre: "Sin equipo", equipo: [] },
];

/**
 * Carga de mancuernas frente a la barra para las mismas repeticiones (suma de las dos manos).
 * Aproximaciones prácticas: con mancuernas se mueve menos peso total que con barra.
 */
export const FACTOR_MANCUERNAS = { sentadilla: 0.6, pesoMuerto: 0.7, press: 0.8 };
/** Saltos con barra hexagonal: carga como fracción del RM de sentadilla. */
export const FACTOR_SALTO_HEX = 0.25;

/** Repeticiones que deben quedar en reserva según la intensidad: guía cuando la carga no se puede calcular exacta. */
export function rir(pct: number): string {
  if (pct >= 0.84) return "que te queden 1–2 repeticiones en reserva";
  if (pct >= 0.78) return "que te queden 2 repeticiones en reserva";
  if (pct >= 0.7) return "que te queden 2–3 repeticiones en reserva";
  return "que te queden 4 repeticiones en reserva, técnica impecable";
}

const kg = (n: number) => `${Math.round(n * 100) / 100}`.replace(".", ",");

export interface Montaje {
  totalKg: number;
  /** Discos por lado, de mayor a menor. */
  porLado: number[];
}

/**
 * Carga más cercana al objetivo que se puede montar con esa barra y esos discos (se asumen pares suficientes de cada uno).
 * Nunca baja del peso de la barra sola.
 */
export function montarBarra(objetivoKg: number, barraKg: number, discos: number[]): Montaje {
  const disponibles = [...new Set(discos)].filter((d) => d > 0).sort((a, b) => b - a);
  if (!disponibles.length || objetivoKg <= barraKg) return { totalKg: barraKg, porLado: [] };
  const menor = disponibles[disponibles.length - 1];
  let lado = Math.round((objetivoKg - barraKg) / 2 / menor) * menor;
  const porLado: number[] = [];
  for (const d of disponibles) {
    while (lado >= d - 1e-9) { porLado.push(d); lado -= d; }
  }
  return { totalKg: barraKg + 2 * porLado.reduce((a, b) => a + b, 0), porLado };
}

export function textoMontaje(m: Montaje): string {
  return m.porLado.length ? `por lado: ${m.porLado.map(kg).join(" + ")}` : "barra sola";
}

/** Pesos de mancuerna disponibles, de menor a mayor. */
export function pesosMancuerna(c: Cargas): number[] {
  const medias: number[] = [];
  for (let p = 2.5; p <= c.mancuernasMaxKg + 1e-9; p += 2.5) medias.push(p);
  return [...new Set([...(c.mancuernasLigeras ? MANCUERNAS_LIGERAS : []), ...medias])].sort((a, b) => a - b);
}

/** Mancuerna existente más cercana al objetivo; `corta` indica que ni la más pesada llega. */
export function elegirMancuerna(objetivoKg: number, c: Cargas): { kg: number; corta: boolean } {
  const pesos = pesosMancuerna(c);
  const max = pesos[pesos.length - 1] ?? 0;
  if (objetivoKg > max * 1.08) return { kg: max, corta: true };
  const kgElegido = pesos.reduce((mejor, p) => (Math.abs(p - objetivoKg) < Math.abs(mejor - objetivoKg) ? p : mejor), pesos[0]);
  return { kg: kgElegido, corta: false };
}

type B = [string, string];
const pctTxt = (pct: number) => `${kg(Math.round(pct * 1000) / 10)}%`;

/** Variantes de cada ejercicio según el equipo disponible. Devuelven [nombre, detalle] como los bloques del plan. */
export function variantes(equipo: Equipo[], c: Cargas, rm: Evaluacion["rm"]) {
  const tiene = (...e: Equipo[]) => e.every((x) => equipo.includes(x));
  const discos = tiene("microdiscos") ? [...c.discos, ...MICRODISCOS] : c.discos;
  const hayDiscos = tiene("discos") && c.discos.length > 0;
  const barra = tiene("barra") && hayDiscos;
  const hex = tiene("barraHex") && hayDiscos;
  const smith = tiene("smith") && hayDiscos;
  const bancoPlano = tiene("banco") || tiene("bancoAjustable");

  const conBarra = (rmKg: number, pct: number, barraKg = c.barraKg) => {
    const m = montarBarra(rmKg * pct, barraKg, discos);
    return `${kg(m.totalKg)} kg (${textoMontaje(m)})`;
  };
  /** Series×reps con dos mancuernas; si la más pesada no llega, se compensa con repeticiones y bajada lenta. */
  const conMancuernas = (series: number, reps: number, rmKg: number, pct: number, factor: number, porBrazo = "") => {
    const m = elegirMancuerna((rmKg * pct * factor) / 2, c);
    if (m.corta) return `${series}×${reps + 3}${porBrazo} con tus mancuernas de ${kg(m.kg)} kg, bajando en 3" (te quedan cortas: sumamos repeticiones)`;
    return `${series}×${reps}${porBrazo} con 2 mancuernas de ${kg(m.kg)} kg (${rir(pct)})`;
  };

  return {
    /** Hay barra olímpica cargable: las cargas del plan son exactas. */
    barra,

    sentadilla(series: number, reps: number, pct: number, nota = ""): B {
      const n = nota ? `, ${nota}` : "";
      if (barra && tiene("rack")) return ["Sentadilla", `${series}×${reps} con ${conBarra(rm.sentadilla, pct)} · ${pctTxt(pct)}${n}`];
      if (smith) return ["Sentadilla en Smith", `${series}×${reps} con ~${conBarra(rm.sentadilla, pct, c.smithKg)} (${rir(pct)})`];
      if (barra) return ["Sentadilla frontal", `${series}×${reps} con ~${conBarra(rm.sentadilla, pct * 0.8)}: sube la barra a los hombros con una cargada (${rir(pct)})`];
      if (tiene("mancuernas")) return ["Sentadilla con mancuernas", conMancuernas(series, reps, rm.sentadilla, pct, FACTOR_MANCUERNAS.sentadilla)];
      if (tiene("pesaRusa")) return ["Sentadilla goblet", `${series}×${reps + 2} con la pesa rusa de ${kg(c.pesaRusaKg)} kg, bajando en 3"`];
      return ["Sentadilla búlgara", `${series}×${reps + 2} por pierna con peso corporal, bajando en 3"`];
    },

    pressBanca(series: number, reps: number, pct: number): B {
      if (barra && (tiene("bancoPress") || (bancoPlano && tiene("rack")))) {
        return ["Press de banca", `${series}×${reps} con ${conBarra(rm.pressBanca, pct)} · ${pctTxt(pct)}`];
      }
      if (smith && bancoPlano) return ["Press de banca en Smith", `${series}×${reps} con ~${conBarra(rm.pressBanca, pct, c.smithKg)} (${rir(pct)})`];
      if (tiene("mancuernas")) {
        const donde = bancoPlano || tiene("bancoPress") ? "en banco" : "acostado en el suelo";
        return ["Press con mancuernas", `${conMancuernas(series, reps, rm.pressBanca, pct, FACTOR_MANCUERNAS.press)}, ${donde}`];
      }
      if (barra) return ["Press de suelo con barra", `${series}×${reps} acostado en el suelo con ~${conBarra(rm.pressBanca, pct * 0.9)} (${rir(pct)})`];
      return ["Flexiones", `${series}× ${pct >= 0.75 ? "con los pies elevados, " : ""}hasta ${rir(pct).replace("que te queden", "dejar")}`];
    },

    pesoMuerto(series: number, reps: number, pct: number): B {
      if (barra) return ["Peso muerto", `${series}×${reps} con ${conBarra(rm.pesoMuerto, pct)} · ${pctTxt(pct)}`];
      if (hex) return ["Peso muerto con barra hexagonal", `${series}×${reps} con ${conBarra(rm.pesoMuerto, pct, c.barraHexKg)} · ${pctTxt(pct)} de tu RM`];
      if (tiene("mancuernas")) return ["Peso muerto con mancuernas", conMancuernas(series, reps, rm.pesoMuerto, pct, FACTOR_MANCUERNAS.pesoMuerto)];
      if (tiene("pesaRusa")) return ["Peso muerto con pesa rusa", `${series}×${reps + 4} con la pesa de ${kg(c.pesaRusaKg)} kg (${rir(pct)})`];
      return ["Peso muerto a una pierna", `${series}×${reps + 2} por pierna con peso corporal, lento y controlado`];
    },

    remo(series: number, reps: number): B {
      if (barra) return ["Remo con barra", `${series}×${reps}`];
      if (tiene("mancuernas")) return ["Remo con mancuerna", `${series}×${reps} por brazo`];
      if (tiene("poleas")) return ["Remo en polea", `${series}×${reps}`];
      if (tiene("bandas")) return ["Remo con banda elástica", `${series}×${reps + 4}`];
      return ["Remo invertido", `${series}×${reps} bajo una mesa firme o una barra baja`];
    },

    dominadas(series: number): B {
      if (tiene("dominadas")) return ["Dominadas", `${series}× al máximo`];
      if (tiene("poleas")) return ["Jalón al pecho en polea", `${series}×8–10 (que te queden 2 repeticiones en reserva)`];
      return ["Remo invertido", `${series}× al máximo bajo una mesa firme o una barra baja`];
    },

    zancadas(series: number, reps: number): B {
      return ["Zancadas", `${series}×${reps} por pierna${tiene("mancuernas") ? " con mancuernas" : ""}`];
    },

    /** Core antirrotación: press Pallof con polea o banda; si no, plancha lateral. */
    core(nombre: string): B {
      if (tiene("poleas")) return [nombre, "3×10 por lado: press Pallof en polea"];
      if (tiene("bandas")) return [nombre, "3×10 por lado: press Pallof con banda"];
      return [nombre, "3×30\" por lado: plancha lateral"];
    },

    /** `tipo`: "Técnica de cargada", "Cargada colgante"…; `esquema`: "5×3"; `nota`: solo aplica con barra. */
    cargada(tipo: string, esquema: string, nota = ""): B {
      const series = esquema.split("×")[0];
      if (barra) return [tipo, nota ? `${esquema}, ${nota}` : esquema];
      if (hex) return ["Salto con barra hexagonal", `${series}×3 con ${conBarra(rm.sentadilla, FACTOR_SALTO_HEX, c.barraHexKg)}, salto máximo en cada repetición`];
      if (tiene("mancuernas")) return ["Cargada con mancuerna", `${esquema} por brazo, mancuerna moderada y rápida`];
      if (tiene("pesaRusa")) return ["Swing con pesa rusa", `${series}×10 con ${kg(c.pesaRusaKg)} kg, explosivo`];
      return ["Saltos verticales", `${series}×5 máximos, recuperando bien entre saltos`];
    },

    /** Nombres de ejercicio para los circuitos (en plural, como se cuentan). */
    thrusters: barra ? "thrusters" : tiene("mancuernas") ? "thrusters con mancuernas" : tiene("pesaRusa") ? "thrusters con pesa rusa" : "sentadillas con salto",
    swings: tiene("pesaRusa") ? "swings con pesa rusa" : tiene("mancuernas") ? "swings con mancuerna" : "saltos largos",
    goblet: tiene("pesaRusa") || tiene("mancuernas") ? "sentadillas goblet" : "sentadillas con salto",
    cajon: tiene("cajon") ? "saltos al cajón" : "saltos largos",
    cargadasPotencia: barra ? "cargadas de potencia" : hex ? "saltos con barra hexagonal" : tiene("mancuernas") ? "cargadas con mancuerna" : tiene("pesaRusa") ? "swings con pesa rusa" : "burpees",
  };
}
