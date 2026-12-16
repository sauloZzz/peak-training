import type { ReactNode } from "react";
import {
  BANDAS, CARGAS_INICIALES, DISCOS_ESTANDAR, DISCOS_FRACCIONALES, DISCOS_OLIMPICOS, EQUIPOS, kg, MANCUERNAS_ESTANDAR,
  MANCUERNAS_LIGERAS, MANCUERNAS_PESADAS, MODELOS_SELECTOR, opcionesMancuerna, PESAS_RUSAS, PRESETS_EQUIPO, variantes, type InfoEquipo,
} from "../motor/equipo";
import type { Cargas, Equipo, Evaluacion } from "../motor/tipos";
import { Icono } from "./iconos";

const GRUPOS = [...new Set(EQUIPOS.map((e) => e.grupo))];

/** Lista para marcar el equipo disponible, con sus pesos, y ver cómo cambian los ejercicios principales. */
export function SelectorEquipo(props: {
  equipo: Equipo[];
  cargas: Cargas;
  rm: Evaluacion["rm"];
  onChange: (equipo: Equipo[], cargas: Cargas) => void;
}) {
  const { equipo, cargas: c, rm } = props;
  const setCargas = (cambio: Partial<Cargas>) => props.onChange(equipo, { ...c, ...cambio });
  /** Al marcar una barra se marcan también sus discos: sin ellos no sirve y el plan caería a peso corporal. */
  const DISCOS_DE: Partial<Record<Equipo, Equipo>> = { barra: "discos", barraHex: "discos", smith: "discos", barraRecta: "discosEstandar", mancuernasArmables: "discosEstandar" };
  const alternar = (id: Equipo) => {
    if (equipo.includes(id)) return props.onChange(equipo.filter((x) => x !== id), c);
    const discos = DISCOS_DE[id];
    props.onChange([...new Set([...equipo, id, ...(discos ? [discos] : [])])], c);
  };
  const igual = (a: Equipo[]) => a.length === equipo.length && a.every((x) => equipo.includes(x));

  const v = variantes(equipo, c, rm);
  const ejemplos: [string, [string, string]][] = [
    ["Sentadilla", v.sentadilla(4, 6, 0.75)],
    ["Peso muerto", v.pesoMuerto(4, 5, 0.75)],
    ["Press de banca", v.pressBanca(4, 6, 0.75)],
    ["Dominadas", v.dominadas(4)],
    ["Cargada", v.cargada("Cargada", "5×3")],
  ];
  const mancuernas = opcionesMancuerna(equipo, c);
  const faltanEstandar = equipo.some((e) => e === "barraRecta" || e === "mancuernasArmables") && !equipo.includes("discosEstandar");
  const faltanOlimpicos = equipo.some((e) => e === "barra" || e === "barraHex" || e === "smith") && !equipo.includes("discos");

  const num = (lista: number[]) => lista.map((n): [number, string] => [n, kg(n)]);
  /** Controles de peso de cada implemento, visibles solo si está marcado. */
  const ajustes: Partial<Record<Equipo, ReactNode>> = {
    barra: <Chips etiqueta="¿Qué barras hay?" multiple valores={c.barrasOlimpicas} opciones={[[20, "20 kg · masculina, 2,20 m"], [15, "15 kg · femenina o técnica, 2,01 m"]]} onChange={(barrasOlimpicas) => setCargas({ barrasOlimpicas })} />,
    barraHex: <Chips etiqueta="Peso de la barra" valores={[c.barraHexKg]} opciones={[[20, "20 kg"], [25, "25 kg"]]} onChange={([barraHexKg]) => setCargas({ barraHexKg })} />,
    barraRecta: <Chips etiqueta="Peso de la barra vacía" valores={[c.barraRectaKg]} opciones={[[6, "6 kg"], [8, "8 kg"], [10, "10 kg"]]} onChange={([barraRectaKg]) => setCargas({ barraRectaKg })} />,
    smith: <Chips etiqueta="Barra vacía (según la marca)" valores={[c.smithKg]} opciones={[[10, "10 kg"], [15, "15 kg"], [20, "20 kg"]]} onChange={([smithKg]) => setCargas({ smithKg })} />,
    discos: (
      <>
        <Chips etiqueta="¿Qué discos hay? (kg)" multiple valores={c.discosOlimpicos} opciones={num(DISCOS_OLIMPICOS)} onChange={(discosOlimpicos) => setCargas({ discosOlimpicos })} />
        <Chips etiqueta="Fraccionales: progresiones finas (kg)" multiple valores={c.discosOlimpicos} opciones={num(DISCOS_FRACCIONALES)} onChange={(discosOlimpicos) => setCargas({ discosOlimpicos })} />
      </>
    ),
    discosEstandar: <Chips etiqueta="¿Qué discos hay? (kg)" multiple valores={c.discosEstandar} opciones={num(DISCOS_ESTANDAR)} onChange={(discosEstandar) => setCargas({ discosEstandar })} />,
    mancuernas: (
      <>
        <Chips etiqueta="Ligeras: vinilo o neopreno (kg)" multiple valores={c.mancuernasFijas} opciones={num(MANCUERNAS_LIGERAS)} onChange={(mancuernasFijas) => setCargas({ mancuernasFijas })} />
        <Chips etiqueta="Medias: de 2,5 en 2,5 hasta 30 (kg)" multiple valores={c.mancuernasFijas} opciones={num(MANCUERNAS_ESTANDAR)} onChange={(mancuernasFijas) => setCargas({ mancuernasFijas })} />
        <Chips etiqueta="Pesadas: gimnasios grandes (kg)" multiple valores={c.mancuernasFijas} opciones={num(MANCUERNAS_PESADAS)} onChange={(mancuernasFijas) => setCargas({ mancuernasFijas })} />
        <div className="atajos">
          <button type="button" onClick={() => setCargas({ mancuernasFijas: [...new Set([...c.mancuernasFijas, ...MANCUERNAS_ESTANDAR.filter((m) => m >= 5)])] })}>Marcar de 5 a 30</button>
          <button type="button" onClick={() => setCargas({ mancuernasFijas: [] })}>Quitar todas</button>
        </div>
      </>
    ),
    mancuernasArmables: (
      <>
        <Chips etiqueta="Peso de cada barra corta" valores={[c.armableBarraKg]} opciones={[[1.5, "1,5 kg"], [2, "2 kg"], [2.5, "2,5 kg"]]} onChange={([armableBarraKg]) => setCargas({ armableBarraKg })} />
        <Chips etiqueta="Kit de discos (total)" valores={[c.armableKitKg]} opciones={[[20, "20 kg"], [30, "30 kg"], [50, "50 kg"]]} onChange={([armableKitKg]) => setCargas({ armableKitKg })} />
        <p className="ajuste-nota">Se cargan con los discos estándar que marques arriba.</p>
      </>
    ),
    mancuernasSelector: (
      <Chips etiqueta="Rango del modelo" valores={[c.selectorModelo]} opciones={(Object.keys(MODELOS_SELECTOR) as Cargas["selectorModelo"][]).map((m) => [m, `${m.replace("-", " a ")} kg`])} onChange={([selectorModelo]) => setCargas({ selectorModelo })} />
    ),
    pesaRusa: <Chips etiqueta="¿Cuáles tienes? (kg)" multiple valores={c.pesasRusas} opciones={num(PESAS_RUSAS)} onChange={(pesasRusas) => setCargas({ pesasRusas })} />,
    bandas: <Chips etiqueta="¿Qué tensiones tienes?" multiple valores={c.bandas} opciones={BANDAS.map((b) => [b.id, b.nombre])} onChange={(bandas) => setCargas({ bandas })} />,
    chaleco: <Chips etiqueta="Peso del chaleco" multiple valores={c.chalecoKg} opciones={[[10, "10 kg"], [20, "20 kg"]]} onChange={(chalecoKg) => setCargas({ chalecoKg })} />,
  };

  return (
    <>
      <p className="ayuda">
        Marca lo que tienes a mano y sus pesos. Cada ejercicio pasa a la mejor variante que puedas hacer, y las cargas salen
        con la barra, los discos o la mancuerna exacta que tienes. Lo <em>recomendado</em> es lo ideal para un deportista de combate.
      </p>
      <div className="presets">
        {PRESETS_EQUIPO.map((p) => (
          <button key={p.nombre} className={igual(p.equipo) ? "activo" : ""} onClick={() => props.onChange(p.equipo, { ...CARGAS_INICIALES, ...p.cargas })}>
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
          {g === "Discos" && faltanOlimpicos && <p className="ayuda error">La barra olímpica, la hexagonal y la Smith necesitan discos olímpicos: márcalos para usarlas.</p>}
          {g === "Discos" && faltanEstandar && <p className="ayuda error">La barra recta y las mancuernas armables necesitan discos estándar: márcalos para usarlas.</p>}
          {g === "Mancuernas y pesas" && mancuernas.length > 0 && (
            <p className="ayuda">Mancuernas disponibles: {[...new Set(mancuernas.map((m) => m.kg))].map(kg).join(" · ")} kg.</p>
          )}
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
          Sin barra, las cargas de mancuerna son aproximadas (calculadas desde tu RM con barra) y se ajustan por repeticiones en reserva:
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

/**
 * Fichas marcables. Con `multiple`, cada ficha se marca o desmarca sin tocar las demás (y conserva valores de otras listas
 * que compartan el mismo arreglo, como los discos fraccionales). Sin `multiple`, se elige una sola.
 */
function Chips<T extends string | number>(props: { etiqueta: string; valores: T[]; opciones: [T, string][]; multiple?: boolean; onChange: (v: T[]) => void }) {
  const { valores, multiple } = props;
  return (
    <fieldset className="ajuste">
      <legend>{props.etiqueta}</legend>
      <div className="chips-sel">
        {props.opciones.map(([valor, texto]) => {
          const activo = valores.includes(valor);
          return (
            <button
              key={String(valor)} type="button" role={multiple ? "checkbox" : "radio"} aria-checked={activo} className={activo ? "activo" : ""}
              onClick={() => props.onChange(multiple ? (activo ? valores.filter((x) => x !== valor) : [...valores, valor]) : [valor])}
            >
              {multiple && <Icono nombre="check" />}{texto}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
