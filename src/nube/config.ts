// Configuración pública del proyecto de Firebase. Estos valores identifican el proyecto, no son secretos:
// la seguridad la dan las reglas de Firestore (firestore.rules) y los dominios autorizados en Firebase.
// Se leen de variables de entorno (en Vercel: Settings → Environment Variables). Sin ellas, la app funciona
// en modo de prueba: sin cuentas y con los datos solo en este navegador.

export const CONFIG_FIREBASE = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

/** Hay proyecto de Firebase configurado: la app pide cuenta y guarda los datos en la nube. */
export const NUBE_DISPONIBLE = Object.values(CONFIG_FIREBASE).every(Boolean);
