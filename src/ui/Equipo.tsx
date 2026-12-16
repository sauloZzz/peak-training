import type { ReactNode } from "react";
import {
  CARGAS_INICIALES, DISCOS_OLIMPICOS, EQUIPOS, OPCIONES_MANCUERNA_MAX, OPCIONES_PESA_RUSA, PRESETS_EQUIPO, variantes, type InfoEquipo,
} from "../motor/equipo";
import type { Cargas, Equipo, Evaluacion } from "../motor/tipos";
import { Icono } from "./iconos";

const kg = (n: number) => `${n}`.replace(".", ",");
const GRUPOS = [...new Set(EQUIPOS.map((e) => e.grupo))];

/** Lista para marcar el equipo disponible, con sus pesos, y ver cómo cambian los ejercicios principales. */
export function SelectorEquipo(props: {
  equipo: Equipo[];
  cargas: Cargas;
  rm: Evaluacion["rm"];
  onChange: (equipo: Equipo[], cargas: Cargas) => void;
}) {
  const { equipo, cargas, rm } = props;
  const setEquipo = (e: Equipo[]) => props.onChange(e, cargas);
  const setCargas = (c: Partial<Cargas>) => props.onChange(equipo, { ...cargas, ...c });
  const alternar = (id: Equipo) => setEquipo(equipo.includes(id) ? equipo.filter((x) => x !== id) : [...equipo, id]);
  const igual = (a: Equipo[]) => a.length === equipo.length && a.every((x) => equipo.includes(x));

  const v = variantes(equipo, cargas, rm);
  const ejemplos: [string, [string, string]][] = [
    ["Sentadilla", v.sentadilla(4, 6, 0.75)],
    ["Peso muerto", v.pesoMuerto(4, 5, 0.75)],
    ["Press de banca", v.pressBanca(4, 6, 0.75)],
    ["Dominadas", v.dominadas(4)],
    ["Cargada", v.cargada("Cargada", "5×3")],
  ];

  /** Controles extra de cada implemento, visibles solo si está marcado. */
  const ajustes: Partial<Record<Equipo, ReactNode>> = {
    barra: (
      <Opciones etiqueta="Peso de la barra" valor={cargas.barraKg} opciones={[[20, "20 kg (masculina, 2,20 m)"], [15, "15 kg (femenina o técnica, 2,01 m)"]]} onChange={(barraKg) => setCargas({ barraKg })} />
    ),
    barraHex: <Opciones etiqueta="Peso de la barra" valor={cargas.barraHexKg} opciones={[[20, "20 kg"], [25, "25 kg"]]} onChange={(barraHexKg) => setCargas({ barraHexKg })} />,
    smith: <Opciones etiqueta="Barra vacía" valor={cargas.smithKg} opciones={[[10, "10 kg"], [15, "15 kg"], [20, "20 kg"]]} onChange={(smithKg) => setCargas({ smithKg })} />,
    discos: (
      <div className="ajuste">
        <span>¿Qué discos hay?</span>
        <div className="chips-sel">
          {DISCOS_OLIMPICOS.map((d) => {
            const activo = cargas.discos.includes(d);
            return (
              <button key={d} type="button" aria-pressed={activo} className={activo ? "activo" : ""}
                onClick={() => setCargas({ discos: activo ? cargas.discos.filter((x) => x !== d) : [...cargas.discos, d] })}>
                {kg(d)}
              </button>
            );
          })}
        </div>
      </div>
    ),
    mancuernas: (
      <>
        <Opciones etiqueta="La más pesada" valor={cargas.mancuernasMaxKg} opciones={OPCIONES_MANCUERNA_MAX.map((n) => [n, `${kg(n)} kg`])} onChange={(mancuernasMaxKg) => setCargas({ mancuernasMaxKg })} />
        <label className="ajuste en-linea">
          <input type="checkbox" checked={cargas.mancuernasLigeras} onChange={(e) => setCargas({ mancuernasLigeras: e.target.checked })} />
          <span>También ligeras de 1 a 5 kg (vinilo o neopreno)</span>
        </label>
        <p className="ajuste-nota">Se asume el rango de 2,5 en 2,5 kg hasta la más pesada.</p>
      </>
    ),
    pesaRusa: <Opciones etiqueta="La más pesada" valor={cargas.pesaRusaKg} opciones={OPCIONES_PESA_RUSA.map((n) => [n, `${n} kg`])} onChange={(pesaRusaKg) => setCargas({ pesaRusaKg })} />,
  };

  return (
    <>
      <p className="ayuda">
        Marca lo que tienes a mano y sus pesos. Cada ejercicio pasa a la mejor variante que puedas hacer, y las cargas se redondean
        a lo que de verdad puedes montar. Lo <em>recomendado</em> es lo ideal para un deportista de combate.
      </p>
      <div className="presets">
        {PRESETS_EQUIPO.map((p) => (
          <button key={p.nombre} className={igual(p.equipo) ? "activo" : ""} onClick={() => props.onChange(p.equipo, { ...CARGAS_INICIALES, barraKg: cargas.barraKg, ...p.cargas })}>
            {p.nombre}
          </button>
        ))}
      </div>

      {GRUPOS.map((g) => (
        <section key={g} className="grupo-equipo">
          <h3>{g}</h3>
          <ul className="equipo">
            {EQUIPOS.filter((e) => e.grupo === g).map((e) => (
              <Item key={e.id} info={e} marcado={equipo.includes(e.id)} onAlternar={() => alternar(e.id)}>
                {equipo.includes(e.id) && ajustes[e.id]}
              </Item>
            ))}
          </ul>
        </section>
      ))}

      <h3>Así quedan tus ejercicios</h3>
      <p className="ayuda">Ejemplo con tu RM, en una semana de fuerza máxima (75%).</p>
      <ul className="reemplazos">
        {ejemplos.map(([original, [nombre, detalle]]) => (
          <li key={original} className={original === nombre ? "" : "cambia"}>
            <span>{original}{original !== nombre && <> → <strong>{nombre}</strong></>}</span>
            <small>{detalle}</small>
          </li>
        ))}
      </ul>
      {!v.barra && (
        <p className="ayuda nota">
          Sin barra olímpica, las cargas son aproximadas (calculadas desde tu RM con barra) y se ajustan por repeticiones en reserva:
          si te sobran más repeticiones de las indicadas, sube el peso.
        </p>
      )}
    </>
  );
}

function Item({ info, marcado, onAlternar, children }: { info: InfoEquipo; marcado: boolean; onAlternar: () => void; children?: ReactNode }) {
  return (
    <li className={marcado ? "marcado" : ""}>
      <label>
        <input type="checkbox" checked={marcado} onChange={onAlternar} />
        <span className="caja" aria-hidden="true"><Icono nombre="check" /></span>
        <span className="texto">
          <strong>{info.nombre} {info.recomendado && <span className="recomendado">(recomendado)</span>}</strong>
          <span>{info.uso}</span>
        </span>
      </label>
      {children && <div className="ajustes">{children}</div>}
    </li>
  );
}

function Opciones({ etiqueta, valor, opciones, onChange }: { etiqueta: string; valor: number; opciones: [number, string][]; onChange: (v: number) => void }) {
  return (
    <label className="ajuste">
      <span>{etiqueta}</span>
      <select value={valor} onChange={(e) => onChange(+e.target.value)}>
        {opciones.map(([n, t]) => <option key={n} value={n}>{t}</option>)}
      </select>
    </label>
  );
}
