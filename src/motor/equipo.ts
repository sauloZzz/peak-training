import type { Banda, Cargas, Equipo, Evaluacion } from "./tipos";

// El 1RM se mide siempre con barra olímpica en un gimnasio. Con lo que el atleta tiene a mano para entrenar a diario,
// cada ejercicio pasa a la mejor variante posible, y las cargas se redondean a lo que de verdad se puede montar:
// una barra que tenga + los discos que tenga, o una mancuerna que exista (fija, armable o de selector).

export type Grupo = "Barras" | "Discos" | "Mancuernas y pesas" | "Estructuras y bancos" | "Máquinas y poleas" | "Funcional";

export interface InfoEquipo {
  id: Equipo;
  nombre: string;
  grupo: Grupo;
  /** Lo óptimo para un deportista de combate. Lo demás sirve de reemplazo. */
  recomendado: boolean;
  /** Para qué sirve en el plan o qué reemplaza. */
  uso: string;
}

export const EQUIPOS: InfoEquipo[] = [
  { id: "barra", grupo: "Barras", nombre: "Barra olímpica", recomendado: true, uso: "Sentadilla, peso muerto, press de banca y cargadas con la carga exacta de tu RM. Usa discos olímpicos." },
  { id: "barraHex", grupo: "Barras", nombre: "Barra hexagonal (trap bar)", recomendado: false, uso: "Peso muerto y saltos con carga. Usa discos olímpicos." },
  { id: "barraRecta", grupo: "Barras", nombre: "Barra recta estándar (1,50–1,80 m)", recomendado: false, uso: "La barra de casa: reemplaza a la olímpica. Usa discos estándar." },
  { id: "discos", grupo: "Discos", nombre: "Discos olímpicos (50 mm)", recomendado: true, uso: "Para la barra olímpica, la hexagonal y la Smith. Marca los que tienes." },
  { id: "discosEstandar", grupo: "Discos", nombre: "Discos estándar (25–28 mm)", recomendado: false, uso: "Los de casa: para la barra recta y las mancuernas armables. Marca los que tienes." },
  { id: "mancuernas", grupo: "Mancuernas y pesas", nombre: "Mancuernas fijas (por pares)", recomendado: false, uso: "Reemplazan la barra en sentadilla, peso muerto, press, remo y cargadas. Marca los pares que hay." },
  { id: "mancuernasArmables", grupo: "Mancuernas y pesas", nombre: "Mancuernas armables (rosca o seguro)", recomendado: false, uso: "Dos barras cortas que se cargan con tus discos estándar." },
  { id: "mancuernasSelector", grupo: "Mancuernas y pesas", nombre: "Mancuernas ajustables de selector", recomendado: false, uso: "Un par que reemplaza un rack completo de mancuernas." },
  { id: "pesaRusa", grupo: "Mancuernas y pesas", nombre: "Pesas rusas (kettlebells)", recomendado: false, uso: "Swings, sentadilla goblet y peso muerto ligero." },
  { id: "rack", grupo: "Estructuras y bancos", nombre: "Rack o jaula de potencia", recomendado: true, uso: "Sentadilla pesada con soportes de seguridad." },
  { id: "soportes", grupo: "Estructuras y bancos", nombre: "Soportes de sentadilla o medio rack", recomendado: false, uso: "Ocupan menos que una jaula y sirven igual para sentadilla y press." },
  { id: "bancoPress", grupo: "Estructuras y bancos", nombre: "Banco de press con soporte", recomendado: true, uso: "Press de banca con barra sin necesitar rack." },
  { id: "banco", grupo: "Estructuras y bancos", nombre: "Banco plano", recomendado: false, uso: "Press de banca dentro del rack, o press con mancuernas." },
  { id: "bancoAjustable", grupo: "Estructuras y bancos", nombre: "Banco ajustable o plegable", recomendado: false, uso: "En posición plana sirve como banco plano." },
  { id: "dominadas", grupo: "Estructuras y bancos", nombre: "Estación de dominadas y fondos", recomendado: true, uso: "Dominadas con barra fija multiposición y paralelas." },
  { id: "dominadasPuerta", grupo: "Estructuras y bancos", nombre: "Barra de dominadas de pared o de puerta", recomendado: false, uso: "Dominadas en casa; reemplaza el jalón al pecho." },
  { id: "paralelas", grupo: "Estructuras y bancos", nombre: "Paralelas bajas (parallettes)", recomendado: false, uso: "Remo invertido y trabajo de core." },
  { id: "cajon", grupo: "Estructuras y bancos", nombre: "Cajón pliométrico", recomendado: true, uso: "Saltos al cajón. Sin cajón, saltos largos." },
  { id: "poleas", grupo: "Máquinas y poleas", nombre: "Torre de poleas (crossover)", recomendado: false, uso: "Press Pallof, remo y jalón al pecho." },
  { id: "smith", grupo: "Máquinas y poleas", nombre: "Máquina Smith (multipower)", recomendado: false, uso: "Sentadilla y press guiados si no hay rack o banco de press. Usa discos olímpicos." },
  { id: "bandas", grupo: "Funcional", nombre: "Bandas elásticas (power bands)", recomendado: false, uso: "Remo, press Pallof y dominadas asistidas." },
  { id: "trx", grupo: "Funcional", nombre: "Correas de suspensión (TRX)", recomendado: false, uso: "Remo en suspensión anclado a la puerta o a la barra." },
  { id: "chaleco", grupo: "Funcional", nombre: "Chaleco lastrado", recomendado: false, uso: "Añade carga a dominadas, flexiones y sentadilla búlgara." },
];

export const DISCOS_OLIMPICOS = [25, 20, 15, 10, 5, 2.5, 1.25];
export const DISCOS_FRACCIONALES = [1, 0.75, 0.5, 0.25];
export const DISCOS_ESTANDAR = [20, 15, 10, 5, 2.5, 1.25];
export const MANCUERNAS_LIGERAS = [1, 2, 3, 4, 5];
const rango = (desde: number, hasta: number, paso: number) => Array.from({ length: Math.round((hasta - desde) / paso) + 1 }, (_, i) => desde + i * paso);
/** Rango medio y pesado de caucho/hexagonales, de 2,5 en 2,5 kg. */
export const MANCUERNAS_ESTANDAR = rango(2.5, 30, 2.5);
export const MANCUERNAS_PESADAS = rango(32.5, 50, 2.5);
export const PESAS_RUSAS = [8, 12, 16, 20, 24, 28, 32];
export const MODELOS_SELECTOR: Record<Cargas["selectorModelo"], number[]> = {
  "2-24": rango(2, 24, 2),
  "4-32": rango(4, 32, 2),
  "4-40": rango(4, 40, 2),
};
export const BANDAS: { id: Banda; nombre: string }[] = [
  { id: "ligera", nombre: "Ligera (5–15 kg)" },
  { id: "media", nombre: "Media (15–30 kg)" },
  { id: "fuerte", nombre: "Fuerte (25–45 kg)" },
  { id: "extra", nombre: "Extra fuerte (40–65 kg)" },
];

export const CARGAS_INICIALES: Cargas = {
  barrasOlimpicas: [20, 15],
  discosOlimpicos: DISCOS_OLIMPICOS,
  barraHexKg: 20,
  smithKg: 15,
  barraRectaKg: 8,
  discosEstandar: DISCOS_ESTANDAR,
  mancuernasFijas: [...MANCUERNAS_LIGERAS, ...MANCUERNAS_ESTANDAR],
  armableBarraKg: 2,
  armableKitKg: 30,
  selectorModelo: "4-32",
  pesasRusas: [8, 12, 16],
  bandas: ["ligera", "media", "fuerte"],
  chalecoKg: [10],
};

export const TODO_EL_EQUIPO: Equipo[] = ["barra", "barraHex", "discos", "mancuernas", "pesaRusa", "rack", "bancoPress", "banco", "bancoAjustable", "dominadas", "cajon", "poleas", "smith", "bandas", "trx", "chaleco"];

export const PRESETS_EQUIPO: { nombre: string; equipo: Equipo[]; cargas?: Partial<Cargas> }[] = [
  { nombre: "Gimnasio completo", equipo: TODO_EL_EQUIPO, cargas: { mancuernasFijas: [...MANCUERNAS_LIGERAS, ...MANCUERNAS_ESTANDAR, ...MANCUERNAS_PESADAS.filter((m) => m <= 40)] } },
  { nombre: "Gimnasio de barrio", equipo: ["barra", "discos", "rack", "banco", "dominadas", "mancuernas", "poleas"] },
  {
    nombre: "Gimnasio en casa",
    equipo: ["barraRecta", "discosEstandar", "soportes", "bancoAjustable", "mancuernasArmables", "dominadasPuerta", "bandas", "pesaRusa"],
    cargas: { discosEstandar: [10, 5, 2.5, 1.25], pesasRusas: [12, 16] },
  },
  { nombre: "Mancuernas en casa", equipo: ["mancuernasSelector", "bancoAjustable", "bandas"], cargas: { selectorModelo: "2-24" } },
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

export const kg = (n: number) => `${Math.round(n * 100) / 100}`.replace(".", ",");

export interface Montaje {
  barraKg: number;
  totalKg: number;
  /** Discos por lado, de mayor a menor. */
  porLado: number[];
}

/** Diferencia aceptada con la carga objetivo (total) para preferir un montaje con menos discos. */
export const TOLERANCIA_MONTAJE_KG = 0.5;

function desglosar(lado: number, disponibles: number[]): number[] {
  const porLado: number[] = [];
  for (const d of disponibles) {
    while (lado >= d - 1e-9) { porLado.push(d); lado -= d; }
  }
  return porLado;
}

/**
 * Carga que se puede montar con esa barra y esos discos (se asumen pares suficientes de cada uno), lo más cerca posible
 * del objetivo; dentro de ±0,5 kg se prefiere la que lleva menos discos, que es más fácil de cargar.
 * Nunca baja del peso de la barra sola; con `maxPorLadoKg`, no pasa de ese peso de discos por lado.
 */
export function montarBarra(objetivoKg: number, barraKg: number, discos: number[], maxPorLadoKg = Infinity): Montaje {
  const disponibles = [...new Set(discos)].filter((d) => d > 0).sort((a, b) => b - a);
  if (!disponibles.length || objetivoKg <= barraKg) return { barraKg, totalKg: barraKg, porLado: [] };
  const menor = disponibles[disponibles.length - 1];
  const tope = Math.floor(maxPorLadoKg / menor + 1e-9) * menor;
  const exacto = (objetivoKg - barraKg) / 2;
  const candidatos: { lado: number; discos: number[]; dif: number }[] = [];
  const centro = Math.round(exacto / menor);
  const radio = Math.ceil(TOLERANCIA_MONTAJE_KG / menor) + 1;
  for (let k = Math.max(0, centro - radio); k <= centro + radio; k++) {
    const lado = Math.min(k * menor, tope);
    candidatos.push({ lado, discos: desglosar(lado, disponibles), dif: Math.abs(barraKg + 2 * lado - objetivoKg) });
  }
  const minDif = Math.min(...candidatos.map((x) => x.dif));
  const validos = candidatos.filter((x) => x.dif <= Math.max(minDif, TOLERANCIA_MONTAJE_KG) + 1e-9);
  const mejor = validos.reduce((a, b) => (b.discos.length < a.discos.length || (b.discos.length === a.discos.length && b.dif < a.dif) ? b : a));
  return { barraKg, totalKg: barraKg + 2 * mejor.lado, porLado: mejor.discos };
}

export function textoMontaje(m: Montaje): string {
  return m.porLado.length ? `por lado: ${m.porLado.map(kg).join(" + ")}` : "sin discos";
}

/** Una mancuerna que se puede tener en la mano: su peso y cómo se consigue. */
export interface OpcionMancuerna { kg: number; como: string }

/** Todas las mancuernas disponibles (fijas, de selector y armables con los discos estándar), de menor a mayor. */
export function opcionesMancuerna(equipo: Equipo[], c: Cargas): OpcionMancuerna[] {
  const ops: OpcionMancuerna[] = [];
  if (equipo.includes("mancuernas")) for (const m of c.mancuernasFijas) ops.push({ kg: m, como: `mancuernas de ${kg(m)} kg` });
  if (equipo.includes("mancuernasSelector")) for (const m of MODELOS_SELECTOR[c.selectorModelo]) ops.push({ kg: m, como: `mancuernas de selector en ${kg(m)} kg` });
  if (equipo.includes("mancuernasArmables") && equipo.includes("discosEstandar") && c.discosEstandar.length) {
    const menor = Math.min(...c.discosEstandar);
    // El kit se reparte entre las dos mancuernas: cada una lleva como mucho la mitad, es decir, un cuarto por lado.
    const maxLado = c.armableKitKg / 4;
    for (let lado = 0; lado <= maxLado + 1e-9; lado += menor) {
      const m = montarBarra(c.armableBarraKg + 2 * lado, c.armableBarraKg, c.discosEstandar, maxLado);
      ops.push({ kg: m.totalKg, como: `mancuernas armables de ${kg(m.totalKg)} kg (${textoMontaje(m)})` });
    }
  }
  return ops.sort((a, b) => a.kg - b.kg);
}

/** La mancuerna que existe más cercana al objetivo; `corta` indica que ni la más pesada llega. */
export function elegirMancuerna(objetivoKg: number, equipo: Equipo[], c: Cargas): (OpcionMancuerna & { corta: boolean }) | undefined {
  const ops = opcionesMancuerna(equipo, c);
  if (!ops.length) return undefined;
  const max = ops[ops.length - 1];
  if (objetivoKg > max.kg * 1.08) return { ...max, corta: true };
  const mejor = ops.reduce((m, o) => (Math.abs(o.kg - objetivoKg) < Math.abs(m.kg - objetivoKg) ? o : m), ops[0]);
  return { ...mejor, corta: false };
}

type B = [string, string];
const pctTxt = (pct: number) => `${kg(Math.round(pct * 1000) / 10)}%`;

/** Variantes de cada ejercicio según el equipo disponible. Devuelven [nombre, detalle] como los bloques del plan. */
export function variantes(equipo: Equipo[], c: Cargas, rm: Evaluacion["rm"]) {
  const tiene = (...e: Equipo[]) => e.every((x) => equipo.includes(x));
  const algun = (...e: Equipo[]) => e.some((x) => equipo.includes(x));
  const olimpicos = tiene("discos") ? c.discosOlimpicos : [];
  const estandar = tiene("discosEstandar") ? c.discosEstandar : [];

  /** Barras que se pueden cargar, cada una con sus discos. */
  const barras: { kg: number; discos: number[] }[] = [
    ...(tiene("barra") && olimpicos.length ? c.barrasOlimpicas.map((b) => ({ kg: b, discos: olimpicos })) : []),
    ...(tiene("barraRecta") && estandar.length ? [{ kg: c.barraRectaKg, discos: estandar }] : []),
  ];
  const barra = barras.length > 0;
  const hex = tiene("barraHex") && olimpicos.length > 0;
  const smith = tiene("smith") && olimpicos.length > 0;
  const rack = algun("rack", "soportes");
  const bancoPlano = algun("banco", "bancoAjustable");
  const mancuernas = opcionesMancuerna(equipo, c).length > 0;
  const pesas = tiene("pesaRusa") ? [...c.pesasRusas].sort((a, b) => a - b) : [];
  const pesaMax = pesas[pesas.length - 1];
  const pesaSwing = pesas.length ? pesas.reduce((m, p) => (Math.abs(p - 16) < Math.abs(m - 16) ? p : m)) : 0;
  const chaleco = tiene("chaleco") && c.chalecoKg.length ? Math.max(...c.chalecoKg) : 0;
  const banda = (...preferidas: Banda[]) => {
    const b = tiene("bandas") ? preferidas.find((x) => c.bandas.includes(x)) : undefined;
    return b && BANDAS.find((x) => x.id === b)!.nombre.toLowerCase();
  };

  /** La barra que mejor se acerca a la carga, con su montaje. Con una sola barra no hace falta nombrarla. */
  const conBarra = (rmKg: number, pct: number) => {
    const ms = barras.map((b) => montarBarra(rmKg * pct, b.kg, b.discos));
    const m = ms.reduce((a, b) => (Math.abs(b.totalKg - rmKg * pct) < Math.abs(a.totalKg - rmKg * pct) ? b : a));
    return `${kg(m.totalKg)} kg (barra de ${kg(m.barraKg)} kg; ${textoMontaje(m)})`;
  };
  const conBarraFija = (rmKg: number, pct: number, barraKg: number) => {
    const m = montarBarra(rmKg * pct, barraKg, olimpicos);
    return `${kg(m.totalKg)} kg (barra de ${kg(barraKg)} kg; ${textoMontaje(m)})`;
  };
  /** Series×reps con dos mancuernas; si la más pesada no llega, se compensa con repeticiones y bajada lenta. */
  const conMancuernas = (series: number, reps: number, rmKg: number, pct: number, factor: number) => {
    const m = elegirMancuerna((rmKg * pct * factor) / 2, equipo, c)!;
    if (m.corta) return `${series}×${reps + 3} con 2 ${m.como}, bajando en 3" (te quedan cortas: sumamos repeticiones)`;
    return `${series}×${reps} con 2 ${m.como} (${rir(pct)})`;
  };
  const lastre = chaleco ? ` con el chaleco de ${kg(chaleco)} kg` : "";

  return {
    /** Hay barra cargable: las cargas del plan son exactas. */
    barra,

    sentadilla(series: number, reps: number, pct: number, nota = ""): B {
      const n = nota ? `, ${nota}` : "";
      if (barra && rack) return ["Sentadilla", `${series}×${reps} con ${conBarra(rm.sentadilla, pct)} · ${pctTxt(pct)}${n}`];
      if (smith) return ["Sentadilla en Smith", `${series}×${reps} con ~${conBarraFija(rm.sentadilla, pct, c.smithKg)} (${rir(pct)})`];
      if (barra) return ["Sentadilla frontal", `${series}×${reps} con ~${conBarra(rm.sentadilla, pct * 0.8)}: sube la barra a los hombros con una cargada (${rir(pct)})`];
      if (mancuernas) return ["Sentadilla con mancuernas", conMancuernas(series, reps, rm.sentadilla, pct, FACTOR_MANCUERNAS.sentadilla)];
      if (pesaMax) return ["Sentadilla goblet", `${series}×${reps + 2} con la pesa rusa de ${kg(pesaMax)} kg, bajando en 3"`];
      return ["Sentadilla búlgara", `${series}×${reps + 2} por pierna${lastre || " con peso corporal"}, bajando en 3"`];
    },

    pressBanca(series: number, reps: number, pct: number): B {
      if (barra && (tiene("bancoPress") || (bancoPlano && rack))) {
        return ["Press de banca", `${series}×${reps} con ${conBarra(rm.pressBanca, pct)} · ${pctTxt(pct)}`];
      }
      if (smith && bancoPlano) return ["Press de banca en Smith", `${series}×${reps} con ~${conBarraFija(rm.pressBanca, pct, c.smithKg)} (${rir(pct)})`];
      if (mancuernas) {
        const donde = bancoPlano || tiene("bancoPress") ? "en banco" : "acostado en el suelo";
        return ["Press con mancuernas", `${conMancuernas(series, reps, rm.pressBanca, pct, FACTOR_MANCUERNAS.press)}, ${donde}`];
      }
      if (barra) return ["Press de suelo con barra", `${series}×${reps} acostado en el suelo con ~${conBarra(rm.pressBanca, pct * 0.9)} (${rir(pct)})`];
      const pies = pct >= 0.75 ? "con los pies elevados" : "";
      return ["Flexiones", `${series}× ${[pies, lastre.trim()].filter(Boolean).join(" y ")}${pies || lastre ? ", " : ""}hasta ${rir(pct).replace("que te queden", "dejar")}`];
    },

    pesoMuerto(series: number, reps: number, pct: number): B {
      if (barra) return ["Peso muerto", `${series}×${reps} con ${conBarra(rm.pesoMuerto, pct)} · ${pctTxt(pct)}`];
      if (hex) return ["Peso muerto con barra hexagonal", `${series}×${reps} con ${conBarraFija(rm.pesoMuerto, pct, c.barraHexKg)} · ${pctTxt(pct)} de tu RM`];
      if (mancuernas) return ["Peso muerto con mancuernas", conMancuernas(series, reps, rm.pesoMuerto, pct, FACTOR_MANCUERNAS.pesoMuerto)];
      if (pesaMax) return ["Peso muerto con pesa rusa", `${series}×${reps + 4} con la pesa de ${kg(pesaMax)} kg (${rir(pct)})`];
      return ["Peso muerto a una pierna", `${series}×${reps + 2} por pierna con peso corporal, lento y controlado`];
    },

    remo(series: number, reps: number): B {
      if (barra) return ["Remo con barra", `${series}×${reps}`];
      if (mancuernas) return ["Remo con mancuerna", `${series}×${reps} por brazo`];
      if (tiene("poleas")) return ["Remo en polea", `${series}×${reps}`];
      if (tiene("trx")) return ["Remo en TRX", `${series}×${reps}, más inclinado cuanto más difícil`];
      const b = banda("media", "fuerte", "ligera", "extra");
      if (b) return ["Remo con banda elástica", `${series}×${reps + 4} con la banda ${b.replace(/ \(.*/, "")}`];
      if (tiene("paralelas")) return ["Remo invertido", `${series}×${reps} en las paralelas bajas`];
      return ["Remo invertido", `${series}×${reps} bajo una mesa firme o una barra baja`];
    },

    dominadas(series: number): B {
      if (algun("dominadas", "dominadasPuerta")) {
        const extras = [
          chaleco && `si haces más de 10, ponte el chaleco de ${kg(chaleco)} kg`,
          banda("fuerte", "extra", "media") && `si no llegas a 5, asístete con la banda ${banda("fuerte", "extra", "media")!.replace(/ \(.*/, "")}`,
        ].filter(Boolean);
        return ["Dominadas", `${series}× al máximo${extras.length ? ` (${extras.join("; ")})` : ""}`];
      }
      if (tiene("poleas")) return ["Jalón al pecho en polea", `${series}×8–10 (que te queden 2 repeticiones en reserva)`];
      if (tiene("trx")) return ["Remo en TRX", `${series}× al máximo, con el cuerpo casi horizontal`];
      return ["Remo invertido", `${series}× al máximo ${tiene("paralelas") ? "en las paralelas bajas" : "bajo una mesa firme o una barra baja"}`];
    },

    zancadas(series: number, reps: number): B {
      return ["Zancadas", `${series}×${reps} por pierna${mancuernas ? " con mancuernas" : lastre}`];
    },

    /** Core antirrotación: press Pallof con polea o banda; si no, plancha lateral. */
    core(nombre: string): B {
      if (tiene("poleas")) return [nombre, "3×10 por lado: press Pallof en polea"];
      const b = banda("ligera", "media");
      if (b) return [nombre, `3×10 por lado: press Pallof con la banda ${b.replace(/ \(.*/, "")}`];
      return [nombre, "3×30\" por lado: plancha lateral"];
    },

    /** `tipo`: "Técnica de cargada", "Cargada colgante"…; `esquema`: "5×3"; `nota`: solo aplica con barra. */
    cargada(tipo: string, esquema: string, nota = ""): B {
      const series = esquema.split("×")[0];
      if (barra) return [tipo, nota ? `${esquema}, ${nota}` : esquema];
      if (hex) return ["Salto con barra hexagonal", `${series}×3 con ${conBarraFija(rm.sentadilla, FACTOR_SALTO_HEX, c.barraHexKg)}, salto máximo en cada repetición`];
      if (mancuernas) return ["Cargada con mancuerna", `${esquema} por brazo, mancuerna moderada y rápida`];
      if (pesaSwing) return ["Swing con pesa rusa", `${series}×10 con ${kg(pesaSwing)} kg, explosivo`];
      return ["Saltos verticales", `${series}×5 máximos, recuperando bien entre saltos`];
    },

    /** Nombres de ejercicio para los circuitos (en plural, como se cuentan). */
    thrusters: barra ? "thrusters" : mancuernas ? "thrusters con mancuernas" : pesaMax ? "thrusters con pesa rusa" : "sentadillas con salto",
    swings: pesaSwing ? `swings con pesa rusa de ${kg(pesaSwing)} kg` : mancuernas ? "swings con mancuerna" : "saltos largos",
    goblet: pesaMax || mancuernas ? "sentadillas goblet" : "sentadillas con salto",
    cajon: tiene("cajon") ? "saltos al cajón" : "saltos largos",
    cargadasPotencia: barra ? "cargadas de potencia" : hex ? "saltos con barra hexagonal" : mancuernas ? "cargadas con mancuerna" : pesaSwing ? "swings con pesa rusa" : "burpees",
  };
}

/**
 * Adapta lo guardado por versiones anteriores (barra única, mancuerna más pesada, discos fraccionales como equipo aparte).
 */
export function migrarEquipo(equipo: string[], cargas: Partial<Cargas> & Record<string, unknown>): { equipo: Equipo[]; cargas: Cargas } {
  const validos = new Set<string>(EQUIPOS.map((e) => e.id));
  const c: Cargas = { ...CARGAS_INICIALES, ...cargas };
  const viejo = cargas as { barraKg?: number; discos?: number[]; mancuernasMaxKg?: number; mancuernasLigeras?: boolean; pesaRusaKg?: number };
  if (viejo.barraKg != null && cargas.barrasOlimpicas == null) c.barrasOlimpicas = [viejo.barraKg];
  if (viejo.discos && cargas.discosOlimpicos == null) c.discosOlimpicos = [...viejo.discos, ...(equipo.includes("microdiscos") ? DISCOS_FRACCIONALES : [])];
  if (viejo.mancuernasMaxKg != null && cargas.mancuernasFijas == null) {
    c.mancuernasFijas = [...(viejo.mancuernasLigeras ? MANCUERNAS_LIGERAS : []), ...[...MANCUERNAS_ESTANDAR, ...MANCUERNAS_PESADAS].filter((m) => m <= viejo.mancuernasMaxKg!)];
  }
  if (viejo.pesaRusaKg != null && cargas.pesasRusas == null) c.pesasRusas = [viejo.pesaRusaKg];
  for (const k of ["barraKg", "discos", "mancuernasMaxKg", "mancuernasLigeras", "pesaRusaKg"]) delete (c as unknown as Record<string, unknown>)[k];
  return { equipo: equipo.filter((e) => validos.has(e)) as Equipo[], cargas: c };
}
