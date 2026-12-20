import { useMemo } from "react";
import { obtenerDisciplina } from "../disciplinas";
import { diasEntre, fechaLegible, hoyIso } from "../motor/fechas";
import { generarPlan, NOMBRE_FASE } from "../motor/plan";
import type { PlanConId } from "../nube/repositorio";
import { Icono } from "./iconos";
import { LogoPeak, SimboloPeak } from "./Logo";
import { semanaDeHoy } from "./Inicio";

/** El feed: los planes que el usuario ha creado, del más reciente al más antiguo. */
export function MisPlanes(props: {
  planes: PlanConId[] | null;
  nombre: string;
  cuenta?: { correo: string; foto?: string | null; onCerrarSesion: () => void };
  modoPrueba: boolean;
  onAbrir: (id: string) => void;
  onCrear: () => void;
}) {
  const { planes } = props;
  return (
    <div className="feed">
      <header className="feed-cabecera">
        <LogoPeak className="logo-barra" />
        {props.cuenta && (
          <details className="cuenta">
            <summary aria-label="Tu cuenta">
              {props.cuenta.foto ? <img src={props.cuenta.foto} alt="" referrerPolicy="no-referrer" /> : <span>{(props.nombre || props.cuenta.correo).charAt(0).toUpperCase()}</span>}
            </summary>
            <div className="cuenta-menu">
              <p>{props.cuenta.correo}</p>
              <button className="peligro" onClick={props.cuenta.onCerrarSesion}>Cerrar sesión</button>
            </div>
          </details>
        )}
      </header>
      <h1 className="entrar">{props.nombre ? `Hola, ${props.nombre.split(" ")[0]}` : "Mis planes"}</h1>
      <p className="ayuda">
        {planes?.length ? "Tus planes de entrenamiento. Abre uno para ver tu semana." : "Aún no tienes planes. Crea el primero: el motor arma tu preparación completa hasta la competencia."}
      </p>
      {props.modoPrueba && (
        <p className="aviso-prueba">Modo de prueba: sin cuenta, los datos quedan solo en este navegador.</p>
      )}

      <button className="boton-grande crear" onClick={props.onCrear}><Icono nombre="mas" /> Crear nuevo plan</button>

      {planes === null ? (
        <p className="ayuda centrado">Cargando tus planes…</p>
      ) : (
        <ul className="lista-planes">
          {planes.map((p, i) => <TarjetaPlan key={p.id} plan={p} orden={i} onAbrir={() => props.onAbrir(p.id)} />)}
        </ul>
      )}
    </div>
  );
}

function TarjetaPlan({ plan: g, orden, onAbrir }: { plan: PlanConId; orden: number; onAbrir: () => void }) {
  const disc = obtenerDisciplina(g.atleta.disciplinaId);
  const plan = useMemo(() => {
    try { return generarPlan(g.atleta, g.ev, g.comp, disc, g.inicio); } catch { return null; }
  }, [g, disc]);
  const hoy = hoyIso();
  const faltan = diasEntre(hoy, g.comp.fecha);
  const total = Math.max(1, diasEntre(g.inicio, g.comp.fecha));
  const avance = Math.min(100, Math.max(0, Math.round((diasEntre(g.inicio, hoy) / total) * 100)));
  const semana = plan ? plan.semanas[semanaDeHoy(plan)] : null;
  const estado = faltan < 0 ? "terminado" : hoy < g.inicio ? "proximo" : "en-curso";

  return (
    <li style={{ animationDelay: `${orden * 60}ms` }}>
      <button className={`tarjeta-plan ${estado}`} onClick={onAbrir}>
        <span className="tarjeta-plan-icono"><SimboloPeak /></span>
        <span className="tarjeta-plan-texto">
          <span className="disciplina">{disc.nombre.split(" (")[0]}</span>
          <strong>{g.comp.nombre || "Preparación"}</strong>
          <span>{fechaLegible(g.comp.fecha)} · {g.comp.ciudad}</span>
          <span className="barra-avance" aria-hidden="true"><span style={{ width: `${avance}%` }} /></span>
          <small>
            {estado === "terminado" ? "Terminado" : estado === "proximo" ? `Empieza el ${fechaLegible(g.inicio)}` : semana ? `${NOMBRE_FASE[semana.fase]} · semana ${semana.numero} de ${plan!.semanas.length}` : ""}
            {" · "}creado el {fechaLegible(g.creadoEl)}
          </small>
        </span>
        <span className="tarjeta-plan-dias">
          {faltan > 0 ? <><strong>{faltan}</strong><small>días</small></> : faltan === 0 ? <strong>Hoy</strong> : <Icono nombre="check" />}
        </span>
      </button>
    </li>
  );
}
