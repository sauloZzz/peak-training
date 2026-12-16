import { EQUIPOS, PRESETS_EQUIPO, variantes } from "../motor/equipo";
import type { Equipo, Evaluacion } from "../motor/tipos";
import { Icono } from "./iconos";

/** Lista para marcar el equipo disponible y ver cómo cambian los ejercicios principales. */
export function SelectorEquipo({ equipo, rm, onChange }: { equipo: Equipo[]; rm: Evaluacion["rm"]; onChange: (e: Equipo[]) => void }) {
  const alternar = (id: Equipo) => onChange(equipo.includes(id) ? equipo.filter((x) => x !== id) : [...equipo, id]);
  const igual = (a: Equipo[]) => a.length === equipo.length && a.every((x) => equipo.includes(x));
  const v = variantes(equipo, rm);
  const resumen: [string, string][] = [
    ["Sentadilla", v.sentadilla(4, 6, 0.75)[0]],
    ["Peso muerto", v.pesoMuerto(4, 5, 0.75)[0]],
    ["Press de banca", v.pressBanca(4, 6, 0.75)[0]],
    ["Remo", v.remo(4, 8)[0]],
    ["Dominadas", v.dominadas(4)[0]],
    ["Cargada", v.cargada("Cargada", "5×3")[0]],
    ["Saltos al cajón", v.cajon.charAt(0).toUpperCase() + v.cajon.slice(1)],
  ];

  return (
    <>
      <p className="ayuda">
        Marca lo que tienes a mano. Cada ejercicio se cambia por la mejor variante que puedas hacer, con el mismo objetivo.
        Lo marcado como <em>recomendado</em> es lo ideal para un deportista de combate.
      </p>
      <div className="presets">
        {PRESETS_EQUIPO.map((p) => (
          <button key={p.nombre} className={igual(p.equipo) ? "activo" : ""} onClick={() => onChange(p.equipo)}>{p.nombre}</button>
        ))}
      </div>
      <ul className="equipo">
        {EQUIPOS.map((e) => {
          const marcado = equipo.includes(e.id);
          return (
            <li key={e.id}>
              <label className={marcado ? "marcado" : ""}>
                <input type="checkbox" checked={marcado} onChange={() => alternar(e.id)} />
                <span className="caja" aria-hidden="true"><Icono nombre="check" /></span>
                <span className="texto">
                  <strong>{e.nombre} {e.recomendado && <span className="recomendado">(recomendado)</span>}</strong>
                  <span>{e.uso}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <h3>Así quedan tus ejercicios</h3>
      <ul className="reemplazos">
        {resumen.map(([original, nuevo]) => (
          <li key={original} className={original === nuevo ? "" : "cambia"}>
            <span>{original}</span>
            <strong>{original === nuevo ? "Igual" : nuevo}</strong>
          </li>
        ))}
      </ul>
      {!v.barra && (
        <p className="ayuda nota">
          Sin barra, las cargas son aproximadas (calculadas desde tu RM con barra) y se ajustan por repeticiones en reserva:
          si te sobran más repeticiones de las indicadas, sube el peso.
        </p>
      )}
    </>
  );
}
