import { describe, expect, it } from "vitest";
import { generarPlan } from "./plan";
import { evaluarPeso } from "./peso";
import { calcularMetricas } from "./evaluacion";
import { avisosAltitud } from "./ambiente";
import { diasEntre } from "./fechas";
import { taekwondo } from "../disciplinas/taekwondo";
import { boxeo } from "../disciplinas/boxeo";
import type { Atleta, Competencia, Evaluacion } from "./tipos";

const atleta: Atleta = {
  nombre: "Prueba", sexo: "M", edad: 22, nivel: "competidor",
  disciplinaId: "taekwondo", ciudad: "Montería", altitudM: 18,
};

const ev: Evaluacion = {
  fecha: "2027-01-04", pesoKg: 70, grasaPct: 12,
  rm: { sentadilla: 120, pesoMuerto: 150, pressBanca: 80 },
  saltoCm: 55,
  prueba: [
    { acciones: 80, fcFinal: 185, fcTrasDescanso: 140 },
    { acciones: 72, fcFinal: 188, fcTrasDescanso: 148 },
    { acciones: 64, fcFinal: 190, fcTrasDescanso: 152 },
  ],
};

const comp: Competencia = {
  nombre: "Abierto de Bogotá", fecha: "2027-01-31", prioridad: "A", formatoId: "torneo",
  ciudad: "Bogotá", altitudM: 2640, categoriaKg: 68, pesaje: "dia_anterior",
};

describe("métricas", () => {
  it("calcula índice de fatiga y recuperación", () => {
    const m = calcularMetricas(ev);
    expect(m.accionesTotales).toBe(216);
    expect(m.indiceFatigaPct).toBe(20);
    expect(m.recuperacionMediaLpm).toBe(41);
    expect(m.masaMagraKg).toBe(61.6);
  });
});

describe("peso", () => {
  it("1 kg en ~4 semanas es cómodo", () => {
    expect(evaluarPeso(atleta, { ...ev, pesoKg: 69 }, comp, "2027-01-04").aviso.nivel).toBe("ok");
  });
  it("2 kg en ~4 semanas es exigente pero alcanzable", () => {
    expect(evaluarPeso(atleta, ev, comp, "2027-01-04").aviso.nivel).toBe("aviso");
  });
  it("bajar 6 kg en 2 semanas es una alerta", () => {
    const r = evaluarPeso(atleta, ev, { ...comp, categoriaKg: 63 }, "2027-01-16");
    expect(r.aviso.nivel).toBe("alerta");
  });
  it("una categoría bajo el peso mínimo saludable es alerta", () => {
    const r = evaluarPeso(atleta, ev, { ...comp, categoriaKg: 58, fecha: "2027-12-01" }, "2027-01-04");
    expect(r.aviso.nivel).toBe("alerta");
    expect(r.aviso.mensaje).toContain("peso mínimo saludable");
  });
});

describe("altitud", () => {
  it("Montería → Bogotá da alerta con el consejo de llegada", () => {
    const [a] = avisosAltitud(atleta, comp);
    expect(a.nivel).toBe("alerta");
    expect(a.mensaje).toContain("24 h");
  });
});

describe("plan", () => {
  it("arma 4 semanas con las fases en orden y termina en la competencia", () => {
    const p = generarPlan(atleta, ev, comp, taekwondo, "2027-01-04");
    expect(p.semanas.map((s) => s.fase)).toEqual(["acumulacion", "intensificacion", "realizacion", "taper"]);
    const dias = p.semanas.flatMap((s) => s.dias);
    expect(dias.find((d) => d.esCompetencia)?.fecha).toBe("2027-01-31");
  });

  it("calcula cargas desde el RM", () => {
    const p = generarPlan(atleta, ev, comp, taekwondo, "2027-01-04");
    const lunes = p.semanas[0].dias[0].sesiones[0];
    expect(lunes.bloques[0].detalle).toContain("90 kg"); // 75% de 120
  });

  it("no pone sparring duro a menos de 5 días de competir", () => {
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-01-27" }, taekwondo, "2027-01-04");
    for (const d of p.semanas.flatMap((s) => s.dias)) {
      const faltan = diasEntre(d.fecha, "2027-01-27");
      if (faltan >= 0 && faltan < 5) {
        const texto = JSON.stringify(d.sesiones).toLowerCase();
        expect(texto).not.toContain("rotación");
        expect(texto).not.toContain("sparring continuo");
      }
    }
  });

  it("incluye simulación de torneo en realización para taekwondo", () => {
    const p = generarPlan(atleta, ev, comp, taekwondo, "2027-01-04");
    expect(JSON.stringify(p.semanas[2])).toContain("Simulación de torneo");
  });

  it("comprime el mesociclo si faltan pocas semanas", () => {
    const p = generarPlan(atleta, ev, comp, taekwondo, "2027-01-20");
    expect(p.semanas.map((s) => s.fase)).toEqual(["realizacion", "taper"]);
  });

  it("funciona igual con otra disciplina (boxeo)", () => {
    const p = generarPlan(
      { ...atleta, disciplinaId: "boxeo" }, ev,
      { ...comp, formatoId: "torneo-amateur", categoriaKg: 70 }, boxeo, "2027-01-04",
    );
    expect(p.semanas).toHaveLength(4);
    expect(JSON.stringify(p)).toContain("Simulación de combate");
    expect(p.avisos.some((a) => a.tema === "Disciplina")).toBe(true);
  });
});
