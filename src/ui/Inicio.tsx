import { useState } from "react";
import { obtenerDisciplina } from "../disciplinas";
import { ejercicio } from "../ejercicios/catalogo";
import { Figura } from "../ejercicios/Figura";
import { diasEntre, fechaLegible, hoyIso } from "../motor/fechas";
import { NOMBRE_FASE } from "../motor/plan";
import type { Dia, Plan } from "../motor/tipos";
import { FichaEjercicio } from "./FichaEjercicio";
import { Icono } from "./iconos";
import { LogoPeak, SimboloPeak } from "./Logo";

const entrena = (d: Dia) => !d.sesiones.every((s) => s.titulo === "Descanso");

/** Semana que se muestra al abrir: la de hoy, la primera si el plan aún no empieza o la última si ya terminó. */
export function semanaDeHoy(plan: Plan): number {
  const hoy = hoyIso();
  const i = plan.semanas.findIndex((s) => s.dias.some((d) => d.fecha === hoy));
  if (i >= 0) return i;
  return hoy < plan.semanas[0].dias[0].fecha ? 0 : plan.semanas.length - 1;
}

/** Pantalla de inicio con el plan ya creado: tu programa, esta semana y el entrenamiento de hoy. */
export function Inicio({ plan, disciplinaId, onAbrirDia }: { plan: Plan; disciplinaId: string; onAbrirDia: (fecha?: string) => void }) {
  const [movilidad, setMovilidad] = useState(false);
  const hoy = hoyIso();
  const idx = semanaDeHoy(plan);
  const semana = plan.semanas[idx];
  const disc = obtenerDisciplina(disciplinaId);
  const diasCompetir = diasEntre(hoy, plan.competencia.fecha);
  const semanasRestantes = plan.semanas.length - idx;
  const diaHoy = semana.dias.find((d) => d.fecha === hoy);
  const empieza = plan.semanas[0].dias[0].fecha;
  const fichaMovilidad = ejercicio("movilidad")!;
  // Número de día de entrenamiento dentro de la semana (Día 1, Día 2…), como en los programas de gimnasio.
  let n = 0;
  const filas = semana.dias.filter(entrena).map((d) => ({ d, n: ++n }));

  return (
    <div className="inicio">
      <div className="inicio-logo"><LogoPeak /></div>

      <section className="panel">
        <h2 className="panel-titulo"><Icono nombre="competencia" /> Mi programa</h2>
        <button className="programa" onClick={() => onAbrirDia()}>
          <span className="programa-icono"><SimboloPeak /></span>
          <span className="programa-texto">
            <strong>{disc.nombre.split(" (")[0]} · {plan.competencia.nombre || "Preparación"}</strong>
            <span>{NOMBRE_FASE[semana.fase]} · semana {semana.numero} de {plan.semanas.length}</span>
            {diasCompetir > 0 && <span>{diasCompetir} días para competir</span>}
          </span>
          <span className="programa-restante">
            {diasCompetir > 0 ? <>{semanasRestantes} {semanasRestantes === 1 ? "semana" : "semanas"}<small>restantes</small></> : diasCompetir === 0 ? "Hoy compites" : "Terminado"}
          </span>
        </button>
      </section>

      <section className="panel">
        <h2 className="panel-titulo"><Icono nombre="plan" /> Esta semana</h2>
        {hoy < empieza && <p className="panel-nota">Empiezas el {fechaLegible(empieza)}.</p>}
        <ul className="semana-lista">
          {filas.map(({ d, n: k }) => (
            <li key={d.fecha}>
              <button className={`fila-dia ${d.fecha === hoy ? "es-hoy" : ""} ${d.fecha < hoy ? "pasado" : ""}`} onClick={() => onAbrirDia(d.fecha)}>
                <span className="fila-dia-nombre">{d.nombreDia}{d.fecha === hoy && <em>Hoy</em>}</span>
                <span className="fila-dia-texto">
                  <strong>{d.esCompetencia ? "Día de competencia" : d.sesiones.map((s) => s.titulo).join(" · ")}</strong>
                  <small>{NOMBRE_FASE[semana.fase]} · Semana {semana.numero} · Día {k}</small>
                </span>
                <Icono nombre="adelante" className="flecha" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <button className="boton-grande" onClick={() => onAbrirDia(diaHoy?.fecha)}>
        {diaHoy && entrena(diaHoy) ? "Entrenamiento de hoy" : diaHoy ? "Hoy descansas · ver semana" : "Ver mi programa"}
      </button>

      <h2 className="inicio-subtitulo">Movilidad diaria</h2>
      <button className="movilidad" onClick={() => setMovilidad(true)}>
        <span className="movilidad-figura"><Figura animacion={fichaMovilidad.animacion} animar titulo={fichaMovilidad.nombre} /></span>
        <span className="movilidad-texto">
          <strong>10' antes de cada sesión</strong>
          <span>Cadera, isquiotibiales y aductores: la flexibilidad que más pesa en {disc.nombre.split(" (")[0].toLowerCase()}.</span>
        </span>
        <span className="play grande"><Icono nombre="play" /></span>
      </button>

      {movilidad && (
        <FichaEjercicio
          ejercicio={fichaMovilidad}
          bloque={{ nombre: "Movilidad diaria", detalle: "10' antes de cada sesión: balanceos de pierna, zancada con giro y sentadilla profunda sostenida." }}
          onCerrar={() => setMovilidad(false)}
        />
      )}
    </div>
  );
}
