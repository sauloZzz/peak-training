// Iconos de trazo simple (24×24) para la navegación y los botones.
const trazos = {
  inicio: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  lista: "M4 5h16v4H4zM4 11h16v4H4zM4 17h10v3H4z",
  mas: "M12 5v14M5 12h14",
  sobre: "M3 6h18v12H3zM3 7l9 6 9-6",
  candado: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  perfil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  evaluacion: "M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12l2 2 4-4M8 17h8",
  competencia: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a4 4 0 0 0 4 4M16 6h4a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4",
  equipo: "M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12",
  plan: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2",
  ubicacion: "M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  montana: "M3 20 10 8l4 6 2-3 5 9z",
  atras: "M15 5l-7 7 7 7",
  adelante: "M9 5l7 7-7 7",
  cerrar: "M6 6l12 12M18 6 6 18",
  play: "M8 5v14l11-7z",
  aviso: "M12 4 2 20h20zM12 10v4M12 17v.5",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

export type NombreIcono = keyof typeof trazos;

export function Icono({ nombre, className }: { nombre: NombreIcono; className?: string }) {
  return (
    <svg className={`icono ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={trazos[nombre]} />
    </svg>
  );
}
