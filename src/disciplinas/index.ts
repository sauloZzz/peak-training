import type { PerfilDisciplina } from "../motor/tipos";
import { taekwondo } from "./taekwondo";
import { boxeo } from "./boxeo";

export const disciplinas: PerfilDisciplina[] = [taekwondo, boxeo];

export function obtenerDisciplina(id: string): PerfilDisciplina {
  const d = disciplinas.find((x) => x.id === id);
  if (!d) throw new Error(`Disciplina desconocida: ${id}`);
  return d;
}
