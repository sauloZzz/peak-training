import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { Ejercicio } from "../ejercicios/catalogo";
import { Figura } from "../ejercicios/Figura";
import type { Bloque } from "../motor/tipos";
import { Icono } from "./iconos";

/** Hoja que sube desde abajo con la animación y la explicación del ejercicio. */
export function FichaEjercicio({ ejercicio: e, bloque, onCerrar }: { ejercicio: Ejercicio; bloque?: Bloque; onCerrar: () => void }) {
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && onCerrar();
    document.addEventListener("keydown", tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", tecla); document.body.style.overflow = antes; };
  }, [onCerrar]);

  // Se monta en <body>: así ninguna animación de la vista de abajo encierra la hoja flotante.
  return createPortal(
    <div className="velo" onClick={onCerrar}>
      <div className="hoja" role="dialog" aria-modal="true" aria-labelledby="ficha-titulo" onClick={(ev) => ev.stopPropagation()}>
        <div className="hoja-escenario">
          <Figura animacion={e.animacion} animar titulo={`Animación: ${e.nombre}`} />
          <button className="cerrar" onClick={onCerrar} aria-label="Cerrar" autoFocus><Icono nombre="cerrar" /></button>
        </div>
        <div className="hoja-cuerpo">
          <p className="categoria">{e.categoria}</p>
          <h2 id="ficha-titulo">{e.nombre}</h2>
          <ul className="chips">{e.musculos.map((m) => <li key={m}>{m}</li>)}</ul>
          {bloque && (
            <div className="en-plan">
              <span>En tu plan de hoy</span>
              <strong>{bloque.nombre}</strong>
              <p>{bloque.detalle}</p>
            </div>
          )}
          <h3>Cómo se hace</h3>
          <ol className="pasos">{e.pasos.map((p, i) => <li key={i}>{p}</li>)}</ol>
          <h3>Errores comunes</h3>
          <ul className="errores">{e.errores.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}
