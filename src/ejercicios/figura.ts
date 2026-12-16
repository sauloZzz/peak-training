// Figura de palitos en vista lateral (mirando a la derecha) para animar los ejercicios.
// Ángulos en grados. Extremidades: 0 = hacia abajo, positivo = hacia delante (derecha).
// Tronco: 0 = vertical, positivo = inclinado hacia delante.

export interface Pose {
  /** Tronco. */
  t: number;
  /** Brazo cercano y lejano: [brazo, antebrazo relativo al brazo]. */
  bc: [number, number];
  bl: [number, number];
  /** Pierna cercana y lejana: [muslo, pierna relativa al muslo]. */
  pc: [number, number];
  pl: [number, number];
  /** Posición horizontal de la cadera (0–100). */
  x?: number;
  /** Altura de la cadera fija (si no, los pies se apoyan en el suelo). */
  y?: number;
  /** Elevación sobre el suelo (saltos). */
  sube?: number;
}

export type Carga = "barraEspalda" | "barraManos" | "mancuernas" | "pesa";
export type Escena = "banco" | "cajon" | "barraFija" | "paleta" | "paletaAlta" | "saco" | "cable" | "escalon" | "mesa";

export interface Animacion {
  poses: Pose[];
  /** Duración de cada transición, en ms. */
  ms?: number;
  carga?: Carga;
  escena?: Escena[];
}

export const SUELO = 92;
export const L = { tronco: 22, cuello: 6, cabeza: 5, brazo: 11, antebrazo: 11, muslo: 16, pierna: 16, pie: 4.5 };

type P = [number, number];
const rad = (g: number) => (g * Math.PI) / 180;
const abajo = (o: P, ang: number, largo: number): P => [o[0] + Math.sin(rad(ang)) * largo, o[1] + Math.cos(rad(ang)) * largo];
const arriba = (o: P, ang: number, largo: number): P => [o[0] + Math.sin(rad(ang)) * largo, o[1] - Math.cos(rad(ang)) * largo];

export interface Esqueleto {
  cadera: P; hombro: P; cabeza: P;
  bc: [P, P]; bl: [P, P];
  pc: [P, P, P]; pl: [P, P, P];
}

export function esqueleto(p: Pose): Esqueleto {
  const pierna = (c: P, [m, r]: [number, number]): [P, P, P] => {
    const rodilla = abajo(c, m, L.muslo);
    const tobillo = abajo(rodilla, m + r, L.pierna);
    // El pie queda casi horizontal, apuntando hacia delante salvo que la pierna esté muy levantada.
    const pie: P = abajo(tobillo, m + r + 90 - Math.min(Math.max(m + r, -40), 40) * 0.5, L.pie);
    return [rodilla, tobillo, pie];
  };
  // Primero con la cadera en el origen, para calcular dónde queda el suelo.
  const base = (c: P) => {
    const hombro = arriba(c, p.t, L.tronco);
    const brazo = ([b, a]: [number, number]): [P, P] => {
      const codo = abajo(hombro, b, L.brazo);
      return [codo, abajo(codo, b + a, L.antebrazo)];
    };
    return {
      cadera: c, hombro, cabeza: arriba(hombro, p.t * 0.8, L.cuello),
      bc: brazo(p.bc), bl: brazo(p.bl), pc: pierna(c, p.pc), pl: pierna(c, p.pl),
    };
  };
  const x = p.x ?? 50;
  if (p.y != null) return base([x, p.y]);
  const e = base([0, 0]);
  const bajo = Math.max(e.pc[1][1], e.pc[2][1], e.pl[1][1], e.pl[2][1]);
  return base([x, SUELO - bajo - (p.sube ?? 0)]);
}

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const par = (a: [number, number], b: [number, number], k: number): [number, number] => [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k)];

/** Interpola entre dos poses (k de 0 a 1). Mezcla los esqueletos para que la altura de la cadera también se suavice. */
export function interpolar(a: Pose, b: Pose, k: number): Pose {
  const y = a.y != null && b.y != null ? mezcla(a.y, b.y, k) : undefined;
  return {
    t: mezcla(a.t, b.t, k), bc: par(a.bc, b.bc, k), bl: par(a.bl, b.bl, k), pc: par(a.pc, b.pc, k), pl: par(a.pl, b.pl, k),
    x: mezcla(a.x ?? 50, b.x ?? 50, k), y, sube: mezcla(a.sube ?? 0, b.sube ?? 0, k),
  };
}

export const suave = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
