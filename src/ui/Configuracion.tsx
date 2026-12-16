import { useState } from "react";
import { disciplinas, obtenerDisciplina } from "../disciplinas";
import { diasEntre, edadDeportiva, fechaLegible, hoyIso, lunesDe } from "../motor/fechas";
import type { Atleta, Competencia, Evaluacion, Sexo } from "../motor/tipos";
import { Campo, capitalizar, Fecha, Num, Tarjeta } from "./campos";
import { Dialogo } from "./Dialogo";
import { SelectorEquipo } from "./Equipo";
import { Icono } from "./iconos";
import { lugar } from "./lugar";
import { SelectorUbicacion } from "./Ubicacion";

export const PASOS_CONFIG = ["Perfil", "Evaluación", "Equipo", "Competencia"] as const;
type Paso = (typeof PASOS_CONFIG)[number];

/**
 * Asistente para crear el plan: perfil, evaluación, equipo y competencia. Al crearlo, todo esto queda fijo;
 * para cambiar algo hay que eliminar el plan y volver a crearlo.
 */
export function Configuracion(props: {
  atleta: Atleta; setAtleta: (a: Atleta) => void;
  ev: Evaluacion; setEv: (e: Evaluacion) => void;
  comp: Competencia; setComp: (c: Competencia) => void;
  inicio: string; setInicio: (f: string) => void;
  error?: string;
  onCrear: () => void;
}) {
  const { atleta, setAtleta, ev, setEv, comp, setComp, inicio, setInicio } = props;
  const [paso, setPaso] = useState<Paso>("Perfil");
  const [confirmando, setConfirmando] = useState(false);
  const i = PASOS_CONFIG.indexOf(paso);
  const disc = obtenerDisciplina(atleta.disciplinaId);
  const semanasTotales = diasEntre(lunesDe(inicio), lunesDe(comp.fecha)) / 7 + 1;
  const anioHoy = Number(hoyIso().slice(0, 4));
  const anioComp = Number(comp.fecha.slice(0, 4));
  const edadHoy = edadDeportiva(atleta.fechaNacimiento, anioHoy);
  const edadComp = edadDeportiva(atleta.fechaNacimiento, anioComp);
  const ir = (p: Paso) => { setPaso(p); window.scrollTo({ top: 0 }); };
  const ultimo = i === PASOS_CONFIG.length - 1;
  // Lo que no puede faltar: el plan queda fijo y no se podrá completar después.
  const faltantes: [string, Paso][] = [
    ...(!atleta.nombre.trim() ? [["Tu nombre", "Perfil"] as [string, Paso]] : []),
    ...(!atleta.fechaNacimiento ? [["Tu fecha de nacimiento", "Perfil"] as [string, Paso]] : []),
    ...(!atleta.estaturaCm ? [["Tu estatura", "Perfil"] as [string, Paso]] : []),
    ...(!ev.pesoKg || !ev.rm.sentadilla || !ev.rm.pesoMuerto || !ev.rm.pressBanca ? [["Peso y 1RM de la evaluación", "Evaluación"] as [string, Paso]] : []),
    ...(ev.prueba.every((x) => !x.acciones) ? [[`Resultados del ${disc.prueba.nombre.toLowerCase()}`, "Evaluación"] as [string, Paso]] : []),
  ];

  return (
    <>
      <ol className="pasos-config" aria-label="Pasos para crear tu plan">
        {PASOS_CONFIG.map((p, k) => (
          <li key={p} className={k < i ? "hecho" : k === i ? "actual" : ""}>
            <button onClick={() => ir(p)} aria-current={k === i ? "step" : undefined}>
              <span className="punto-paso">{k < i ? <Icono nombre="check" /> : k + 1}</span>
              <span>{p}</span>
            </button>
          </li>
        ))}
      </ol>

      <div key={paso} className="vista">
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
                      </Tarjeta>
        )}

        {paso === "Evaluación" && (
          <Tarjeta titulo="Evaluación inicial">
            <p className="ayuda">Haz estas pruebas antes de empezar. Con estos resultados la app calcula tus cargas, y quedan fijos mientras dure el plan.</p>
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
                      </Tarjeta>
        )}

        {paso === "Equipo" && (
          <Tarjeta titulo="¿Con qué entrenas a diario?">
            <p className="ayuda">Elige el equipo con el que harás toda esta preparación: queda fijo mientras dure el plan.</p>
            <SelectorEquipo equipo={atleta.equipo} cargas={atleta.cargas} rm={ev.rm} onChange={(equipo, cargas) => setAtleta({ ...atleta, equipo, cargas })} />
                      </Tarjeta>
        )}

        {paso === "Competencia" && (<>
          <Tarjeta titulo="Tu calendario">
            <p className="ayuda">Elige el día en que empiezas a entrenar y el día de la competencia. El plan cubre todo ese período.</p>
            <div className="fila">
              <Campo etiqueta="Empiezo a entrenar el">
                <Fecha valor={inicio} onChange={(v) => setInicio(v)} />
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
          </Tarjeta>
        </>)}

      </div>

      {props.error && ultimo && <p className="ayuda error">{props.error}</p>}
      <div className="acciones-asistente">
        {i > 0 && <button className="secundario" onClick={() => ir(PASOS_CONFIG[i - 1])}><Icono nombre="atras" /> Atrás</button>}
        {ultimo
          ? <button className="primario" disabled={!!props.error} onClick={() => setConfirmando(true)}>Crear mi plan</button>
          : <button className="primario" onClick={() => ir(PASOS_CONFIG[i + 1])}>Siguiente</button>}
      </div>

      {confirmando && faltantes.length > 0 && (
        <Dialogo
          titulo="Faltan datos" confirmar="Completar"
          onCancelar={() => setConfirmando(false)}
          onConfirmar={() => { setConfirmando(false); ir(faltantes[0][1]); }}
        >
          <p>Como el plan queda fijo, antes de crearlo completa:</p>
          <ul className="faltantes">
            {faltantes.map(([texto, p]) => (
              <li key={texto}><button onClick={() => { setConfirmando(false); ir(p); }}>{texto} · {p}</button></li>
            ))}
          </ul>
        </Dialogo>
      )}

      {confirmando && faltantes.length === 0 && (
        <Dialogo
          titulo="¿Creamos tu plan?" confirmar="Crear plan"
          onCancelar={() => setConfirmando(false)}
          onConfirmar={() => { setConfirmando(false); props.onCrear(); }}
        >
          <p>Tu evaluación, tu equipo y tu competencia quedarán <strong>fijos</strong> durante toda la preparación, como en un plan profesional.</p>
          <p>Si después necesitas cambiar algo, tendrás que eliminar el plan y crear uno nuevo.</p>
        </Dialogo>
      )}
    </>
  );

  function setSerie(k: number, cambio: Partial<Evaluacion["prueba"][number]>) {
    setEv({ ...ev, prueba: ev.prueba.map((s, j) => (j === k ? { ...s, ...cambio } : s)) });
  }
}
