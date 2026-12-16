import { describe, expect, it } from "vitest";
import { estructurarSemanas, generarPlan } from "./plan";
import { CARGAS_INICIALES, elegirMancuerna, migrarEquipo, montarBarra, TODO_EL_EQUIPO, variantes } from "./equipo";
import { avisoEstatura, evaluarPeso } from "./peso";
import { calcularMetricas } from "./evaluacion";
import { avisosAltitud } from "./ambiente";
import { diasEntre, edadDeportiva } from "./fechas";
import { taekwondo } from "../disciplinas/taekwondo";
import { boxeo } from "../disciplinas/boxeo";
import type { Atleta, Competencia, Evaluacion } from "./tipos";

const atleta: Atleta = {
  nombre: "Prueba", sexo: "M", fechaNacimiento: "2005-03-18", estaturaCm: 178, nivel: "competidor",
  disciplinaId: "taekwondo", municipio: "23001", ciudad: "Montería", altitudM: 18, equipo: TODO_EL_EQUIPO, cargas: CARGAS_INICIALES,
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
  municipio: "11001", ciudad: "Bogotá", altitudM: 2640, categoriaKg: 68, pesaje: "dia_anterior",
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

describe("plan desde la fecha de inicio", () => {
  it("reparte adaptación, mesociclos generales y el específico", () => {
    const fases = estructurarSemanas(13).map((s) => s.fase);
    expect(fases).toEqual([
      "adaptacion",
      "general", "general", "general", "descarga",
      "general", "general", "general", "descarga",
      "acumulacion", "intensificacion", "realizacion", "taper",
    ]);
  });

  it("cubre todo el período, empezando el día elegido aunque sea a mitad de semana", () => {
    // Miércoles 16/12/2026 → domingo 28/03/2027
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-03-28" }, taekwondo, "2026-12-16");
    const dias = p.semanas.flatMap((s) => s.dias);
    expect(dias[0].fecha).toBe("2026-12-16");
    expect(dias.at(-1)?.fecha).toBe("2027-03-28");
    expect(dias.find((d) => d.esCompetencia)?.fecha).toBe("2027-03-28");
    expect(p.semanas.slice(-4).map((s) => s.fase)).toEqual(["acumulacion", "intensificacion", "realizacion", "taper"]);
    // no hay días repetidos ni saltos
    for (let i = 1; i < dias.length; i++) expect(diasEntre(dias[i - 1].fecha, dias[i].fecha)).toBe(1);
  });

  it("cada mesociclo general termina con re-evaluación", () => {
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-03-28" }, taekwondo, "2026-12-16");
    const descargas = p.semanas.filter((s) => s.fase === "descarga");
    expect(descargas.length).toBeGreaterThan(0);
    for (const s of descargas) expect(JSON.stringify(s)).toContain("Re-evaluación");
  });

  it("las cargas progresan semana a semana en la preparación general", () => {
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-03-28" }, taekwondo, "2026-12-14");
    const generales = p.semanas.filter((s) => s.fase === "general").slice(0, 3);
    const sentadilla = generales.map((s) => s.dias[0].sesiones[0].bloques[0].detalle);
    expect(sentadilla).toEqual([
      "4×10 con 77,5 kg (barra de 20 kg; por lado: 25 + 2,5 + 1,25) · 65%",
      "4×8 con 85 kg (barra de 20 kg; por lado: 25 + 5 + 2,5) · 70%",
      "4×6 con 90 kg (barra de 20 kg; por lado: 25 + 10) · 75%",
    ]);
  });

  it("las tardes de técnica no se repiten de una semana a la siguiente", () => {
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-03-28" }, taekwondo, "2026-12-14");
    const tardes = (s: (typeof p.semanas)[number]) =>
      s.dias.slice(0, 5).map((d) => d.sesiones.find((x) => x.momento === "PM")?.bloques.map((b) => b.nombre).join(" + "));
    const generales = p.semanas.filter((s) => s.fase === "general");
    for (let i = 1; i < generales.length; i++) {
      tardes(generales[i]).forEach((t, d) => expect(t).not.toBe(tardes(generales[i - 1])[d]));
    }
    // en un mesociclo general se usa todo el banco de fundamentos
    const usados = new Set(generales.slice(0, 3).flatMap((s) => s.dias.flatMap((d) => d.sesiones.flatMap((x) => x.bloques.map((b) => b.nombre)))));
    for (const f of taekwondo.fundamentos ?? []) expect(usados).toContain(f.nombre);
  });

  it("sin fundamentos propios, la preparación general usa el contenido de acumulación", () => {
    const p = generarPlan(atleta, ev, { ...comp, fecha: "2027-03-28" }, { ...taekwondo, fundamentos: undefined }, "2026-12-14");
    const lunes = p.semanas.find((s) => s.fase === "general")!.dias[0].sesiones[1].bloques[0].nombre;
    expect(taekwondo.tecnica.acumulacion.map((d) => d.nombre)).toContain(lunes);
  });

  it("rechaza una competencia anterior a la fecha de inicio", () => {
    expect(() => generarPlan(atleta, ev, comp, taekwondo, "2027-02-10")).toThrow();
  });
});

describe("edad deportiva", () => {
  it("se cuenta por año, no por día de cumpleaños", () => {
    expect(edadDeportiva("2005-03-18", 2026)).toBe(21);
    expect(edadDeportiva("2005-03-18", 2027)).toBe(22);
    expect(edadDeportiva("2005-12-31", 2027)).toBe(22);
  });
  it("sin fecha no hay edad", () => {
    expect(edadDeportiva("", 2027)).toBeNull();
  });
});

describe("equipo disponible", () => {
  const bloques = (equipo: Atleta["equipo"]) =>
    generarPlan({ ...atleta, equipo }, ev, { ...comp, fecha: "2027-03-28" }, taekwondo, "2027-01-04").semanas
      .flatMap((s) => s.dias.flatMap((d) => d.sesiones.flatMap((x) => x.bloques)));

  it("con barra, las cargas salen exactas del RM", () => {
    expect(variantes(TODO_EL_EQUIPO, CARGAS_INICIALES, ev.rm).pesoMuerto(4, 5, 0.75))
      .toEqual(["Peso muerto", "4×5 con 112,5 kg (barra de 20 kg; por lado: 25 + 20 + 1,25) · 75%"]);
  });
  it("sin barra, el peso muerto se hace con mancuernas y una carga aproximada", () => {
    const [nombre, detalle] = variantes(["mancuernas"], CARGAS_INICIALES, ev.rm).pesoMuerto(4, 5, 0.75);
    expect(nombre).toBe("Peso muerto con mancuernas");
    expect(detalle).toMatch(/mancuernas de 30 kg/); // 150 × 75% × 0,7 / 2 ≈ 39, pero la más pesada es de 30
    expect(detalle).toMatch(/te quedan cortas/);
  });
  it("sin rack pero con barra, la sentadilla pasa a frontal", () => {
    expect(variantes(["barra", "discos"], CARGAS_INICIALES, ev.rm).sentadilla(4, 6, 0.75)[0]).toBe("Sentadilla frontal");
    expect(variantes(["barra", "discos", "smith"], CARGAS_INICIALES, ev.rm).sentadilla(4, 6, 0.75)[0]).toBe("Sentadilla en Smith");
  });
  it("sin equipo no aparece ningún ejercicio que lo necesite", () => {
    const texto = bloques([]).filter((b) => b.nombre !== "1RM").map((b) => `${b.nombre} ${b.detalle}`).join(" | ");
    expect(texto).not.toMatch(/mancuerna|pesa rusa|thrusters? |cajón|dominadas|con barra|Press de banca|\d+(\.5)? kg \(/i);
    expect(texto).toMatch(/Sentadilla búlgara/);
    expect(texto).toMatch(/Sentadilla búlgara \+ salto 3×\(5 por pierna/);
  });
  it("monta la barra con los discos que hay", () => {
    expect(montarBarra(92, 20, [25, 20, 15, 10, 5, 2.5, 1.25])).toEqual({ barraKg: 20, totalKg: 92.5, porLado: [25, 10, 1.25] });
    expect(montarBarra(92, 20, [20, 5])).toEqual({ barraKg: 20, totalKg: 90, porLado: [20, 5, 5, 5] });
    expect(montarBarra(91.1, 20, [25, 20, 10, 5, 2.5, 1.25, 1, 0.75, 0.5, 0.25]).totalKg).toBe(91);
    expect(montarBarra(12, 15, [25]).totalKg).toBe(15); // nunca menos que la barra
  });
  it("elige la mancuerna que existe", () => {
    expect(elegirMancuerna(13.9, ["mancuernas"], CARGAS_INICIALES)?.kg).toBe(15);
    expect(elegirMancuerna(3.2, ["mancuernas"], CARGAS_INICIALES)?.kg).toBe(3);
    expect(elegirMancuerna(3.2, ["mancuernas"], { ...CARGAS_INICIALES, mancuernasFijas: [2.5, 5, 7.5] })?.kg).toBe(2.5);
    expect(elegirMancuerna(17, ["mancuernasSelector"], { ...CARGAS_INICIALES, selectorModelo: "2-24" })?.como).toBe("mancuernas de selector en 16 kg");
  });
  it("arma las mancuernas con los discos estándar y el kit que hay", () => {
    const c = { ...CARGAS_INICIALES, armableBarraKg: 2, armableKitKg: 30, discosEstandar: [5, 2.5, 1.25] };
    expect(elegirMancuerna(12, ["mancuernasArmables", "discosEstandar"], c)).toMatchObject({ kg: 12, como: "mancuernas armables de 12 kg (por lado: 5)" });
    // Kit de 30 kg: como mucho 7,5 kg por lado en cada mancuerna → 17 kg
    expect(elegirMancuerna(25, ["mancuernasArmables", "discosEstandar"], c)).toMatchObject({ kg: 17, corta: true });
    expect(elegirMancuerna(12, ["mancuernasArmables"], c)).toBeUndefined(); // sin discos estándar no se arman
  });
  it("con dos barras olímpicas, usa la que mejor se acerca a la carga", () => {
    expect(variantes(["barra", "discos", "rack"], { ...CARGAS_INICIALES, discosOlimpicos: [20, 10, 5] }, ev.rm).sentadilla(3, 5, 0.5)[1]).toMatch(/^3×5 con 60 kg \(barra de 20 kg/);
    expect(variantes(["barra", "discos", "rack"], { ...CARGAS_INICIALES, discosOlimpicos: [20, 10, 5] }, ev.rm).sentadilla(3, 5, 0.46)[1]).toMatch(/^3×5 con 55 kg \(barra de 15 kg/);
  });
  it("migra el equipo guardado por la versión anterior", () => {
    const { equipo, cargas } = migrarEquipo(["barra", "discos", "microdiscos", "mancuernas"], { barraKg: 15, discos: [20, 10], mancuernasMaxKg: 12.5, mancuernasLigeras: false, pesaRusaKg: 16 });
    expect(equipo).toEqual(["barra", "discos", "mancuernas"]);
    expect(cargas.barrasOlimpicas).toEqual([15]);
    expect(cargas.discosOlimpicos).toEqual([20, 10, 1, 0.75, 0.5, 0.25]);
    expect(cargas.mancuernasFijas).toEqual([2.5, 5, 7.5, 10, 12.5]);
    expect(cargas.pesasRusas).toEqual([16]);
    expect("barraKg" in cargas).toBe(false);
  });
  it("con todo el equipo, el plan no cambia de ejercicios", () => {
    expect(bloques(TODO_EL_EQUIPO).some((b) => b.nombre === "Sentadilla")).toBe(true);
  });
});

describe("estatura y categoría", () => {
  it("avisa si la categoría es demasiado ligera para la estatura", () => {
    expect(avisoEstatura({ ...atleta, estaturaCm: 190 }, { ...comp, categoriaKg: 58 }, taekwondo)[0].nivel).toBe("alerta");
  });
  it("orienta la táctica si eres alto o compacto para la categoría", () => {
    expect(avisoEstatura({ ...atleta, estaturaCm: 185 }, { ...comp, categoriaKg: 68 }, taekwondo)[0].mensaje).toMatch(/alto para la categoría/);
    expect(avisoEstatura({ ...atleta, estaturaCm: 165 }, { ...comp, categoriaKg: 68 }, taekwondo)[0].mensaje).toMatch(/compacto/);
  });
  it("sin estatura no hay aviso", () => {
    expect(avisoEstatura({ ...atleta, estaturaCm: 0 }, comp, taekwondo)).toEqual([]);
  });
});
