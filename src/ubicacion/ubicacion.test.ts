import { describe, expect, it } from "vitest";
import { LISTA_DEPARTAMENTOS, municipio, municipioMasCercano, municipioPorNombre, municipiosDe } from ".";

describe("ubicación en Colombia", () => {
  it("tiene los 33 departamentos (incluido Bogotá, D.C.)", () => {
    expect(LISTA_DEPARTAMENTOS).toHaveLength(33);
  });
  it("lista los municipios de un departamento con su altitud", () => {
    const cordoba = municipiosDe("23");
    expect(cordoba.map((m) => m.nombre)).toContain("Montería");
    expect(municipio("23001")?.altitudM).toBeLessThan(100);
    expect(municipio("15001")?.altitudM).toBeGreaterThan(2500); // Tunja
  });
  it("encuentra el municipio más cercano a unas coordenadas", () => {
    expect(municipioMasCercano(4.61, -74.08).nombre).toBe("Bogotá, D.C.");
    expect(municipioMasCercano(6.25, -75.57).nombre).toBe("Medellín");
  });
  it("busca por nombre sin importar tildes", () => {
    expect(municipioPorNombre("monteria")?.codigo).toBe("23001");
    expect(municipioPorNombre("Bogotá")?.codigo).toBe("11001");
  });
});
