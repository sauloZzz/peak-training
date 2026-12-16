import { useMemo, useState } from "react";
import { obtenerDisciplina } from "../disciplinas";
import { CARGAS_INICIALES, migrarEquipo, TODO_EL_EQUIPO } from "../motor/equipo";
import { hoyIso, sumarDias } from "../motor/fechas";
import { generarPlan } from "../motor/plan";
import type { Atleta, Competencia, Evaluacion, Plan } from "../motor/tipos";
import { municipio, municipioPorNombre } from "../ubicacion";
import { usePersistente } from "./almacen";
import { Bienvenida } from "./Bienvenida";
import { Configuracion } from "./Configuracion";
import { Icono, type NombreIcono } from "./iconos";
import { Inicio } from "./Inicio";
import { LogoPeak } from "./Logo";
import { lugar } from "./lugar";
import { MiPerfil, type PlanGuardado } from "./MiPerfil";
import { VistaPlan } from "./VistaPlan";

const ATLETA_INICIAL: Atleta = {
  nombre: "", sexo: "M", fechaNacimiento: "", estaturaCm: 0, nivel: "competidor",
  disciplinaId: "taekwondo", municipio: "23001", ciudad: "Montería", altitudM: municipio("23001")!.altitudM,
  equipo: TODO_EL_EQUIPO, cargas: CARGAS_INICIALES,
};

const EVAL_INICIAL: Evaluacion = {
  fecha: hoyIso(), pesoKg: 70, grasaPct: 12,
  rm: { sentadilla: 100, pesoMuerto: 120, pressBanca: 70 },
  saltoCm: 50,
  prueba: [{ acciones: 0 }, { acciones: 0 }, { acciones: 0 }],
};

const COMP_INICIAL: Competencia = {
  nombre: "", fecha: sumarDias(hoyIso(), 28), prioridad: "A", formatoId: "torneo",
  municipio: "11001", ciudad: "Bogotá", altitudM: municipio("11001")!.altitudM, categoriaKg: 68, pesaje: "dia_anterior",
};

/**
 * Datos guardados por versiones anteriores: tenían la ciudad escrita a mano y la edad en años.
 * Se busca el municipio por nombre y se recalcula la altitud con la tabla de municipios.
 */
function migrarLugar<T extends { municipio: string; ciudad: string }>(v: T): T {
  // Si el código no corresponde a la ciudad guardada, el código vino de los valores por defecto: manda la ciudad.
  const porCodigo = municipio(v.municipio);
  const m = porCodigo && lugar(porCodigo).ciudad === v.ciudad ? porCodigo : municipioPorNombre(v.ciudad) ?? porCodigo;
  return m ? { ...v, ...lugar(m) } : v;
}
function migrarAtleta(v: Atleta & { edad?: number }): Atleta {
  const { edad: _, ...resto } = v;
  return { ...migrarLugar(resto), ...migrarEquipo(resto.equipo, resto.cargas as Atleta["cargas"] & Record<string, unknown>) };
}

const SECCIONES = ["Inicio", "Programa", "Perfil"] as const;
type Seccion = (typeof SECCIONES)[number];
const ICONO: Record<Seccion, NombreIcono> = { Inicio: "inicio", Programa: "plan", Perfil: "perfil" };

export function App() {
  // Borrador: lo que se llena en el asistente. Se conserva al eliminar un plan para corregir solo lo necesario.
  const [atleta, setAtleta] = usePersistente("atleta", ATLETA_INICIAL, migrarAtleta);
  const [ev, setEvGuardada] = usePersistente("evaluacion", EVAL_INICIAL);
  const [comp, setComp] = usePersistente("competencia", COMP_INICIAL, migrarLugar);
  const [calendario, setCalendario] = usePersistente("calendario", { inicio: hoyIso() });
  // Plan creado: una copia fija de los datos. Mientras exista, nada de esto se puede editar.
  const [guardado, setGuardado] = usePersistente<{ plan: PlanGuardado | null }>("planActivo", { plan: null });
  const activo = guardado.plan;

  const [seccion, setSeccion] = useState<Seccion>("Inicio");
  /** Día que abre la vista de programa (desde Inicio); cambia la clave para que la vista empiece ahí. */
  const [diaPrograma, setDiaPrograma] = useState<{ fecha?: string; n: number }>({ n: 0 });

  // La evaluación lleva la fecha del día en que se registran los resultados.
  const setEv = (v: Evaluacion) => setEvGuardada({ ...v, fecha: hoyIso() });

  const borrador = useMemo((): { plan?: Plan; error?: string } => {
    try { return { plan: generarPlan(atleta, ev, comp, obtenerDisciplina(atleta.disciplinaId), calendario.inicio) }; }
    catch (e) { return { error: (e as Error).message }; }
  }, [atleta, ev, comp, calendario.inicio]);

  const plan = useMemo(() => {
    if (!activo) return undefined;
    try {
      const a = migrarAtleta(activo.atleta);
      return generarPlan(a, activo.ev, activo.comp, obtenerDisciplina(a.disciplinaId), activo.inicio);
    } catch { return undefined; }
  }, [activo]);

  const ir = (s: Seccion) => { setSeccion(s); window.scrollTo({ top: 0 }); };
  const abrirDia = (fecha?: string) => { setDiaPrograma((d) => ({ fecha, n: d.n + 1 })); ir("Programa"); };
  const crear = () => {
    setGuardado({ plan: { creadoEl: hoyIso(), atleta, ev, comp, inicio: calendario.inicio } });
    setSeccion("Inicio");
    window.scrollTo({ top: 0 });
  };
  const eliminar = () => { setGuardado({ plan: null }); window.scrollTo({ top: 0 }); };

  if (!activo || !plan) {
    return (
      <div className="app sin-nav">
        <Bienvenida />
        <header className="barra">
          <LogoPeak className="logo-barra" />
          <h1 className="entrar">Crea tu plan</h1>
          <p className="ayuda">Cuatro pasos y el motor arma tu preparación completa hasta la competencia.</p>
        </header>
        <Configuracion
          atleta={atleta} setAtleta={setAtleta} ev={ev} setEv={setEv} comp={comp} setComp={setComp}
          inicio={calendario.inicio} setInicio={(inicio) => setCalendario({ inicio })}
          error={borrador.error} onCrear={crear}
        />
      </div>
    );
  }

  const nombre = activo.atleta.nombre.split(" ")[0];
  return (
    <div className="app">
      <Bienvenida />
      {seccion !== "Inicio" && (
        <header className="barra">
          <LogoPeak className="logo-barra" />
          <h1 key={seccion} className="entrar">{seccion === "Programa" ? (nombre ? `Vamos, ${nombre}` : "Tu programa") : "Perfil"}</h1>
        </header>
      )}
      <nav className="navegacion tres" aria-label="Secciones">
        {SECCIONES.map((s) => (
          <button key={s} className={s === seccion ? "activo" : ""} aria-current={s === seccion ? "page" : undefined} onClick={() => (s === "Programa" ? abrirDia() : ir(s))}>
            <span className="nav-icono"><Icono nombre={ICONO[s]} /></span>
            <span>{s}</span>
          </button>
        ))}
      </nav>

      <main key={seccion} className="vista">
        {seccion === "Inicio" && <Inicio plan={plan} disciplinaId={activo.atleta.disciplinaId} onAbrirDia={abrirDia} />}
        {seccion === "Programa" && <VistaPlan key={diaPrograma.n} plan={plan} fechaInicial={diaPrograma.fecha} />}
        {seccion === "Perfil" && <MiPerfil guardado={activo} onEliminar={eliminar} />}
      </main>
    </div>
  );
}

