import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from "firebase/firestore";
import { CONFIG_FIREBASE } from "./config";

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

function iniciarApp(): FirebaseApp {
  return (app ??= initializeApp(CONFIG_FIREBASE as Record<string, string>));
}

export function obtenerAuth(): Auth {
  if (!auth) {
    auth = getAuth(iniciarApp());
    auth.languageCode = "es"; // correos de verificación y de contraseña en español
  }
  return auth;
}

/** Firestore con caché local: la app sigue funcionando sin conexión y sincroniza al volver. */
export function obtenerDb(): Firestore {
  return (db ??= initializeFirestore(iniciarApp(), {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    ignoreUndefinedProperties: true, // p. ej. el pulso es opcional en la evaluación
  }));
}
