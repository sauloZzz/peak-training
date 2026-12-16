# Plan de Combate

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

## Publicación

Cada vez que se sube algo a `main`, `.github/workflows/pages.yml` corre las pruebas, compila y publica la app en GitHub Pages
(`https://<usuario>.github.io/peak-training/`). En el repositorio hay que activar una vez *Settings → Pages → Source: GitHub Actions*.

## Estructura

- `src/motor/`: el motor común a todas las disciplinas (evaluación, peso, altitud, generación del plan).
- `src/disciplinas/`: un perfil por disciplina (formato de combate, prueba, categorías, contenido técnico).
- `src/ubicacion/`: departamentos y municipios de Colombia con su altitud.
- `src/ejercicios/`: la biblioteca de ejercicios con vista previa animada y la forma en que se enlazan a los bloques del plan.
- `src/ui/`: la interfaz.
- `docs/reglas-motor.md`: las reglas con las que decide el motor. Empieza por aquí.

Los datos se guardan solo en el dispositivo (localStorage).
