import { describe, expect, it } from "vitest";
import { taekwondo } from "../disciplinas/taekwondo";
import { generarPlan } from "../motor/plan";
import type { Atleta, Competencia, Evaluacion } from "../motor/tipos";
import { EJERCICIOS, ejerciciosEn } from "./catalogo";

const ids = (t: string) => ejerciciosEn(t).map((e) => e.id);

describe("ejercicios en el texto del plan", () => {
  it("reconoce los ejercicios en el orden en que aparecen", () => {
    expect(ids("Circuito 5 vueltas: 10 thrusters, 10 burpees, 15 swings con pesa rusa, 200 m de carrera")).toEqual(["thruster", "burpee", "swing", "carrera"]);
  });
  it("no confunde variantes de sentadilla", () => {
    expect(ids("Sentadilla 4×6")).toEqual(["sentadilla"]);
    expect(ids("10 sentadillas goblet")).toEqual(["sentadilla-goblet"]);
    expect(ids("15 sentadillas con salto")).toEqual(["salto-vertical"]);
    expect(ids("Saltos al cajón 4×5")).toEqual(["salto-cajon"]);
  });
  it("reconoce las patadas de taekwondo", () => {
    expect(ids("Bandal, dollyo, naeryo y dwit chagi")).toEqual(["bandal", "dollyo", "naeryo", "dwit"]);
  });
  it("cada ejercicio tiene pasos, errores y al menos dos poses", () => {
    for (const e of EJERCICIOS) {
      expect(e.pasos.length, e.id).toBeGreaterThan(1);
      expect(e.errores.length, e.id).toBeGreaterThan(0);
      expect(e.animacion.poses.length, e.id).toBeGreaterThan(1);
    }
  });
  it("casi todos los bloques de gimnasio de un plan tienen vista previa", () => {
    const atleta: Atleta = { nombre: "", sexo: "M", fechaNacimiento: "2005-03-18", nivel: "competidor", disciplinaId: "taekwondo", municipio: "23001", ciudad: "Montería", altitudM: 16 };
    const ev: Evaluacion = { fecha: "2027-01-04", pesoKg: 70, grasaPct: 12, rm: { sentadilla: 100, pesoMuerto: 120, pressBanca: 70 }, saltoCm: 50, prueba: [{ acciones: 60 }, { acciones: 55 }, { acciones: 50 }] };
    const comp: Competencia = { nombre: "", fecha: "2027-06-27", prioridad: "A", formatoId: "torneo", municipio: "11001", ciudad: "Bogotá", altitudM: 2554, categoriaKg: 68, pesaje: "dia_anterior" };
    const plan = generarPlan(atleta, ev, comp, taekwondo, "2027-01-04");
    const am = plan.semanas.flatMap((s) => s.dias.flatMap((d) => d.sesiones.filter((x) => x.momento === "AM").flatMap((x) => x.bloques)));
    const sin = am.filter((b) => ejerciciosEn(`${b.nombre} ${b.detalle}`).length === 0).map((b) => b.nombre);
    expect(sin.length / am.length).toBeLessThan(0.1);
  });
});
