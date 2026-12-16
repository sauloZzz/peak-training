import { useEffect, useState } from "react";
import { esqueleto, interpolar, L, SUELO, suave, type Animacion, type Esqueleto, type Pose } from "./figura";

type P = [number, number];
const linea = (...pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

/** Pose a mostrar en miniatura: la segunda, que suele ser la de máximo esfuerzo. */
export function poseClave(a: Animacion): Pose {
  return a.poses[Math.min(1, a.poses.length - 1)];
}

function usaMovimiento(): boolean {
  return typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Recorre las poses en bucle. Con movimiento reducido se queda en la pose clave. */
function usePose(a: Animacion, animar: boolean): Pose {
  const [pose, setPose] = useState<Pose>(() => poseClave(a));
  useEffect(() => {
    if (!animar || !usaMovimiento()) { setPose(poseClave(a)); return; }
    const ms = a.ms ?? 800;
    const n = a.poses.length;
    let id = 0;
    const t0 = performance.now();
    const paso = (ahora: number) => {
      const t = Math.max(0, ahora - t0) / ms;
      const i = Math.floor(t) % n;
      setPose(interpolar(a.poses[i], a.poses[(i + 1) % n], suave(t % 1)));
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [a, animar]);
  return pose;
}

export function Figura({ animacion, animar = false, titulo }: { animacion: Animacion; animar?: boolean; titulo: string }) {
  const pose = usePose(animacion, animar);
  const e = esqueleto(pose);
  return (
    <svg className="figura" viewBox="0 0 100 100" role="img" aria-label={titulo}>
      <line className="fig-suelo" x1="0" y1={SUELO} x2="100" y2={SUELO} />
      {animacion.escena?.map((x) => <Escena key={x} tipo={x} e={e} />)}
      <g className="fig-lejos">
        <path d={linea(e.cadera, ...e.pl)} />
        <path d={linea(e.hombro, ...e.bl)} />
      </g>
      <g className="fig-cuerpo">
        <path d={linea(e.cadera, e.hombro)} />
        <circle cx={e.cabeza[0]} cy={e.cabeza[1]} r={L.cabeza} className="fig-cabeza" />
        <path d={linea(e.cadera, ...e.pc)} />
        <path d={linea(e.hombro, ...e.bc)} />
      </g>
      {animacion.carga && <Carga tipo={animacion.carga} e={e} />}
    </svg>
  );
}

function Carga({ tipo, e }: { tipo: NonNullable<Animacion["carga"]>; e: Esqueleto }) {
  const [mx, my] = e.bc[1];
  switch (tipo) {
    case "barraEspalda":
      return <circle className="fig-disco" cx={e.hombro[0] - 2} cy={e.hombro[1] + 1} r="6.5" />;
    case "barraManos":
      return <circle className="fig-disco" cx={mx} cy={my} r="6.5" />;
    case "mancuernas":
      return <rect className="fig-carga" x={mx - 5} y={my - 2.5} width="10" height="5" rx="1.5" />;
    case "pesa":
      return <circle className="fig-carga" cx={mx} cy={my + 3.5} r="4.2" />;
  }
}

function Escena({ tipo, e }: { tipo: NonNullable<Animacion["escena"]>[number]; e: Esqueleto }) {
  switch (tipo) {
    case "banco":
      return <g className="fig-objeto"><rect x="24" y="71" width="44" height="4" rx="1.5" /><path d="M30 75V92M62 75V92" /></g>;
    case "cajon":
      return <g className="fig-objeto"><rect x="62" y="78" width="26" height="14" rx="1.5" /></g>;
    case "barraFija":
      return <g className="fig-objeto"><path d="M22 14H78M26 14V92M74 14V92" /></g>;
    case "paleta":
      return <g className="fig-objetivo"><path d="M93 66V76" /><ellipse cx="92" cy="58" rx="3.5" ry="8" /></g>;
    case "paletaAlta":
      return <g className="fig-objetivo"><path d="M91 52V60" /><ellipse cx="90" cy="44" rx="3.5" ry="8" /></g>;
    case "saco":
      return <g className="fig-objeto"><path d="M88 0V14" /><rect x="82" y="14" width="13" height="44" rx="5" /></g>;
    case "escalon":
      return <g className="fig-objeto"><rect x="10" y="80" width="24" height="12" rx="1.5" /></g>;
    case "mesa":
      return <g className="fig-objeto"><path d="M55 50H97M60 50V92M93 50V92" /></g>;
    case "cable":
      return <g className="fig-objeto"><path d="M6 20V92" /><path className="fig-cable" d={linea([6, 40], e.bc[1])} /></g>;
  }
}
