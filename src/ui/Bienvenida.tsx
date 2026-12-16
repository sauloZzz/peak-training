import { useEffect, useState } from "react";
import { LogoPeak } from "./Logo";

const CLAVE = "peak-bienvenida-vista";
const DURACION_MS = 2100;

function yaVista(): boolean {
  try { return sessionStorage.getItem(CLAVE) === "1"; } catch { return false; }
}

/** Pantalla de apertura: el logo se dibuja y se desvanece. Una vez por sesión; se salta con un toque. */
export function Bienvenida() {
  const [fase, setFase] = useState<"entrando" | "saliendo" | "fuera">(() => (yaVista() ? "fuera" : "entrando"));

  useEffect(() => {
    if (fase !== "entrando") return;
    try { sessionStorage.setItem(CLAVE, "1"); } catch { /* sin almacenamiento */ }
    const reducido = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setFase("saliendo"), reducido ? 700 : DURACION_MS);
    return () => clearTimeout(t);
  }, [fase]);

  useEffect(() => {
    if (fase !== "saliendo") return;
    const t = setTimeout(() => setFase("fuera"), 450);
    return () => clearTimeout(t);
  }, [fase]);

  if (fase === "fuera") return null;
  return (
    <div className={`bienvenida ${fase}`} onClick={() => setFase("saliendo")} aria-hidden="true">
      <LogoPeak className="logo-grande" />
      <p className="lema">Sube, descarga y vuelve a subir.</p>
    </div>
  );
}
