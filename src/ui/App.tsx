import { useEffect, useMemo, useRef, useState } from "react";
import { obtenerDisciplina } from "../disciplinas";
import { CARGAS_INICIALES, migrarEquipo, TODO_EL_EQUIPO } from "../motor/equipo";
import { hoyIso, sumarDias } from "../motor/fechas";
import { generarPlan } from "../motor/plan";
import type { Atleta, Competencia, Evaluacion, Plan } from "../motor/tipos";
import { NUBE_DISPONIBLE } from "../nube/config";
import { obtenerDb } from "../nube/firebase";
import { migrarALaNube, RepositorioLocal, RepositorioNube, type Borrador, type PlanConId, type Repositorio } from "../nube/repositorio";
import { cerrarSesion, useSesion, verificado } from "../nube/sesion";
import { municipio, municipioPorNombre } from "../ubicacion";
import { Acceso, VerificarCorreo } from "./Acceso";
import { Bienvenida } from "./Bienvenida";
import { Configuracion } from "./Configuracion";
import { Icono, type NombreIcono } from "./iconos";
import { Inicio } from "./Inicio";
import { LogoPeak } from "./Logo";
import { lugar } from "./lugar";
import { MiPerfil } from "./MiPerfil";
import { MisPlanes } from "./MisPlanes";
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
  const { edad: _, ...resto } = { ...ATLETA_INICIAL, ...v };
  return { ...migrarLugar(resto), ...migrarEquipo(resto.equipo, resto.cargas as Atleta["cargas"] & Record<string, unknown>) };
}
function completarBorrador(b: Partial<Borrador> | null): Borrador {
  return {
    atleta: migrarAtleta((b?.atleta ?? {}) as Atleta),
    ev: { ...EVAL_INICIAL, ...b?.ev },
    comp: migrarLugar({ ...COMP_INICIAL, ...b?.comp }),
    inicio: b?.inicio ?? hoyIso(),
  };
}

/** Comprueba la sesión: sin cuenta pide ingresar; con cuenta sin confirmar pide confirmar el correo. */
export function App() {
  const sesion = useSesion();
  if (!NUBE_DISPONIBLE) return <Aplicacion idRepo="local" modoPrueba />;
  if (sesion.cargando) return <div className="app sin-nav"><Bienvenida /><div className="cargando"><LogoPeak /></div></div>;
  if (!sesion.usuario) return <div className="app sin-nav"><Bienvenida /><Acceso /></div>;
  if (!verificado(sesion.usuario)) return <div className="app sin-nav"><VerificarCorreo correo={sesion.usuario.email ?? ""} /></div>;
  const u = sesion.usuario;
  return (
    <Aplicacion
      key={u.uid} idRepo={u.uid} modoPrueba={false} nombreSugerido={u.displayName ?? ""}
      cuenta={{ correo: u.email ?? "", foto: u.photoURL, onCerrarSesion: () => { cerrarSesion(); } }}
    />
  );
}

type Vista =
  | { tipo: "feed" }
  | { tipo: "crear" }
  | { tipo: "plan"; id: string; seccion: "Inicio" | "Programa" | "Perfil"; dia?: string; n: number };

const SECCIONES = ["Mis planes", "Inicio", "Programa", "Perfil"] as const;
const ICONO: Record<(typeof SECCIONES)[number], NombreIcono> = { "Mis planes": "lista", Inicio: "inicio", Programa: "plan", Perfil: "perfil" };

function Aplicacion(props: {
  idRepo: string;
  modoPrueba: boolean;
  nombreSugerido?: string;
  cuenta?: { correo: string; foto?: string | null; onCerrarSesion: () => void };
}) {
  const repo: Repositorio = useMemo(
    () => (props.idRepo === "local" ? new RepositorioLocal() : new RepositorioNube(obtenerDb(), props.idRepo)),
    [props.idRepo],
  );
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  const [planes, setPlanes] = useState<PlanConId[] | null>(null);
  const [vista, setVista] = useState<Vista>({ tipo: "feed" });
  const migrado = useRef(false);

  // Borrador: se carga una vez y se guarda (con una pequeña espera) cada vez que cambia.
  useEffect(() => {
    let vivo = true;
    repo.leerBorrador()
      .catch(() => null)
      .then((b) => {
        if (!vivo) return;
        const completo = completarBorrador(b);
        if (!completo.atleta.nombre && props.nombreSugerido) completo.atleta = { ...completo.atleta, nombre: props.nombreSugerido };
        setBorrador(completo);
      });
    return () => { vivo = false; };
  }, [repo, props.nombreSugerido]);
  useEffect(() => {
    if (!borrador) return;
    const t = setTimeout(() => { repo.guardarBorrador(borrador).catch(() => { /* se reintenta con el próximo cambio */ }); }, 700);
    return () => clearTimeout(t);
  }, [borrador, repo]);

  // Planes en vivo. Con cuenta, la primera vez se suben los datos que hubiera en este navegador.
  useEffect(() => repo.escucharPlanes((lista) => {
    setPlanes(lista);
    if (!migrado.current && repo instanceof RepositorioNube) {
      migrado.current = true;
      migrarALaNube(new RepositorioLocal(), repo, lista).catch(() => { /* se reintenta en el próximo ingreso */ });
    }
  }), [repo]);

  const ir = (v: Vista) => { setVista(v); window.scrollTo({ top: 0 }); };
  const abrirPlan = (id: string, seccion: "Inicio" | "Programa" | "Perfil" = "Inicio", dia?: string) =>
    ir({ tipo: "plan", id, seccion, dia, n: Date.now() });

  const elegido = vista.tipo === "plan" ? planes?.find((p) => p.id === vista.id) : undefined;
  const plan = useMemo((): Plan | undefined => {
    if (!elegido) return undefined;
    try {
      const a = migrarAtleta(elegido.atleta);
      return generarPlan(a, elegido.ev, elegido.comp, obtenerDisciplina(a.disciplinaId), elegido.inicio);
    } catch { return undefined; }
  }, [elegido]);

  const errorBorrador = useMemo(() => {
    if (!borrador) return undefined;
    try { generarPlan(borrador.atleta, borrador.ev, borrador.comp, obtenerDisciplina(borrador.atleta.disciplinaId), borrador.inicio); return undefined; }
    catch (e) { return (e as Error).message; }
  }, [borrador]);

  if (!borrador) return <div className="app sin-nav"><Bienvenida /><div className="cargando"><LogoPeak /></div></div>;
  const set = (cambio: Partial<Borrador>) => setBorrador((b) => ({ ...b!, ...cambio }));

  if (vista.tipo === "crear") {
    return (
      <div className="app sin-nav">
        <header className="barra">
          <button className="volver" onClick={() => ir({ tipo: "feed" })}><Icono nombre="atras" /> Mis planes</button>
          <h1 className="entrar">Nuevo plan</h1>
          <p className="ayuda">Cuatro pasos y el motor arma tu preparación completa hasta la competencia. Tu perfil ya quedó guardado de la vez anterior.</p>
        </header>
        <Configuracion
          atleta={borrador.atleta} setAtleta={(atleta) => set({ atleta })}
          ev={borrador.ev} setEv={(ev) => set({ ev: { ...ev, fecha: hoyIso() } })}
          comp={borrador.comp} setComp={(comp) => set({ comp })}
          inicio={borrador.inicio} setInicio={(inicio) => set({ inicio })}
          error={errorBorrador}
          onCrear={async () => {
            const id = await repo.crearPlan({ ...borrador, creadoEl: hoyIso() });
            abrirPlan(id);
          }}
        />
      </div>
    );
  }

  if (vista.tipo === "plan" && elegido && plan) {
    const nombre = elegido.atleta.nombre.split(" ")[0];
    return (
      <div className="app">
        <Bienvenida />
        {vista.seccion !== "Inicio" && (
          <header className="barra">
            <LogoPeak className="logo-barra" />
            <h1 key={vista.seccion} className="entrar">{vista.seccion === "Programa" ? (nombre ? `Vamos, ${nombre}` : "Tu programa") : "Datos del plan"}</h1>
          </header>
        )}
        <nav className="navegacion cuatro" aria-label="Secciones">
          {SECCIONES.map((s) => {
            const activo = s === vista.seccion;
            return (
              <button key={s} className={activo ? "activo" : ""} aria-current={activo ? "page" : undefined}
                onClick={() => (s === "Mis planes" ? ir({ tipo: "feed" }) : abrirPlan(elegido.id, s))}>
                <span className="nav-icono"><Icono nombre={ICONO[s]} /></span>
                <span>{s}</span>
              </button>
            );
          })}
        </nav>
        <main key={vista.seccion + vista.n} className="vista">
          {vista.seccion === "Inicio" && <Inicio plan={plan} disciplinaId={elegido.atleta.disciplinaId} onAbrirDia={(dia) => abrirPlan(elegido.id, "Programa", dia)} />}
          {vista.seccion === "Programa" && <VistaPlan plan={plan} fechaInicial={vista.dia} />}
          {vista.seccion === "Perfil" && (
            <MiPerfil
              guardado={elegido}
              onEliminar={async () => {
                // Los datos del plan eliminado quedan en el borrador, listos para corregir y crear otro.
                const { id: _, creadoEl: __, ...datos } = elegido;
                setBorrador(completarBorrador(datos));
                await repo.eliminarPlan(elegido.id);
                ir({ tipo: "feed" });
              }}
            />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app sin-nav">
      <Bienvenida />
      <MisPlanes
        planes={planes} nombre={borrador.atleta.nombre} cuenta={props.cuenta} modoPrueba={props.modoPrueba}
        onAbrir={(id) => abrirPlan(id)} onCrear={() => ir({ tipo: "crear" })}
      />
    </div>
  );
}
