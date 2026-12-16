// Fechas como texto ISO (yyyy-mm-dd), calculadas en UTC para evitar saltos por zona horaria.

const DIA_MS = 86_400_000;
const NOMBRES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function aFecha(iso: string): Date {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

export function aIso(f: Date): string {
  return f.toISOString().slice(0, 10);
}

export function sumarDias(iso: string, dias: number): string {
  return aIso(new Date(aFecha(iso).getTime() + dias * DIA_MS));
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / DIA_MS);
}

/** Lunes de la semana que contiene la fecha. */
export function lunesDe(iso: string): string {
  const dia = aFecha(iso).getUTCDay(); // 0 = domingo
  return sumarDias(iso, dia === 0 ? -6 : 1 - dia);
}

/** 0 = lunes … 6 = domingo */
export function indiceDiaSemana(iso: string): number {
  return (aFecha(iso).getUTCDay() + 6) % 7;
}

export function nombreDia(iso: string): string {
  return NOMBRES[aFecha(iso).getUTCDay()];
}

export function hoyIso(): string {
  const h = new Date();
  return aIso(new Date(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())));
}

/** dd/mm/aaaa para mostrar al usuario. */
export function fechaLegible(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/**
 * Edad deportiva: la que se cumple en el año indicado, sin importar el día del cumpleaños.
 * Quien nació el 18/03/2005 tiene 22 años durante todo 2027. Así se asignan las categorías de edad en competencia.
 */
export function edadDeportiva(fechaNacimiento: string, anio: number): number | null {
  const nacido = Number(fechaNacimiento.slice(0, 4));
  if (!fechaNacimiento || !Number.isFinite(nacido) || nacido <= 0) return null;
  return anio - nacido;
}
