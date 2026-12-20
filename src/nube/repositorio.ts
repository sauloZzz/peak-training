import { collection, deleteDoc, doc, getDoc, onSnapshot, orderBy, query, setDoc, type Firestore } from "firebase/firestore";
import type { Atleta, Competencia, Evaluacion } from "../motor/tipos";

// Dónde viven los datos del usuario: su borrador (lo que llena en el asistente, para no repetirlo) y sus planes.
// En la nube: usuarios/{uid} (borrador) y usuarios/{uid}/planes/{id}. Sin cuenta: localStorage de este navegador.

/** Lo que se llena en el asistente. */
export interface Borrador {
  atleta: Atleta;
  ev: Evaluacion;
  comp: Competencia;
  inicio: string;
}

/** Un plan creado: copia fija de los datos con los que se generó. */
export interface PlanGuardado extends Borrador {
  /** Día en que se creó el plan. */
  creadoEl: string;
}

export interface PlanConId extends PlanGuardado {
  id: string;
}

export interface Repositorio {
  leerBorrador(): Promise<Partial<Borrador> | null>;
  guardarBorrador(b: Borrador): Promise<void>;
  /** Avisa cada vez que cambia la lista de planes (más recientes primero). Devuelve la función para dejar de escuchar. */
  escucharPlanes(cb: (planes: PlanConId[]) => void): () => void;
  crearPlan(p: PlanGuardado): Promise<string>;
  eliminarPlan(id: string): Promise<void>;
}

const nuevoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const ordenar = (ps: PlanConId[]) => [...ps].sort((a, b) => (a.id < b.id ? 1 : -1));

// --- Sin cuenta: este navegador ------------------------------------------------------------------

/** Lo mínimo de localStorage que se usa (inyectable para las pruebas). */
export interface Almacen {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export class RepositorioLocal implements Repositorio {
  private oyentes = new Set<(p: PlanConId[]) => void>();
  constructor(private almacen: Almacen | undefined = typeof localStorage !== "undefined" ? localStorage : undefined) {}

  private leer<T>(clave: string): T | null {
    try { const v = this.almacen?.getItem(clave); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
  }
  private escribir(clave: string, v: unknown) {
    try { this.almacen?.setItem(clave, JSON.stringify(v)); } catch { /* sin almacenamiento disponible */ }
  }

  private planes(): PlanConId[] {
    const lista = this.leer<PlanConId[]>("planes") ?? [];
    // Versión anterior: un solo plan en "planActivo".
    const viejo = this.leer<{ plan: PlanGuardado | null }>("planActivo");
    if (viejo?.plan) {
      lista.push({ ...viejo.plan, id: nuevoId() });
      this.escribir("planes", lista);
      try { this.almacen?.removeItem("planActivo"); } catch { /* nada */ }
    }
    return ordenar(lista);
  }
  private avisar() { const p = this.planes(); this.oyentes.forEach((cb) => cb(p)); }

  async leerBorrador(): Promise<Partial<Borrador> | null> {
    const b: Partial<Borrador> = {};
    const atleta = this.leer<Atleta>("atleta"); if (atleta) b.atleta = atleta;
    const ev = this.leer<Evaluacion>("evaluacion"); if (ev) b.ev = ev;
    const comp = this.leer<Competencia>("competencia"); if (comp) b.comp = comp;
    const cal = this.leer<{ inicio: string }>("calendario"); if (cal?.inicio) b.inicio = cal.inicio;
    return Object.keys(b).length ? b : null;
  }
  async guardarBorrador(b: Borrador) {
    this.escribir("atleta", b.atleta); this.escribir("evaluacion", b.ev);
    this.escribir("competencia", b.comp); this.escribir("calendario", { inicio: b.inicio });
  }
  escucharPlanes(cb: (p: PlanConId[]) => void) {
    this.oyentes.add(cb); cb(this.planes());
    return () => { this.oyentes.delete(cb); };
  }
  async crearPlan(p: PlanGuardado) {
    const id = nuevoId();
    this.escribir("planes", [...this.planes(), { ...p, id }]); this.avisar();
    return id;
  }
  async eliminarPlan(id: string) {
    this.escribir("planes", this.planes().filter((p) => p.id !== id)); this.avisar();
  }
}

// --- Con cuenta: Firestore -------------------------------------------------------------------------

/** Firestore no guarda `undefined`; JSON lo quita y deja el objeto plano. */
const plano = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export class RepositorioNube implements Repositorio {
  constructor(private db: Firestore, private uid: string) {}
  private usuario() { return doc(this.db, "usuarios", this.uid); }
  private planesCol() { return collection(this.db, "usuarios", this.uid, "planes"); }

  async leerBorrador() {
    const s = await getDoc(this.usuario());
    return (s.exists() ? (s.data().borrador as Partial<Borrador>) : null) ?? null;
  }
  async guardarBorrador(b: Borrador) {
    await setDoc(this.usuario(), { borrador: plano(b), actualizado: new Date().toISOString() }, { merge: true });
  }
  escucharPlanes(cb: (p: PlanConId[]) => void) {
    return onSnapshot(query(this.planesCol(), orderBy("creadoEn", "desc")), (s) =>
      cb(s.docs.map((d) => ({ ...(d.data().plan as PlanGuardado), id: d.id }))));
  }
  async crearPlan(p: PlanGuardado) {
    const id = nuevoId();
    await setDoc(doc(this.planesCol(), id), { plan: plano(p), creadoEn: new Date().toISOString(), disciplinaId: p.atleta.disciplinaId });
    return id;
  }
  async eliminarPlan(id: string) {
    await deleteDoc(doc(this.planesCol(), id));
  }
}

/**
 * Primer ingreso con cuenta: si en este navegador había datos de antes (sin cuenta) y la cuenta está vacía,
 * se suben para no perderlos. Después se borran de aquí para no volver a subirlos.
 */
export async function migrarALaNube(local: RepositorioLocal, nube: Repositorio, planesNube: PlanConId[]): Promise<void> {
  const borrador = await local.leerBorrador();
  if (borrador && !(await nube.leerBorrador()) && borrador.atleta && borrador.ev && borrador.comp && borrador.inicio) {
    await nube.guardarBorrador(borrador as Borrador);
  }
  if (planesNube.length) return;
  const planesLocales = await new Promise<PlanConId[]>((r) => { const u = local.escucharPlanes((p) => { r(p); }); u(); });
  for (const { id: _, ...p } of planesLocales.reverse()) await nube.crearPlan(p);
  for (const p of planesLocales) await local.eliminarPlan(p.id);
}
