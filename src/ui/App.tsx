import { useMemo, useState, type ReactNode } from "react";
import { disciplinas, obtenerDisciplina } from "../disciplinas";
import { diasEntre, edadDeportiva, fechaLegible, hoyIso, lunesDe, sumarDias } from "../motor/fechas";
import { generarPlan } from "../motor/plan";
import type { Atleta, Competencia, Evaluacion, Plan, Sexo } from "../motor/tipos";
import { municipio, municipioPorNombre, type Municipio } from "../ubicacion";
import { CARGAS_INICIALES, migrarEquipo, TODO_EL_EQUIPO } from "../motor/equipo";
import { usePersistente } from "./almacen";
import { SelectorEquipo } from "./Equipo";
import { Icono, type NombreIcono } from "./iconos";
import { SelectorUbicacion } from "./Ubicacion";
import { Bienvenida } from "./Bienvenida";
import { LogoPeak } from "./Logo";
import { VistaPlan } from "./VistaPlan";

const PASOS = ["Perfil", "Evaluación", "Equipo", "Competencia", "Plan"] as const;
type Paso = (typeof PASOS)[number];
const ICONO_PASO: Record<Paso, NombreIcono> = { Perfil: "perfil", Evaluación: "evaluacion", Equipo: "equipo", Competencia: "competencia", Plan: "plan" };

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

const lugar = (m: Municipio) => ({ municipio: m.codigo, ciudad: m.nombre.replace(", D.C.", ""), altitudM: m.altitudM });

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

export function App() {
  const [paso, setPaso] = useState<Paso>("Perfil");
  const [atleta, setAtleta] = usePersistente("atleta", ATLETA_INICIAL, migrarAtleta);
  const [ev, setEvGuardada] = usePersistente("evaluacion", EVAL_INICIAL);
  const [comp, setComp] = usePersistente("competencia", COMP_INICIAL, migrarLugar);
  const [calendario, setCalendario] = usePersistente("calendario", { inicio: hoyIso() });
  const inicio = calendario.inicio;
  const disc = obtenerDisciplina(atleta.disciplinaId);

  const resultado = useMemo((): { plan?: Plan; error?: string } => {
    try {
      return { plan: generarPlan(atleta, ev, comp, disc, inicio) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [atleta, ev, comp, disc, inicio]);
  const semanasTotales = diasEntre(lunesDe(inicio), lunesDe(comp.fecha)) / 7 + 1;

  const ir = (p: Paso) => { setPaso(p); window.scrollTo({ top: 0 }); };
  const siguiente = () => ir(PASOS[Math.min(PASOS.indexOf(paso) + 1, PASOS.length - 1)]);
  // La evaluación lleva la fecha del día en que se registran los resultados.
  const setEv = (v: Evaluacion) => setEvGuardada({ ...v, fecha: hoyIso() });
  const anioHoy = Number(hoyIso().slice(0, 4));
  const anioComp = Number(comp.fecha.slice(0, 4));
  const edadHoy = edadDeportiva(atleta.fechaNacimiento, anioHoy);
  const edadComp = edadDeportiva(atleta.fechaNacimiento, anioComp);

  return (
    <div className="app">
      <Bienvenida />
      <header className="barra">
        <LogoPeak className="logo-barra" />
        <h1 key={paso} className="entrar">{paso === "Plan" ? (atleta.nombre ? `Hola, ${atleta.nombre.split(" ")[0]}` : "Tu plan") : paso}</h1>
      </header>
      <nav className="navegacion" aria-label="Secciones">
        {PASOS.map((p) => (
          <button key={p} className={p === paso ? "activo" : ""} aria-current={p === paso ? "page" : undefined} onClick={() => ir(p)}>
            <span className="nav-icono"><Icono nombre={ICONO_PASO[p]} /></span>
            <span>{p}</span>
          </button>
        ))}
      </nav>

      <main key={paso} className="vista">
        {paso === "Perfil" && (
          <Tarjeta titulo="Tu perfil">
            <Campo etiqueta="Nombre">
              <input value={atleta.nombre} onChange={(e) => setAtleta({ ...atleta, nombre: e.target.value })} />
            </Campo>
            <div className="fila">
              <Campo etiqueta="Sexo">
                <select value={atleta.sexo} onChange={(e) => setAtleta({ ...atleta, sexo: e.target.value as Sexo })}>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </Campo>
              <Campo etiqueta="Fecha de nacimiento">
                <Fecha valor={atleta.fechaNacimiento} max={hoyIso()} onChange={(v) => setAtleta({ ...atleta, fechaNacimiento: v })} />
              </Campo>
            </div>
            {edadHoy != null && (
              <p className="dato-edad">
                Edad deportiva: <strong>{edadHoy} años</strong> en {anioHoy}
                {anioComp !== anioHoy && edadComp != null && <> · <strong>{edadComp}</strong> en {anioComp}, año de tu competencia</>}
                <small>En competencia la edad se cuenta por año de nacimiento, no por el día del cumpleaños.</small>
              </p>
            )}
            <Campo etiqueta="Disciplina">
              <select
                value={atleta.disciplinaId}
                onChange={(e) => {
                  const d = obtenerDisciplina(e.target.value);
                  setAtleta({ ...atleta, disciplinaId: d.id });
                  setComp({ ...comp, formatoId: d.formatos[0].id, categoriaKg: d.categorias[atleta.sexo][3] });
                  setEv({ ...ev, prueba: Array.from({ length: d.prueba.series }, () => ({ acciones: 0 })) });
                }}
              >
                {disciplinas.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
              </select>
            </Campo>
            <div className="fila">
              <Campo etiqueta="Nivel">
                <select value={atleta.nivel} onChange={(e) => setAtleta({ ...atleta, nivel: e.target.value as Atleta["nivel"] })}>
                  <option value="principiante">Principiante</option>
                  <option value="amateur">Amateur</option>
                  <option value="competidor">Competidor</option>
                </select>
              </Campo>
              <Num etiqueta="Estatura (cm)" valor={atleta.estaturaCm || undefined} onChange={(v) => setAtleta({ ...atleta, estaturaCm: v || 0 })} />
            </div>
            <SelectorUbicacion etiqueta="¿Dónde entrenas?" codigo={atleta.municipio} gps onChange={(m) => setAtleta({ ...atleta, ...lugar(m) })} />
            <button className="primario" onClick={siguiente}>Siguiente</button>
          </Tarjeta>
        )}

        {paso === "Evaluación" && (
          <Tarjeta titulo="Evaluación inicial">
            <p className="ayuda">Haz estas pruebas al empezar y al terminar cada mesociclo. Con estos resultados la app calcula tus cargas.</p>
            <h3>Composición corporal</h3>
            <div className="fila">
              <Num etiqueta="Peso (kg)" valor={ev.pesoKg} onChange={(v) => setEv({ ...ev, pesoKg: v })} />
              <Num etiqueta="% de grasa" valor={ev.grasaPct} onChange={(v) => setEv({ ...ev, grasaPct: v })} />
            </div>
            <h3>Fuerza (1RM)</h3>
            <p className="ayuda">Mídelo con barra olímpica en un gimnasio. Aunque a diario entrenes con otro equipo, la app usa este dato para calcular tus cargas.</p>
            <div className="fila">
              <Num etiqueta="Sentadilla (kg)" valor={ev.rm.sentadilla} onChange={(v) => setEv({ ...ev, rm: { ...ev.rm, sentadilla: v } })} />
              <Num etiqueta="Peso muerto (kg)" valor={ev.rm.pesoMuerto} onChange={(v) => setEv({ ...ev, rm: { ...ev.rm, pesoMuerto: v } })} />
              <Num etiqueta="Press banca (kg)" valor={ev.rm.pressBanca} onChange={(v) => setEv({ ...ev, rm: { ...ev.rm, pressBanca: v } })} />
            </div>
            <Num etiqueta="Salto máximo (cm)" valor={ev.saltoCm} onChange={(v) => setEv({ ...ev, saltoCm: v })} />
            <h3>{disc.prueba.nombre}</h3>
            <p className="ayuda">
              Máximo de {disc.prueba.accion} en {disc.prueba.series} series de {disc.prueba.duracionSerieSeg / 60}' con{" "}
              {disc.prueba.descansoSeg}" de descanso. Si tienes pulsómetro, anota el pulso al terminar cada serie y al final del descanso.
            </p>
            {ev.prueba.map((s, i) => (
              <div className="fila serie" key={i}>
                <span className="etq-serie">Serie {i + 1}</span>
                <Num etiqueta={capitalizar(disc.prueba.accion.split(" ")[0])} valor={s.acciones} onChange={(v) => setSerie(i, { acciones: v })} />
                <Num etiqueta="Pulso final" valor={s.fcFinal} opcional onChange={(v) => setSerie(i, { fcFinal: v })} />
                <Num etiqueta="Pulso tras desc." valor={s.fcTrasDescanso} opcional onChange={(v) => setSerie(i, { fcTrasDescanso: v })} />
              </div>
            ))}
            <button className="primario" onClick={siguiente}>Siguiente</button>
          </Tarjeta>
        )}

        {paso === "Equipo" && (
          <Tarjeta titulo="¿Con qué entrenas a diario?">
            <SelectorEquipo equipo={atleta.equipo} cargas={atleta.cargas} rm={ev.rm} onChange={(equipo, cargas) => setAtleta({ ...atleta, equipo, cargas })} />
            <button className="primario" onClick={siguiente}>Siguiente</button>
          </Tarjeta>
        )}

        {paso === "Competencia" && (<>
          <Tarjeta titulo="Tu calendario">
            <p className="ayuda">Elige el día en que empiezas a entrenar y el día de la competencia. El plan cubre todo ese período.</p>
            <div className="fila">
              <Campo etiqueta="Empiezo a entrenar el">
                <Fecha valor={inicio} onChange={(v) => setCalendario({ inicio: v })} />
              </Campo>
              <Campo etiqueta="Fecha de la competencia">
                <Fecha valor={comp.fecha} onChange={(v) => setComp({ ...comp, fecha: v })} />
              </Campo>
            </div>
            <p className={`resumen-calendario ${semanasTotales < 1 ? "error" : ""}`}>
              {semanasTotales < 1
                ? "La competencia debe ser después de la fecha de inicio."
                : `Del ${fechaLegible(inicio)} al ${fechaLegible(comp.fecha)}: ${semanasTotales} semana(s) de preparación.`}
            </p>
          </Tarjeta>
          <Tarjeta titulo="Próxima competencia">
            <Campo etiqueta="Nombre">
              <input value={comp.nombre} placeholder="Ej. Abierto Nacional" onChange={(e) => setComp({ ...comp, nombre: e.target.value })} />
            </Campo>
            <Campo etiqueta="Prioridad">
              <select value={comp.prioridad} onChange={(e) => setComp({ ...comp, prioridad: e.target.value as Competencia["prioridad"] })}>
                <option value="A">A: la importante (pico completo)</option>
                <option value="B">B: intermedia</option>
                <option value="C">C: de fogueo</option>
              </select>
            </Campo>
            <Campo etiqueta="Formato">
              <select value={comp.formatoId} onChange={(e) => setComp({ ...comp, formatoId: e.target.value })}>
                {disc.formatos.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
              </select>
            </Campo>
            <div className="fila">
              <Campo etiqueta="Categoría">
                <select
                  value={comp.categoriaKg ?? "abierta"}
                  onChange={(e) => setComp({ ...comp, categoriaKg: e.target.value === "abierta" ? null : +e.target.value })}
                >
                  {disc.categorias[atleta.sexo].map((c, i, arr) => (
                    <option key={i} value={c ?? "abierta"}>{c == null ? `+${arr[i - 1]} kg` : `-${c} kg`}</option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Pesaje">
                <select value={comp.pesaje} onChange={(e) => setComp({ ...comp, pesaje: e.target.value as Competencia["pesaje"] })}>
                  <option value="dia_anterior">El día anterior</option>
                  <option value="mismo_dia">El mismo día</option>
                </select>
              </Campo>
            </div>
            <SelectorUbicacion etiqueta="¿Dónde es la competencia?" codigo={comp.municipio} onChange={(m) => setComp({ ...comp, ...lugar(m) })} />
            <button className="primario" onClick={siguiente}>Generar plan</button>
          </Tarjeta>
        </>)}

        {paso === "Plan" && (resultado.plan ? <VistaPlan plan={resultado.plan} /> : <Tarjeta titulo="No se pudo generar el plan"><p>{resultado.error}</p></Tarjeta>)}
      </main>
    </div>
  );

  function setSerie(i: number, cambio: Partial<Evaluacion["prueba"][number]>) {
    setEv({ ...ev, prueba: ev.prueba.map((s, j) => (j === i ? { ...s, ...cambio } : s)) });
  }
}

// --- componentes pequeños ---------------------------------------------------

function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="tarjeta"><h2>{titulo}</h2>{children}</section>;
}

function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return <label className="campo"><span>{etiqueta}</span>{children}</label>;
}

function Num(props: { etiqueta: string; valor?: number; opcional?: boolean; onChange: (v: number) => void }) {
  return (
    <Campo etiqueta={props.etiqueta}>
      <input
        type="number" inputMode="decimal" value={props.valor ?? ""}
        placeholder={props.opcional ? "opcional" : ""}
        onChange={(e) => props.onChange(e.target.value === "" ? (undefined as unknown as number) : +e.target.value)}
      />
    </Campo>
  );
}

function capitalizar(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Campo de fecha que abre el calendario al tocarlo. */
function Fecha({ valor, onChange, max }: { valor: string; onChange: (v: string) => void; max?: string }) {
  return (
    <input
      type="date" value={valor} max={max}
      onClick={(e) => e.currentTarget.showPicker?.()}
      onChange={(e) => e.target.value && onChange(e.target.value)}
    />
  );
}
