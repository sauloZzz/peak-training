import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Diálogo de confirmación dentro de la página (los navegadores embebidos bloquean confirm()). */
export function Dialogo(props: {
  titulo: string;
  children: ReactNode;
  confirmar: string;
  peligro?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && props.onCancelar();
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [props]);

  return createPortal(
    <div className="velo centrado" onClick={props.onCancelar}>
      <div className="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dialogo-titulo" onClick={(e) => e.stopPropagation()}>
        <h2 id="dialogo-titulo">{props.titulo}</h2>
        <div className="dialogo-cuerpo">{props.children}</div>
        <div className="dialogo-acciones">
          <button className="secundario" onClick={props.onCancelar} autoFocus>Cancelar</button>
          <button className={props.peligro ? "peligro" : "primario"} onClick={props.onConfirmar}>{props.confirmar}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
