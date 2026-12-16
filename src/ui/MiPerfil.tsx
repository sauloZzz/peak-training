import { useState } from "react";
import { obtenerDisciplina } from "../disciplinas";
import { EQUIPOS, kg } from "../motor/equipo";
import { edadDeportiva, fechaLegible, hoyIso } from "../motor/fechas";
import type { Atleta, Competencia, Evaluacion } from "../motor/tipos";
import { Dialogo } from "./Dialogo";
import { Icono } from "./iconos";

export interface PlanGuardado {
  /** Día en que se creó el plan. */
  creadoEl: string;
  atleta: Atleta;
  ev: Evaluacion;
  comp: Competencia;
  inicio: string;
}

const NIVEL = { principiante: "Principiante", amateur: "Amateur", competidor: "Competidor" };
const PRIORIDAD = { A: "A · la importante", B: "B · intermedia", C: "C · de fogueo" };

/** Los datos con los que se creó el plan, solo para consultar. Cambiarlos exige eliminar el plan. */
export function MiPerfil({ guardado, onEliminar }: { guardado: PlanGuardado; onEliminar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  const { atleta: a, ev, comp: c } = guardado;
  const disc = obtenerDisciplina(a.disciplinaId);
  const edad = edadDeportiva(a.fechaNacimiento, Number(hoyIso().slice(0, 4)));
  const equipo = EQUIPOS.filter((e) => a.equipo.includes(e.id)).map((e) => e.nombre);

  return (
    <>
      <section className="tarjeta perfil-cabecera">
        <span className="avatar">{(a.nombre || "A").charAt(0).toUpperCase()}</span>
        <div>
          <h2>{a.nombre || "Atleta"}</h2>
          <p className="ayuda">{disc.nombre} · {NIVEL[a.nivel]}</p>
        </div>
      </section>

      <p className="candado"><Icono nombre="candado" /> Plan creado el {fechaLegible(guardado.creadoEl)}. Estos datos quedan fijos mientras dure la preparación.</p>

      <Bloque titulo="Atleta" filas={[
        ["Sexo", a.sexo === "M" ? "Masculino" : "Femenino"],
        ["Edad deportiva", edad != null ? `${edad} años` : "—"],
        ["Estatura", a.estaturaCm ? `${a.estaturaCm} cm` : "—"],
        ["Entrena en", `${a.ciudad} · ${a.altitudM.toLocaleString("es-CO")} m`],
      ]} />
      <Bloque titulo="Evaluación inicial" filas={[
        ["Peso y grasa", `${kg(ev.pesoKg)} kg · ${kg(ev.grasaPct)}%`],
        ["1RM sentadilla", `${kg(ev.rm.sentadilla)} kg`],
        ["1RM peso muerto", `${kg(ev.rm.pesoMuerto)} kg`],
        ["1RM press de banca", `${kg(ev.rm.pressBanca)} kg`],
        ["Salto máximo", `${kg(ev.saltoCm)} cm`],
        [disc.prueba.nombre, ev.prueba.map((s) => s.acciones).join(" · ")],
      ]} />
      <section className="tarjeta datos">
        <h2>Equipo</h2>
        {equipo.length
          ? <ul className="chips">{equipo.map((e) => <li key={e}>{e}</li>)}</ul>
          : <p className="ayuda">Sin equipo: todo con peso corporal.</p>}
      </section>
      <Bloque titulo="Competencia" filas={[
        ["Nombre", c.nombre || "—"],
        ["Fecha", fechaLegible(c.fecha)],
        ["Lugar", `${c.ciudad} · ${c.altitudM.toLocaleString("es-CO")} m`],
        ["Categoría", c.categoriaKg == null ? "Abierta" : `-${c.categoriaKg} kg`],
        ["Prioridad", PRIORIDAD[c.prioridad]],
        ["Empezó a entrenar", fechaLegible(guardado.inicio)],
      ]} />

      <section className="tarjeta zona-peligro">
        <h2>¿Necesitas cambiar algo?</h2>
        <p className="ayuda">Para cambiar la evaluación, el equipo o la competencia hay que eliminar este plan y crear uno nuevo. Tus datos se conservan para que solo corrijas lo necesario.</p>
        <button className="peligro" onClick={() => setConfirmando(true)}>Eliminar plan</button>
      </section>

      {confirmando && (
        <Dialogo
          titulo="¿Eliminar tu plan?" confirmar="Sí, eliminar" peligro
          onCancelar={() => setConfirmando(false)}
          onConfirmar={() => { setConfirmando(false); onEliminar(); }}
        >
          <p>Se borra el plan de {disc.nombre.split(" (")[0].toLowerCase()} para {c.nombre || "tu competencia"}. Esto no se puede deshacer.</p>
          <p>Volverás a los pasos de creación con tus datos actuales, listos para corregir.</p>
        </Dialogo>
      )}
    </>
  );
}

function Bloque({ titulo, filas }: { titulo: string; filas: [string, string][] }) {
  return (
    <section className="tarjeta datos">
      <h2>{titulo}</h2>
      <dl>
        {filas.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}
