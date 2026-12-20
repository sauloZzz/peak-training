import { describe, expect, it } from "vitest";
import { mensajeError } from "./errores";
import { migrarALaNube, RepositorioLocal, type Almacen, type PlanConId, type PlanGuardado } from "./repositorio";

const memoria = (): Almacen & { datos: Map<string, string> } => {
  const datos = new Map<string, string>();
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v), removeItem: (k) => void datos.delete(k) };
};
const plan = (nombre: string): PlanGuardado => ({
  creadoEl: "2026-12-20", inicio: "2026-12-21",
  atleta: { nombre: "Ana", sexo: "F", fechaNacimiento: "2004-01-01", estaturaCm: 165, nivel: "amateur", disciplinaId: "taekwondo", municipio: "05001", ciudad: "Medellín", altitudM: 1471, equipo: [], cargas: {} as PlanGuardado["atleta"]["cargas"] },
  ev: { fecha: "2026-12-20", pesoKg: 57, grasaPct: 18, rm: { sentadilla: 70, pesoMuerto: 90, pressBanca: 40 }, saltoCm: 40, prueba: [{ acciones: 60 }] },
  comp: { nombre, fecha: "2027-03-01", prioridad: "A", formatoId: "torneo", municipio: "11001", ciudad: "Bogotá", altitudM: 2554, categoriaKg: 57, pesaje: "dia_anterior" },
});
const lista = (r: RepositorioLocal) => new Promise<PlanConId[]>((ok) => { const u = r.escucharPlanes(ok); u(); });

describe("planes sin cuenta (este navegador)", () => {
  it("crea, lista del más reciente al más antiguo y elimina", async () => {
    const r = new RepositorioLocal(memoria());
    const a = await r.crearPlan(plan("Abierto"));
    await new Promise((ok) => setTimeout(ok, 5));
    await r.crearPlan(plan("Nacional"));
    expect((await lista(r)).map((p) => p.comp.nombre)).toEqual(["Nacional", "Abierto"]);
    await r.eliminarPlan(a);
    expect((await lista(r)).map((p) => p.comp.nombre)).toEqual(["Nacional"]);
  });
  it("avisa a quien escucha cuando cambia la lista", async () => {
    const r = new RepositorioLocal(memoria());
    const vistos: number[] = [];
    r.escucharPlanes((p) => vistos.push(p.length));
    await r.crearPlan(plan("X"));
    expect(vistos).toEqual([0, 1]);
  });
  it("convierte el plan único de la versión anterior en el primero del feed", async () => {
    const m = memoria();
    m.setItem("planActivo", JSON.stringify({ plan: plan("Viejo") }));
    const r = new RepositorioLocal(m);
    expect((await lista(r)).map((p) => p.comp.nombre)).toEqual(["Viejo"]);
    expect(m.getItem("planActivo")).toBeNull();
  });
});

describe("primer ingreso con cuenta", () => {
  it("sube los planes y el borrador de este navegador si la cuenta está vacía", async () => {
    const local = new RepositorioLocal(memoria());
    const nube = new RepositorioLocal(memoria()); // misma interfaz que la nube
    const p = plan("Local");
    await local.crearPlan(p);
    await local.guardarBorrador({ atleta: p.atleta, ev: p.ev, comp: p.comp, inicio: p.inicio });
    await migrarALaNube(local, nube, []);
    expect((await lista(nube)).map((x) => x.comp.nombre)).toEqual(["Local"]);
    expect((await nube.leerBorrador())?.atleta?.nombre).toBe("Ana");
    expect(await lista(local)).toEqual([]);
  });
  it("no toca nada si la cuenta ya tiene planes", async () => {
    const local = new RepositorioLocal(memoria());
    await local.crearPlan(plan("Local"));
    const nube = new RepositorioLocal(memoria());
    await nube.crearPlan(plan("Nube"));
    await migrarALaNube(local, nube, await lista(nube));
    expect((await lista(nube)).map((x) => x.comp.nombre)).toEqual(["Nube"]);
    expect(await lista(local)).toHaveLength(1);
  });
});

describe("mensajes de error", () => {
  it("traduce los errores de Firebase y tiene uno por defecto", () => {
    expect(mensajeError({ code: "auth/email-already-in-use" })).toMatch(/Ya hay una cuenta/);
    expect(mensajeError({ code: "auth/invalid-credential" })).toBe("Correo o contraseña incorrectos.");
    expect(mensajeError(new Error("x"))).toBe("Algo salió mal. Vuelve a intentar.");
  });
});
