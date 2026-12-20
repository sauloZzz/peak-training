# Peak Training

PWA que genera planes de entrenamiento periodizados (físico + técnico-táctico) para deportes de combate, a partir de una evaluación del atleta y de la fecha de su próxima competencia. Empieza con taekwondo olímpico; boxeo está en borrador.

## Uso

```bash
npm install
npm run dev      # desarrollo
npm test         # pruebas del motor
npm run build    # compila la PWA en dist/
npm run preview  # sirve la versión compilada
npm run build:vista  # vista previa autocontenida (sin service worker) para publicarla como artifact
```

## Cuentas y datos en la nube (Firebase)

Con cuenta, el perfil y los planes se guardan en Firebase (Authentication + Firestore) y se ven en cualquier dispositivo. Sin configurar Firebase, la app funciona en modo de prueba: sin cuentas y con los datos solo en el navegador.

1. En [console.firebase.google.com](https://console.firebase.google.com) crea un proyecto.
2. **Authentication → Método de acceso:** activa **Google** y **Correo electrónico/contraseña**. En **Plantillas**, pon el idioma en español.
3. **Authentication → Configuración → Dominios autorizados:** agrega el dominio de Vercel (p. ej. `peak-training.vercel.app`).
4. **Firestore Database:** créala (modo producción) y en **Reglas** pega el contenido de `firestore.rules`.
5. **Configuración del proyecto → Tus apps → Web (`</>`):** registra la app y copia `apiKey`, `authDomain`, `projectId` y `appId` en las variables `VITE_FIREBASE_*` de Vercel (ver `.env.example`). Vuelve a desplegar.

## Publicación

En **Vercel**: el repositorio se importa desde vercel.com y cada subida a `main` se publica sola (`vercel.json` ya define la compilación). También queda listo GitHub Pages:


Cada vez que se sube algo a `main`, `.github/workflows/pages.yml` corre las pruebas, compila y publica la app en GitHub Pages
(`https://<usuario>.github.io/peak-training/`). En el repositorio hay que activar una vez *Settings → Pages → Source: GitHub Actions*.

## Fotos y videos de los ejercicios

Los ejercicios físicos usan fotos y videos reales de [Pixabay](https://pixabay.com) (licencia de contenido de Pixabay: uso gratuito, también comercial). Cada uno se eligió y revisó a mano, y el crédito de cada autor aparece en la ficha del ejercicio. La técnica de taekwondo usa figuras animadas.

Para agregar o cambiar material (por ejemplo, videos propios):

```bash
npm run medios -- <id-del-ejercicio> <foto-inicio> <foto-fin> [video]
```

y luego se registra en `src/ejercicios/medios.ts` con su crédito. Los ejercicios sin material siguen mostrando la figura animada.

## Estructura

- `src/motor/`: el motor común a todas las disciplinas (evaluación, peso, altitud, generación del plan).
- `src/disciplinas/`: un perfil por disciplina (formato de combate, prueba, categorías, contenido técnico).
- `src/ubicacion/`: departamentos y municipios de Colombia con su altitud.
- `src/ejercicios/`: la biblioteca de ejercicios con vista previa animada y la forma en que se enlazan a los bloques del plan.
- `src/ui/`: la interfaz.
- `docs/reglas-motor.md`: las reglas con las que decide el motor. Empieza por aquí.

Los datos se guardan solo en el dispositivo (localStorage).
