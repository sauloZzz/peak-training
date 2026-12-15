import { useMemo, useState, type ReactNode } from "react";
import { disciplinas, obtenerDisciplina } from "../disciplinas";
import { diasEntre, fechaLegible, hoyIso, lunesDe, sumarDias } from "../motor/fechas";
import { generarPlan, NOMBRE_FASE } from "../motor/plan";
import type { Atleta, Competencia, Evaluacion, Plan, Sexo } from "../motor/tipos";
import { usePersistente } from "./almacen";
import { CIUDADES } from "./ciudades";

const PASOS = ["Perfil", "Evaluación", "Competencia", "Plan"] as const;
type Paso = (typeof PASOS)[number];

const NOMBRE_MESOCICLO = {
  adaptacion: "Adaptación",
  general: "Preparación general",
  especifico: "Específico: rumbo a la competencia",
};

const ATLETA_INICIAL: Atleta = {
  nombre: "", sexo: "M", edad: 20, nivel: "competidor",
  disciplinaId: "taekwondo", ciudad: "Montería", altitudM: 18,
};

const EVAL_INICIAL: Evaluacion = {
  fecha: hoyIso(), pesoKg: 70, grasaPct: 12,
  rm: { sentadilla: 100, pesoMuerto: 120, pressBanca: 70 },
  saltoCm: 50,
  prueba: [{ acciones: 0 }, { acciones: 0 }, { acciones: 0 }],
};

const COMP_INICIAL: Competencia = {
  nombre: "", fecha: sumarDias(hoyIso(), 28), prioridad: "A", formatoId: "torneo",
  ciudad: "Bogotá", altitudM: 2640, categoriaKg: 68, pesaje: "dia_anterior",
};

export function App() {
  const [paso, setPaso] = useState<Paso>("Perfil");
  const [atleta, setAtleta] = usePersistente("atleta", ATLETA_INICIAL);
  const [ev, setEv] = usePersistente("evaluacion", EVAL_INICIAL);
  const [comp, setComp] = usePersistente("competencia", COMP_INICIAL);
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

  const siguiente = () => setPaso(PASOS[Math.min(PASOS.indexOf(paso) + 1, PASOS.length - 1)]);

  return (
    <div className="app">
      <header>
        <h1>Plan de Combate</h1>
        <nav>
          {PASOS.map((p, i) => (
            <button key={p} className={p === paso ? "activo" : ""} onClick={() => setPaso(p)}>
              <span className="num">{i + 1}</span> {p}
            </button>
          ))}
        </nav>
      </header>

      <main>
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
              <Campo etiqueta="Edad">
                <input type="number" value={atleta.edad} onChange={(e) => setAtleta({ ...atleta, edad: +e.target.value })} />
              </Campo>
            </div>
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
            <Campo etiqueta="Nivel">
              <select value={atleta.nivel} onChange={(e) => setAtleta({ ...atleta, nivel: e.target.value as Atleta["nivel"] })}>
                <option value="principiante">Principiante</option>
                <option value="amateur">Amateur</option>
                <option value="competidor">Competidor</option>
              </select>
            </Campo>
            <CiudadAltitud
              ciudad={atleta.ciudad} altitud={atleta.altitudM}
              onChange={(ciudad, altitudM) => setAtleta({ ...atleta, ciudad, altitudM })}
              etiqueta="¿Dónde entrenas?"
            />
            <button className="primario" onClick={siguiente}>Siguiente</button>
          </Tarjeta>
        )}

        {paso === "Evaluación" && (
          <Tarjeta titulo="Evaluación inicial">
            <p className="ayuda">Haz estas pruebas al empezar y al terminar cada mesociclo.</p>
            <Campo etiqueta="Fecha de la evaluación">
              <Fecha valor={ev.fecha} onChange={(v) => setEv({ ...ev, fecha: v })} />
            </Campo>
            <h3>Composición corporal</h3>
            <div className="fila">
              <Num etiqueta="Peso (kg)" valor={ev.pesoKg} onChange={(v) => setEv({ ...ev, pesoKg: v })} />
              <Num etiqueta="% de grasa" valor={ev.grasaPct} onChange={(v) => setEv({ ...ev, grasaPct: v })} />
            </div>
            <h3>Fuerza (1RM)</h3>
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
            <CiudadAltitud
              ciudad={comp.ciudad} altitud={comp.altitudM}
              onChange={(ciudad, altitudM) => setComp({ ...comp, ciudad, altitudM })}
              etiqueta="¿Dónde es?"
            />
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

function VistaPlan({ plan }: { plan: Plan }) {
  const [abierta, setAbierta] = useState(0);
  const m = plan.metricas;
  return (
    <>
      <Tarjeta titulo={plan.competencia.nombre || "Tu mesociclo"}>
        <div className="metricas">
          <Metrica valor={`${m.masaMagraKg} kg`} etiqueta="Masa magra" />
          <Metrica valor={`${m.accionesTotales}`} etiqueta="Acciones en el test" />
          <Metrica valor={`${m.indiceFatigaPct}%`} etiqueta="Índice de fatiga" />
          <Metrica valor={m.recuperacionMediaLpm != null ? `${m.recuperacionMediaLpm} lpm` : "—"} etiqueta="Recuperación media" />
          <Metrica valor={`${m.sentadillaRelativa}×`} etiqueta="Sentadilla / peso" />
        </div>
        <ul className="avisos">
          {plan.avisos.map((a, i) => (
            <li key={i} className={a.nivel}><strong>{a.tema}:</strong> {a.mensaje}</li>
          ))}
        </ul>
      </Tarjeta>

      {plan.semanas.map((s, i) => (
        <div key={s.numero}>
        {(i === 0 || plan.semanas[i - 1].mesociclo !== s.mesociclo) && (
          <h2 className="titulo-mesociclo">
            Mesociclo {s.mesociclo} · {NOMBRE_MESOCICLO[s.tipoMesociclo]}
            <small>{plan.semanas.filter((x) => x.mesociclo === s.mesociclo).length} semanas</small>
          </h2>
        )}
        <section className={`semana fase-${s.fase}`}>
          <button className="cabecera-semana" onClick={() => setAbierta(abierta === i ? -1 : i)}>
            <span className="fase">Semana {s.numero} · {NOMBRE_FASE[s.fase]} <small>desde el {fechaLegible(s.dias[0].fecha)}</small></span>
            <span className="objetivo">{s.objetivo}</span>
            <span className="carga">{s.carga}</span>
          </button>
          {abierta === i && (
            <div className="dias">
              {s.dias.map((d) => (
                <article key={d.fecha} className={`dia ${d.esCompetencia ? "competencia" : ""}`}>
                  <h4>{d.nombreDia} <small>{d.fecha.slice(8)}/{d.fecha.slice(5, 7)}</small></h4>
                  {d.sesiones.map((ses, j) => (
                    <div key={j} className="sesion">
                      <div className="sesion-titulo"><span className="momento">{ses.momento}</span> {ses.titulo}</div>
                      <ul>
                        {ses.bloques.map((b, k) => <li key={k}><strong>{b.nombre}:</strong> {b.detalle}</li>)}
                      </ul>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          )}
        </section>
        </div>
      ))}
    </>
  );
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

function Metrica({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return <div className="metrica"><span className="valor">{valor}</span><span className="etq">{etiqueta}</span></div>;
}

function CiudadAltitud(props: { ciudad: string; altitud: number; etiqueta: string; onChange: (c: string, a: number) => void }) {
  return (
    <div className="fila">
      <Campo etiqueta={props.etiqueta}>
        <input
          list="ciudades" value={props.ciudad}
          onChange={(e) => {
            const c = e.target.value;
            props.onChange(c, CIUDADES[c] ?? props.altitud);
          }}
        />
        <datalist id="ciudades">{Object.keys(CIUDADES).map((c) => <option key={c} value={c} />)}</datalist>
      </Campo>
      <Num etiqueta="Altitud (m)" valor={props.altitud} onChange={(v) => props.onChange(props.ciudad, v)} />
    </div>
  );
}

function capitalizar(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Campo de fecha que abre el calendario al tocarlo. */
function Fecha({ valor, onChange }: { valor: string; onChange: (v: string) => void }) {
  return (
    <input
      type="date" value={valor}
      onClick={(e) => e.currentTarget.showPicker?.()}
      onChange={(e) => e.target.value && onChange(e.target.value)}
    />
  );
}
