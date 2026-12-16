import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "./catalogo";
import { MEDIOS } from "./medios";

/** Archivos que hay de verdad en public/ejercicios (Vite los lista sin cargarlos). */
const archivos = new Set(Object.keys(import.meta.glob("/public/ejercicios/**/*")).map((r) => r.replace("/public/ejercicios/", "")));

describe("fotos y videos de los ejercicios", () => {
  it("cada archivo listado existe en public/ejercicios", () => {
    for (const [id, m] of Object.entries(MEDIOS)) {
      for (const f of [...(m.fotos ?? []), ...(m.video ? [m.video] : [])]) {
        expect(archivos.has(f), `${id}: ${f}`).toBe(true);
      }
    }
  });
  it("solo hay material para ejercicios del catálogo, y siempre con crédito", () => {
    const ids = new Set(EJERCICIOS.map((e) => e.id));
    for (const [id, m] of Object.entries(MEDIOS)) {
      expect(ids.has(id), id).toBe(true);
      expect(m.credito.length, id).toBeGreaterThan(5);
    }
  });
  it("la técnica de taekwondo sigue con figuras animadas", () => {
    for (const e of EJERCICIOS.filter((x) => x.categoria === "Técnica")) expect(MEDIOS[e.id], e.id).toBeUndefined();
  });
});
