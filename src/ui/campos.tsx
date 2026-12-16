import type { ReactNode } from "react";

// Piezas pequeñas de formulario compartidas por el asistente y el perfil.

export function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="tarjeta"><h2>{titulo}</h2>{children}</section>;
}

export function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return <label className="campo"><span>{etiqueta}</span>{children}</label>;
}

export function Num(props: { etiqueta: string; valor?: number; opcional?: boolean; onChange: (v: number) => void }) {
  return (
    <Campo etiqueta={props.etiqueta}>
      <input
        type="number" inputMode="decimal" value={props.valor ?? ""}
        placeholder={props.opcional ? "opcional" : ""}
        onChange={(e) => props.onChange(e.target.value === "" ? (undefined as unknown as number) : +e.target.value)}
      />
    </Campo>
  );
}

/** Campo de fecha que abre el calendario al tocarlo. */
export function Fecha({ valor, onChange, max }: { valor: string; onChange: (v: string) => void; max?: string }) {
  return (
    <input
      type="date" value={valor} max={max}
      onClick={(e) => e.currentTarget.showPicker?.()}
      onChange={(e) => e.target.value && onChange(e.target.value)}
    />
  );
}

export function capitalizar(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
