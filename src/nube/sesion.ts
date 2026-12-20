import {
  createUserWithEmailAndPassword, getRedirectResult, GoogleAuthProvider, onAuthStateChanged, reload,
  sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signInWithRedirect,
  signOut, type User,
} from "firebase/auth";
import { useEffect, useState } from "react";
import { NUBE_DISPONIBLE } from "./config";
import { obtenerAuth } from "./firebase";

export interface Sesion {
  /** Aún se está comprobando si hay una sesión guardada. */
  cargando: boolean;
  usuario: User | null;
}

/** Sesión de Firebase. Queda guardada en el dispositivo hasta cerrar sesión. */
export function useSesion(): Sesion {
  const [s, setS] = useState<Sesion>({ cargando: NUBE_DISPONIBLE, usuario: null });
  useEffect(() => {
    if (!NUBE_DISPONIBLE) return;
    const auth = obtenerAuth();
    getRedirectResult(auth).catch(() => { /* el error se ve al reintentar */ });
    return onAuthStateChanged(auth, (usuario) => setS({ cargando: false, usuario }));
  }, []);
  return s;
}

/** Ingresó con Google o ya confirmó su correo. */
export const verificado = (u: User) => u.emailVerified || u.providerData.some((p) => p.providerId === "google.com");

/** En la app instalada (pantalla completa) las ventanas emergentes fallan: se usa redirección. */
const instalada = () => typeof matchMedia === "function" && matchMedia("(display-mode: standalone)").matches;

export async function ingresarConGoogle(): Promise<void> {
  const auth = obtenerAuth();
  const proveedor = new GoogleAuthProvider();
  proveedor.setCustomParameters({ prompt: "select_account" });
  if (instalada()) return signInWithRedirect(auth, proveedor);
  try {
    await signInWithPopup(auth, proveedor);
  } catch (e) {
    if ((e as { code?: string }).code === "auth/popup-blocked") return signInWithRedirect(auth, proveedor);
    throw e;
  }
}

export async function registrarConCorreo(correo: string, clave: string): Promise<void> {
  const { user } = await createUserWithEmailAndPassword(obtenerAuth(), correo.trim(), clave);
  await sendEmailVerification(user);
}

export async function ingresarConCorreo(correo: string, clave: string): Promise<void> {
  await signInWithEmailAndPassword(obtenerAuth(), correo.trim(), clave);
}

export async function reenviarVerificacion(): Promise<void> {
  const u = obtenerAuth().currentUser;
  if (u) await sendEmailVerification(u);
}

/** Vuelve a leer el usuario para saber si ya abrió el enlace del correo. */
export async function comprobarVerificacion(): Promise<boolean> {
  const u = obtenerAuth().currentUser;
  if (!u) return false;
  await reload(u);
  await u.getIdToken(true); // el permiso de Firestore depende de que el token diga "correo verificado"
  return u.emailVerified;
}

export async function recuperarClave(correo: string): Promise<void> {
  await sendPasswordResetEmail(obtenerAuth(), correo.trim());
}

export async function cerrarSesion(): Promise<void> {
  await signOut(obtenerAuth());
}
