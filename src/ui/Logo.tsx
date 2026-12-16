// Logo de Peak Training: la montaña es la meta; la línea naranja, el ciclo de entrenamiento
// (sube, descarga un poco y vuelve a subir hasta la cima el día de la competencia).

/** Trazo del ciclo y punta de flecha, compartidos por el logo y el ícono. */
export const LINEA_CICLO = "M6 84 L36 54 L50 68 L84 28";
export const FLECHA = "M95 15 L78 21.5 L90.5 33 Z";
export const MONTANA = "M12 88 L66 16 L116 88 Z";

export function SimboloPeak({ className = "" }: { className?: string }) {
  return (
    <svg className={`simbolo ${className}`} viewBox="0 0 122 96" aria-hidden="true">
      <path className="logo-monte" d={MONTANA} />
      <path className="logo-hueco" d={LINEA_CICLO} pathLength={1} />
      <path className="logo-linea" d={LINEA_CICLO} pathLength={1} />
      <path className="logo-flecha" d={FLECHA} />
    </svg>
  );
}

/** Logo horizontal: símbolo + PEAK / TRAINING. */
export function LogoPeak({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`} role="img" aria-label="Peak Training">
      <SimboloPeak />
      <span className="logo-texto" aria-hidden="true">
        <span className="logo-peak">PEAK</span>
        <span className="logo-training">TRAINING</span>
      </span>
    </span>
  );
}
