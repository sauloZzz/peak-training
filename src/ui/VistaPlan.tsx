import { useMemo, useState, type CSSProperties } from "react";
import { ejerciciosEn, type Ejercicio } from "../ejercicios/catalogo";
import { Figura } from "../ejercicios/Figura";
import { aFecha, diasEntre, fechaLegible, hoyIso, indiceDiaSemana, sumarDias } from "../motor/fechas";
import { NOMBRE_FASE } from "../motor/plan";
import type { Bloque, Dia, Plan, Semana, Sesion } from "../motor/tipos";
import { FichaEjercicio } from "./FichaEjercicio";
import { Icono } from "./iconos";

const LETRAS = ["L", "M", "X", "J", "V", "S", "D"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const NOMBRE_MESOCICLO = { adaptacion: "Adaptación", general: "Preparación general", especifico: "Específico" };

const fechaLarga = (d: Dia) => `${d.nombreDia} ${Number(d.fecha.slice(8))} de ${MESES[aFecha(d.fecha).getUTCMonth()]}`;
const descansa = (d: Dia) => d.sesiones.every((s) => s.titulo === "Descanso");

/** Semana y día que se muestran al abrir: hoy si cae dentro del plan; si no, el primer día. */
function posicionInicial(plan: Plan, fecha?: string): [number, string] {
  const hoy = fecha ?? hoyIso();
  for (let i = 0; i < plan.semanas.length; i++) {
    if (plan.semanas[i].dias.some((d) => d.fecha === hoy)) return [i, hoy];
  }
  return [0, plan.semanas[0].dias[0].fecha];
}

export function VistaPlan({ plan, fechaInicial }: { plan: Plan; fechaInicial?: string }) {
  const [inicial] = useState(() => posicionInicial(plan, fechaInicial));
  const [semanaIdx, setSemanaIdx] = useState(inicial[0]);
  const [fecha, setFecha] = useState(inicial[1]);
  const [ficha, setFicha] = useState<{ e: Ejercicio; b: Bloque } | null>(null);
  /** Hacia dónde se movió el usuario, para que la transición entre por el lado correcto. */
  const [direccion, setDireccion] = useState<"adelante" | "atras">("adelante");

  const idx = Math.min(semanaIdx, plan.semanas.length - 1);
  const semana = plan.semanas[idx];
  const dia = semana.dias.find((d) => d.fecha === fecha) ?? semana.dias[0];
  const hoy = hoyIso();
  const faltan = diasEntre(hoy, plan.competencia.fecha);
  const lunes = sumarDias(semana.dias[0].fecha, -indiceDiaSemana(semana.dias[0].fecha));
  const alertas = plan.avisos.filter((a) => a.nivel !== "ok").length;

  const elegirDia = (f: string) => {
    setDireccion(f >= dia.fecha ? "adelante" : "atras");
    setFecha(f);
  };
  const irASemana = (i: number) => {
    const s = plan.semanas[i];
    setDireccion(i >= idx ? "adelante" : "atras");
    setSemanaIdx(i);
    setFecha(s.dias.find((d) => !descansa(d))?.fecha ?? s.dias[0].fecha);
  };

  return (
    <>
      <section className="portada">
        <svg className="portada-monte" viewBox="0 0 122 96" aria-hidden="true"><path d="M12 88 L66 16 L116 88 Z" /></svg>
        <p className="sobre">{plan.competencia.nombre || "Tu competencia"} · {fechaLegible(plan.competencia.fecha)}</p>
        <p className="cuenta">
          {faltan > 0 ? <><strong>{faltan}</strong> días para la cima</> : faltan === 0 ? <strong>Hoy compites</strong> : "Competencia terminada"}
        </p>
        <p className="sobre">{plan.semanas.length} semanas · {plan.competencia.ciudad}, {plan.competencia.altitudM.toLocaleString("es-CO")} m</p>
        <Macrociclo plan={plan} actual={idx} onElegir={irASemana} />
      </section>

      <details className="tarjeta analisis">
        <summary>
          Análisis de tu evaluación y avisos
          {alertas > 0 && <span className="insignia"><Icono nombre="aviso" /> {alertas}</span>}
        </summary>
        <div className="metricas">
          <Metrica valor={`${plan.metricas.masaMagraKg} kg`} etiqueta="Masa magra" />
          <Metrica valor={`${plan.metricas.accionesTotales}`} etiqueta="Acciones en el test" />
          <Metrica valor={`${plan.metricas.indiceFatigaPct}%`} etiqueta="Índice de fatiga" />
          <Metrica valor={plan.metricas.recuperacionMediaLpm != null ? `${plan.metricas.recuperacionMediaLpm} lpm` : "—"} etiqueta="Recuperación media" />
          <Metrica valor={`${plan.metricas.sentadillaRelativa}×`} etiqueta="Sentadilla / peso" />
        </div>
        <ul className="avisos">
          {plan.avisos.map((a, i) => <li key={i} className={a.nivel}><strong>{a.tema}:</strong> {a.mensaje}</li>)}
        </ul>
      </details>

      <section className="calendario">
        <div className="semana-nav">
          <button aria-label="Semana anterior" disabled={idx === 0} onClick={() => irASemana(idx - 1)}><Icono nombre="atras" /></button>
          <div>
            <strong>Semana {semana.numero} de {plan.semanas.length}</strong>
            <span className={`fase-pill fase-${semana.fase}`}>{NOMBRE_FASE[semana.fase]}</span>
          </div>
          <button aria-label="Semana siguiente" disabled={idx === plan.semanas.length - 1} onClick={() => irASemana(idx + 1)}><Icono nombre="adelante" /></button>
        </div>
        <div key={idx} className={`dias-semana deslizar-${direccion}`} role="tablist" aria-label="Días de la semana">
          {LETRAS.map((letra, i) => {
            const f = sumarDias(lunes, i);
            const d = semana.dias.find((x) => x.fecha === f);
            const clases = ["dia-chip", d?.fecha === dia.fecha && "activo", f === hoy && "hoy", d?.esCompetencia && "competencia", d && descansa(d) && "libre"];
            return (
              <button
                key={f} role="tab" aria-selected={d?.fecha === dia.fecha} disabled={!d}
                className={clases.filter(Boolean).join(" ")} onClick={() => d && elegirDia(d.fecha)}
              >
                <span className="letra">{letra}</span>
                <span className="numero">{Number(f.slice(8))}</span>
                <span className="punto" />
              </button>
            );
          })}
        </div>
      </section>

      <p className="objetivo">
        <span>Mesociclo {semana.mesociclo} · {NOMBRE_MESOCICLO[semana.tipoMesociclo]}</span>
        {semana.objetivo}. <em>{semana.carga}.</em>
      </p>

      <section key={dia.fecha} className={`dia-detalle deslizar-${direccion}`} aria-live="polite">
        <h2>{fechaLarga(dia)}{dia.fecha === hoy && <span className="hoy-pill">Hoy</span>}</h2>
        {dia.sesiones.map((s, i) => <TarjetaSesion key={i} orden={i} sesion={s} competencia={dia.esCompetencia} onAbrir={(e, b) => setFicha({ e, b })} />)}
      </section>

      {ficha && <FichaEjercicio ejercicio={ficha.e} bloque={ficha.b} onCerrar={() => setFicha(null)} />}
    </>
  );
}

function TarjetaSesion({ sesion, competencia, orden, onAbrir }: { sesion: Sesion; competencia?: boolean; orden: number; onAbrir: (e: Ejercicio, b: Bloque) => void }) {
  return (
    <article className={`sesion ${competencia ? "competencia" : ""}`} style={{ "--orden": orden } as CSSProperties}>
      <header>
        <span className="momento">{sesion.momento === "AM" ? "Mañana" : sesion.momento === "PM" ? "Tarde" : "Todo el día"}</span>
        <h3>{sesion.titulo}</h3>
      </header>
      <ul className="bloques">
        {sesion.bloques.map((b, i) => <FilaBloque key={i} bloque={b} onAbrir={onAbrir} />)}
      </ul>
    </article>
  );
}

function FilaBloque({ bloque, onAbrir }: { bloque: Bloque; onAbrir: (e: Ejercicio, b: Bloque) => void }) {
  const ejercicios = useMemo(() => ejerciciosEn(`${bloque.nombre} ${bloque.detalle}`), [bloque]);
  const principal = ejercicios[0];
  const contenido = (
    <>
      <span className="miniatura">
        {principal ? <Figura animacion={principal.animacion} titulo={principal.nombre} /> : <span className="sin-figura" />}
        {principal && <span className="play"><Icono nombre="play" /></span>}
      </span>
      <span className="texto">
        <strong>{bloque.nombre}</strong>
        <span>{bloque.detalle}</span>
      </span>
    </>
  );
  return (
    <li className="bloque">
      {principal
        ? <button className="bloque-principal" onClick={() => onAbrir(principal, bloque)}>{contenido}<Icono nombre="adelante" className="flecha" /></button>
        : <div className="bloque-principal">{contenido}</div>}
      {ejercicios.length > 1 && (
        <div className="otros">
          <span>Ver cómo se hace:</span>
          {ejercicios.map((e) => <button key={e.id} onClick={() => onAbrir(e, bloque)}>{e.nombre}</button>)}
        </div>
      )}
    </li>
  );
}

function Metrica({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return <div className="metrica"><span className="valor">{valor}</span><span className="etq">{etiqueta}</span></div>;
}

/** Intensidad relativa de cada fase, para dibujar el macrociclo como la línea del logo. */
const INTENSIDAD: Record<Semana["fase"], number> = {
  adaptacion: 0.3, general: 0.45, descarga: 0.32, acumulacion: 0.62, intensificacion: 0.78, realizacion: 0.92, taper: 0.7,
};

/** La línea naranja del logo hecha con tu plan: sube, descarga (puntos verde azulado) y llega a la cima el día de competir. */
function Macrociclo({ plan, actual, onElegir }: { plan: Plan; actual: number; onElegir: (i: number) => void }) {
  const n = plan.semanas.length;
  const ancho = 300, alto = 74, margen = 8;
  // En la preparación general la carga sube semana a semana dentro de cada mesociclo.
  const valores = plan.semanas.map((s, i) => {
    let v = INTENSIDAD[s.fase];
    if (s.fase === "general") {
      let k = 0;
      while (i - k - 1 >= 0 && plan.semanas[i - k - 1].fase === "general" && plan.semanas[i - k - 1].mesociclo === s.mesociclo) k++;
      v += 0.08 * k;
    }
    return v;
  });
  const x = (i: number) => margen + (n === 1 ? (ancho - 2 * margen) / 2 : (i * (ancho - 2 * margen - 14)) / (n - 1));
  const y = (v: number) => alto - margen - v * (alto - 2 * margen - 6);
  const puntos = valores.map((v, i) => [x(i), y(v)] as const);
  // Termina en la cima: el día de la competencia.
  const cima = [ancho - margen, margen] as const;
  const d = [...puntos, cima].map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");

  return (
    <div className="macrociclo">
      <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label={`Macrociclo: semana ${actual + 1} de ${n}`}>
        <path className="macro-linea" d={d} pathLength={1} />
        {puntos.map(([px, py], i) => (
          <circle
            key={i} cx={px} cy={py} r={i === actual ? 5.5 : 3}
            className={`macro-punto ${plan.semanas[i].fase === "descarga" || plan.semanas[i].fase === "taper" ? "recupera" : ""} ${i === actual ? "actual" : ""}`}
            onClick={() => onElegir(i)}
          />
        ))}
        <path className="macro-cima" d={`M${cima[0]} ${cima[1] - 1} l-9 2.5 l6 6 z`} />
      </svg>
      <div className="macro-leyenda">
        <span><i className="carga" /> Carga</span>
        <span><i className="recupera" /> Descarga y taper</span>
        <span><i className="actual" /> Semana {actual + 1}</span>
      </div>
    </div>
  );
}
