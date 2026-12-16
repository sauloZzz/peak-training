import { useEffect, useState } from "react";
import type { Ejercicio } from "./catalogo";
import { Figura } from "./Figura";
import { MEDIOS, rutaMedio } from "./medios";

const movimientoReducido = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lo que mejor muestra el ejercicio: video en bucle, o las dos fotos (inicio y final) alternándose,
 * o la figura animada si aún no hay material real. Si un archivo no carga, cae a la opción siguiente.
 */
export function VistaEjercicio({ ejercicio, miniatura = false }: { ejercicio: Ejercicio; miniatura?: boolean }) {
  const m = MEDIOS[ejercicio.id];
  const [falloVideo, setFalloVideo] = useState(false);
  const [falloFoto, setFalloFoto] = useState(false);
  const [foto, setFoto] = useState(0);
  const fotos = !falloFoto ? m?.fotos : undefined;
  const conVideo = !miniatura && !!m?.video && !falloVideo;

  // Alterna inicio ↔ final para sugerir el movimiento (solo en la ficha y si el usuario no pidió menos movimiento).
  useEffect(() => {
    if (miniatura || conVideo || !fotos || fotos.length < 2 || movimientoReducido()) return;
    const t = setInterval(() => setFoto((f) => 1 - f), 1300);
    return () => clearInterval(t);
  }, [miniatura, conVideo, fotos]);

  if (conVideo) {
    return (
      <video
        className="medio" src={rutaMedio(m!.video!)} poster={fotos ? rutaMedio(fotos[0]) : undefined}
        autoPlay={!movimientoReducido()} muted loop playsInline controls={movimientoReducido()} preload="metadata"
        aria-label={`Video: ${ejercicio.nombre}`} onError={() => setFalloVideo(true)}
      />
    );
  }
  if (fotos) {
    // En miniatura se usa la posición final, que suele ser la más reconocible.
    const indice = miniatura ? fotos.length - 1 : foto;
    return (
      <span className="medio fotos" role="img" aria-label={`Fotos: ${ejercicio.nombre}`}>
        {fotos.map((f, i) => (
          <img key={f} src={rutaMedio(f)} alt="" loading="lazy" className={i === indice ? "visible" : ""} onError={() => setFalloFoto(true)} />
        ))}
      </span>
    );
  }
  return <Figura animacion={ejercicio.animacion} animar={!miniatura} titulo={ejercicio.nombre} />;
}

/** Crédito del material real, si lo hay. */
export function creditoMedios(id: string): string | undefined {
  return MEDIOS[id]?.credito;
}
