/** Mensajes en español para los errores de Firebase Authentication más comunes. */
const MENSAJES: Record<string, string> = {
  "auth/invalid-email": "Ese correo no es válido.",
  "auth/missing-email": "Escribe tu correo.",
  "auth/missing-password": "Escribe tu contraseña.",
  "auth/email-already-in-use": "Ya hay una cuenta con ese correo. Ingresa o recupera tu contraseña.",
  "auth/weak-password": "La contraseña es muy débil: usa al menos 8 caracteres.",
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/wrong-password": "Correo o contraseña incorrectos.",
  "auth/user-not-found": "Correo o contraseña incorrectos.",
  "auth/user-disabled": "Esta cuenta está desactivada.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos y vuelve a intentar.",
  "auth/network-request-failed": "Sin conexión. Revisa tu internet y vuelve a intentar.",
  "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar.",
  "auth/cancelled-popup-request": "Cerraste la ventana de Google antes de terminar.",
  "auth/unauthorized-domain": "Este sitio aún no está autorizado en Firebase (Authentication → Settings → Authorized domains).",
  "auth/operation-not-allowed": "Este método de ingreso no está activado en Firebase.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "La configuración de Firebase no es válida.",
  "auth/account-exists-with-different-credential": "Ese correo ya está registrado con otro método. Ingresa con correo y contraseña.",
};

export function mensajeError(e: unknown): string {
  const codigo = (e as { code?: string })?.code ?? "";
  return MENSAJES[codigo] ?? "Algo salió mal. Vuelve a intentar.";
}
