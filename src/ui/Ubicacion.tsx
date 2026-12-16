import { useState } from "react";
import { LISTA_DEPARTAMENTOS, municipio, municipioMasCercano, municipioPrincipal, municipiosDe, type Municipio } from "../ubicacion";
import { Icono } from "./iconos";

/** Departamento → municipio; la altitud sale sola del municipio elegido. */
export function SelectorUbicacion(props: {
  etiqueta: string;
  codigo: string;
  onChange: (m: Municipio) => void;
  /** Ofrece el botón "usar mi ubicación". */
  gps?: boolean;
}) {
  const actual = municipio(props.codigo) ?? municipioPrincipal("11");
  const [estado, setEstado] = useState<"" | "buscando" | "error">("");

  const usarGps = () => {
    if (!("geolocation" in navigator)) { setEstado("error"); return; }
    setEstado("buscando");
    navigator.geolocation.getCurrentPosition(
      (p) => { setEstado(""); props.onChange(municipioMasCercano(p.coords.latitude, p.coords.longitude)); },
      () => setEstado("error"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  return (
    <fieldset className="ubicacion">
      <legend>{props.etiqueta}</legend>
      <div className="fila">
        <label className="campo">
          <span>Departamento</span>
          <select value={actual.codigoDepartamento} onChange={(e) => props.onChange(municipioPrincipal(e.target.value))}>
            {LISTA_DEPARTAMENTOS.map((d) => <option key={d.codigo} value={d.codigo}>{d.nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Municipio</span>
          <select value={actual.codigo} onChange={(e) => props.onChange(municipio(e.target.value)!)}>
            {municipiosDe(actual.codigoDepartamento).map((m) => <option key={m.codigo} value={m.codigo}>{m.nombre}</option>)}
          </select>
        </label>
      </div>
      <div className="altitud">
        <Icono nombre="montana" />
        <span><strong>{actual.altitudM.toLocaleString("es-CO")} m</strong> sobre el nivel del mar</span>
        {props.gps && (
          <button type="button" className="enlace" onClick={usarGps} disabled={estado === "buscando"}>
            <Icono nombre="ubicacion" /> {estado === "buscando" ? "Buscando…" : "Usar mi ubicación"}
          </button>
        )}
      </div>
      {estado === "error" && <p className="ayuda error">No se pudo obtener tu ubicación. Elige el departamento y el municipio en la lista.</p>}
    </fieldset>
  );
}
