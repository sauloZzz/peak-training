import { useEffect, useState, type FormEvent } from "react";
import { mensajeError } from "../nube/errores";
import {
  cerrarSesion, comprobarVerificacion, ingresarConCorreo, ingresarConGoogle, recuperarClave, reenviarVerificacion, registrarConCorreo,
} from "../nube/sesion";
import { Icono } from "./iconos";
import { LogoPeak } from "./Logo";

type Modo = "ingresar" | "registrar" | "recuperar";

/** Ingreso con Google o con correo y contraseña. */
export function Acceso() {
  const [modo, setModo] = useState<Modo>("ingresar");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [clave2, setClave2] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const intentar = async (accion: () => Promise<void>) => {
    setError(""); setAviso(""); setOcupado(true);
    try { await accion(); } catch (e) { setError(mensajeError(e)); } finally { setOcupado(false); }
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (modo === "recuperar") {
      return intentar(async () => { await recuperarClave(correo); setAviso(`Si hay una cuenta con ${correo.trim()}, te llegó un correo para crear una contraseña nueva.`); });
    }
    if (modo === "registrar") {
      if (clave.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
      if (clave !== clave2) return setError("Las contraseñas no coinciden.");
      return intentar(() => registrarConCorreo(correo, clave));
    }
    return intentar(() => ingresarConCorreo(correo, clave));
  };

  const cambiar = (m: Modo) => { setModo(m); setError(""); setAviso(""); };

  return (
    <div className="acceso">
      <div className="acceso-logo"><LogoPeak /></div>
      <h1>{modo === "registrar" ? "Crea tu cuenta" : modo === "recuperar" ? "Recupera tu contraseña" : "Bienvenido"}</h1>
      <p className="ayuda">
        {modo === "recuperar" ? "Te enviamos un enlace para crear una contraseña nueva." : "Tu perfil y tus planes quedan guardados en tu cuenta, en cualquier dispositivo."}
      </p>

      {modo !== "recuperar" && (
        <>
          <div className="pestanas-acceso" role="tablist">
            <button role="tab" aria-selected={modo === "ingresar"} className={modo === "ingresar" ? "activo" : ""} onClick={() => cambiar("ingresar")}>Ingresar</button>
            <button role="tab" aria-selected={modo === "registrar"} className={modo === "registrar" ? "activo" : ""} onClick={() => cambiar("registrar")}>Crear cuenta</button>
          </div>
          <button className="boton-google" disabled={ocupado} onClick={() => intentar(ingresarConGoogle)}>
            <LogoGoogle /> Continuar con Google
          </button>
          <div className="separador"><span>o con tu correo</span></div>
        </>
      )}

      <form onSubmit={enviar} noValidate>
        <label className="campo">
          <span>Correo</span>
          <input type="email" autoComplete="email" inputMode="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </label>
        {modo !== "recuperar" && (
          <label className="campo">
            <span>Contraseña{modo === "registrar" && " (mínimo 8 caracteres)"}</span>
            <input type="password" autoComplete={modo === "registrar" ? "new-password" : "current-password"} value={clave} onChange={(e) => setClave(e.target.value)} required />
          </label>
        )}
        {modo === "registrar" && (
          <label className="campo">
            <span>Repite la contraseña</span>
            <input type="password" autoComplete="new-password" value={clave2} onChange={(e) => setClave2(e.target.value)} required />
          </label>
        )}
        {error && <p className="ayuda error" role="alert">{error}</p>}
        {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
        <button className="primario" type="submit" disabled={ocupado}>
          {ocupado ? "Un momento…" : modo === "registrar" ? "Crear cuenta" : modo === "recuperar" ? "Enviar enlace" : "Ingresar"}
        </button>
      </form>

      {modo === "ingresar" && <button className="enlace centrado" onClick={() => cambiar("recuperar")}>¿Olvidaste tu contraseña?</button>}
      {modo === "recuperar" && <button className="enlace centrado" onClick={() => cambiar("ingresar")}>Volver a ingresar</button>}
    </div>
  );
}

/** Tras registrarse con correo: hay que abrir el enlace que llegó para activar la cuenta. */
export function VerificarCorreo({ correo }: { correo: string }) {
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  // Al volver a la app desde el correo, se comprueba solo.
  useEffect(() => {
    const alVolver = () => { if (document.visibilityState === "visible") comprobarVerificacion().catch(() => {}); };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, []);

  const comprobar = async () => {
    setOcupado(true); setMensaje("");
    try {
      if (!(await comprobarVerificacion())) setMensaje("Aún no aparece confirmado. Abre el enlace del correo y vuelve a intentar.");
    } catch (e) { setMensaje(mensajeError(e)); } finally { setOcupado(false); }
  };
  const reenviar = async () => {
    setMensaje("");
    try { await reenviarVerificacion(); setEspera(60); setMensaje("Te enviamos otro correo."); } catch (e) { setMensaje(mensajeError(e)); }
  };

  return (
    <div className="acceso">
      <div className="acceso-logo"><LogoPeak /></div>
      <div className="sobre-icono" aria-hidden="true"><Icono nombre="sobre" /></div>
      <h1>Confirma tu correo</h1>
      <p className="ayuda">
        Enviamos un enlace a <strong>{correo}</strong>. Ábrelo para activar tu cuenta y vuelve aquí.
        Si no lo ves, revisa la carpeta de spam o promociones.
      </p>
      {mensaje && <p className="aviso-ok" role="status">{mensaje}</p>}
      <button className="primario" onClick={comprobar} disabled={ocupado}>{ocupado ? "Comprobando…" : "Ya lo confirmé"}</button>
      <button className="secundario ancho" onClick={reenviar} disabled={espera > 0}>{espera > 0 ? `Reenviar en ${espera}s` : "Reenviar correo"}</button>
      <button className="enlace centrado" onClick={() => cerrarSesion()}>Usar otra cuenta</button>
    </div>
  );
}

function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
