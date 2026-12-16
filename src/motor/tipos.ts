// Modelo de datos común a todas las disciplinas de combate.
// Lo que cambia entre disciplinas vive en PerfilDisciplina; el resto es igual.

export type Sexo = "M" | "F";
export type Nivel = "principiante" | "amateur" | "competidor";
export type Prioridad = "A" | "B" | "C";
export type TipoPesaje = "dia_anterior" | "mismo_dia";
/** Implementos para el entrenamiento diario (el 1RM se mide aparte, con barra en un gimnasio). */
export type Equipo =
  | "barra" | "barraHex" | "barraRecta" | "discos" | "discosEstandar"
  | "mancuernas" | "mancuernasArmables" | "mancuernasSelector" | "pesaRusa"
  | "rack" | "soportes" | "bancoPress" | "banco" | "bancoAjustable" | "dominadas" | "dominadasPuerta" | "paralelas" | "cajon"
  | "poleas" | "smith" | "bandas" | "trx" | "chaleco";

export type Banda = "ligera" | "media" | "fuerte" | "extra";

/** Pesos concretos del equipo, para calcular cargas que se puedan montar. */
export interface Cargas {
  /** Barras olímpicas disponibles: 20 kg (masculina) y/o 15 kg (femenina o técnica). */
  barrasOlimpicas: number[];
  /** Discos olímpicos (50 mm) disponibles, fraccionales incluidos. */
  discosOlimpicos: number[];
  barraHexKg: number;
  /** Peso de la barra vacía de la Smith (varía según la marca). */
  smithKg: number;
  barraRectaKg: number;
  /** Discos estándar (25–28 mm): barra recta y mancuernas armables. */
  discosEstandar: number[];
  /** Pares de mancuernas fijas disponibles (kg de cada una). */
  mancuernasFijas: number[];
  /** Barra corta de la mancuerna armable, sin discos. */
  armableBarraKg: number;
  /** Total de discos del kit de mancuernas armables. */
  armableKitKg: number;
  selectorModelo: "2-24" | "4-32" | "4-40";
  pesasRusas: number[];
  bandas: Banda[];
  chalecoKg: number[];
}

/** Cómo es un combate en la disciplina (puede variar por formato: amateur/pro). */
export interface EstructuraCombate {
  rounds: number;
  duracionRoundSeg: number;
  descansoSeg: number;
}

/** Formato de evento: torneo (varias peleas en un día) o pelea única (campamento). */
export interface FormatoEvento {
  id: string;
  nombre: string;
  combate: EstructuraCombate;
  combatesPorDia: { min: number; max: number };
  /** Semanas típicas de preparación específica. */
  semanasCampamento: number;
}

/** Prueba de resistencia específica: máximo de acciones en N series. */
export interface PruebaEspecifica {
  nombre: string;
  accion: string; // p. ej. "patadas bandal"
  series: number;
  duracionSerieSeg: number;
  descansoSeg: number;
}

export interface Drill {
  nombre: string;
  descripcion: string;
  /** Contenido propuesto que aún no valida alguien con experiencia en la disciplina. */
  propuesta?: boolean;
}

export interface PerfilDisciplina {
  id: string;
  nombre: string;
  estado: "validado" | "borrador";
  formatos: FormatoEvento[];
  prueba: PruebaEspecifica;
  /** Categorías de peso (límite superior en kg; null = categoría abierta "+"). */
  categorias: Record<Sexo, (number | null)[]>;
  /**
   * Contenido técnico-táctico por fase. Cada lista se recorre en rotación (cambia cada día y cada semana),
   * así que conviene ordenarla alternando enfoques: dos drills seguidos se hacen en la misma tarde.
   */
  tecnica: Record<FaseContenido, Drill[]>;
  /** Fundamentos para adaptación, preparación general y descarga. Si falta, se usa el contenido de acumulación. */
  fundamentos?: Drill[];
  /** Variantes de sparring del sábado por fase. */
  sparring: Record<FaseContenido, Drill>;
  /** Estilos de rival a buscar para la rotación de sparring. */
  estilosRival: string[];
  /** Énfasis físico adicional (p. ej. flexibilidad en TKD). */
  enfasisFisico: string[];
  /** Qué aprovechar según la estatura frente a la categoría de peso. */
  tacticaEstatura: { alto: string; compacto: string };
}

export interface Atleta {
  nombre: string;
  sexo: Sexo;
  /** ISO yyyy-mm-dd ("" si aún no se ha indicado). La edad se cuenta por año: ver `edadDeportiva`. */
  fechaNacimiento: string;
  /** Estatura en cm (0 si aún no se ha indicado). */
  estaturaCm: number;
  nivel: Nivel;
  disciplinaId: string;
  /** Código DANE del municipio donde entrena. `ciudad` y `altitudM` se derivan de él. */
  municipio: string;
  ciudad: string;
  altitudM: number;
  /** Lo que tiene a mano para entrenar a diario. */
  equipo: Equipo[];
  cargas: Cargas;
}

export interface SerieResultado {
  acciones: number;
  /** Pulso al terminar la serie. */
  fcFinal?: number;
  /** Pulso tras el descanso. */
  fcTrasDescanso?: number;
}

export interface Evaluacion {
  fecha: string; // ISO yyyy-mm-dd
  pesoKg: number;
  grasaPct: number;
  rm: { sentadilla: number; pesoMuerto: number; pressBanca: number };
  saltoCm: number;
  prueba: SerieResultado[];
}

export interface Competencia {
  nombre: string;
  fecha: string; // ISO
  prioridad: Prioridad;
  formatoId: string;
  /** Código DANE del municipio de la competencia. `ciudad` y `altitudM` se derivan de él. */
  municipio: string;
  ciudad: string;
  altitudM: number;
  categoriaKg: number | null;
  pesaje: TipoPesaje;
}

/** Fases del mesociclo específico: las disciplinas definen contenido para cada una. */
export type FaseContenido = "acumulacion" | "intensificacion" | "realizacion" | "taper";

/** Todas las fases del macrociclo. Las de preparación general reutilizan contenido de las específicas. */
export type Fase = FaseContenido | "adaptacion" | "general" | "descarga";

export type TipoMesociclo = "adaptacion" | "general" | "especifico";

export interface Bloque {
  nombre: string;
  detalle: string;
}

export interface Sesion {
  momento: "AM" | "PM" | "Día completo";
  titulo: string;
  bloques: Bloque[];
}

export interface Dia {
  fecha: string;
  nombreDia: string;
  sesiones: Sesion[];
  esCompetencia?: boolean;
}

export interface Semana {
  numero: number;
  mesociclo: number;
  tipoMesociclo: TipoMesociclo;
  fase: Fase;
  objetivo: string;
  carga: string;
  dias: Dia[];
}

export type Nivel3 = "ok" | "aviso" | "alerta";

export interface Aviso {
  nivel: Nivel3;
  tema: string;
  mensaje: string;
}

export interface Plan {
  competencia: Competencia;
  inicio: string;
  semanas: Semana[];
  avisos: Aviso[];
  metricas: MetricasEvaluacion;
}

export interface MetricasEvaluacion {
  masaMagraKg: number;
  accionesTotales: number;
  /** (serie 1 − última) / serie 1, en %. Menor es mejor. */
  indiceFatigaPct: number;
  /** Media de pulsaciones recuperadas en el descanso. Mayor es mejor. */
  recuperacionMediaLpm: number | null;
  /** Fuerza relativa: RM sentadilla / peso corporal. */
  sentadillaRelativa: number;
}
