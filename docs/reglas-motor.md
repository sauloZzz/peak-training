# Reglas del motor de planificación

Este documento describe **cómo decide** la app. Es la base que un atleta o entrenador con experiencia debe revisar y corregir. Cada regla indica dónde está en el código.

Marcas:
- ✅ **Validada**: viene de la experiencia del atleta (ex-competidor de TKD olímpico).
- 🟡 **Propuesta**: valor razonable de partida, **pendiente de validar** con datos reales.

---

## 1. Premisa común a todos los deportes de combate

Todas las disciplinas se planifican igual. Cambia la configuración, no el método:

| Común (motor) | Cambia por disciplina (`src/disciplinas/`) |
|---|---|
| Evaluación inicial y re-evaluación | Prueba específica (bandal en TKD, golpes en boxeo) |
| Periodización hacia la competencia | Estructura del combate (rounds, duración, descanso) |
| Reglas de peso | Formato del evento (torneo de varios combates o pelea única) |
| Altitud | Categorías de peso |
| Taper y seguridad | Contenido técnico-táctico y variantes de sparring |

## 2. Evaluación inicial ✅ (`src/motor/evaluacion.ts`)

Se hace al empezar el camino competitivo y **al cerrar cada mesociclo**.

| Prueba | Para qué |
|---|---|
| 1RM en sentadilla, peso muerto y press de banca | Calcular las cargas en % del RM (redondeadas a 2,5 kg) |
| Salto máximo | Referencia de potencia |
| Peso y % de grasa | Masa magra, peso meta y peso mínimo saludable |
| Prueba específica (TKD: máximas bandal en 3×2' con 1' de descanso) | Resistencia y recuperación |

Métricas derivadas:
- **Índice de fatiga** = (acciones serie 1 − última serie) / serie 1. Menor es mejor.
- **Recuperación media** = pulso al terminar la serie − pulso tras el descanso. Mayor es mejor.
- **Sentadilla relativa** = 1RM sentadilla / peso corporal.

Umbrales 🟡: índice de fatiga > 25% → se prioriza la resistencia específica. Recuperación < 30 lpm → se suma base aeróbica.

## 3. Peso ✅ objetivo / 🟡 valores (`src/motor/peso.ts`)

- El objetivo es llegar a la categoría **en la fecha del pesaje** (el día anterior o el mismo día).
- Ritmo cómodo: ≤ 0,5% del peso corporal por semana. Máximo seguro: 1% por semana.
- Peso mínimo saludable = masa magra / (1 − grasa mínima), con grasa mínima de 8% (hombres) y 14% (mujeres).
- Si no se llega sano, la app lo dice y sugiere otra categoría u otra competencia.
- Con pesaje el mismo día: llegar en peso sin deshidratarse.

## 4. Altitud ✅ (`src/motor/ambiente.ts`)

- Se registra la altitud de dónde entrenas y de dónde compites.
- Diferencia ≥ 1500 m (por ejemplo, Montería → Bogotá): alerta. Llegar < 24 h antes o con ≥ 2 semanas; evitar llegar 3–7 días antes.
- Diferencia ≥ 800 m: aviso, y se refuerza la base aeróbica.
- Competir más abajo de donde vives: ventaja.

## 5. Periodización ✅ (`src/motor/plan.ts`)

Mesociclo de 4 semanas que termina en la competencia:

| Semana | Fase | Objetivo |
|---|---|---|
| 1 | Acumulación | Fuerza máxima (75%), base aeróbica, volumen técnico |
| 2 | Intensificación | Potencia (80–85%), intervalos específicos con la estructura real del combate |
| 3 | Realización | Rounds de sobrecarga (rounds + 2, descanso × 0,75), simulación de torneo, rotación de rivales |
| 4 | Taper | Volumen bajo, intensidad alta y breve |

- Si faltan menos de 4 semanas, se comprime quitando primero la acumulación.
- Si faltan más, el plan cubre las últimas 4 y avisa que antes va preparación general.
- **Prioridad A**: taper completo. **B/C**: se mantiene la carga hasta 4 días antes (con −20% de volumen) y luego un ajuste corto.

## 6. Semana tipo ✅

- **Lunes a viernes**: gimnasio por la mañana (fuerza, halterofilia, crossfit) y técnica-táctica por la tarde.
- **Sábado**: sparring todo el día, con una variante por fase:
  - Acumulación: situaciones de combate y marcación
  - Intensificación: sparring continuo
  - Realización: rotación de 5 rivales distintos, uno por round, más la lista de estilos a buscar
  - Taper: sparring liviano de timing
- **Domingo**: descanso.

## 7. Torneo ✅

- En TKD se pelean 4–6 combates en un día. La meta es **recuperarse entre combates**, no solo aguantar 3 rounds.
- En realización hay una simulación de torneo con 15' 🟡 de espera entre combates, practicando hidratación, comida y recalentamiento.
- El día de la competencia hay un protocolo para el tiempo entre combates.

## 8. Seguridad ✅ / 🟡

- Nada de sparring duro a menos de 5 días de competir.
- Los últimos 6 días antes de competir siempre son taper, aunque la competencia caiga a mitad de semana.
- El día antes: activación de 20–30'. Dos días antes: velocidad y táctica ligera.

---

## Pendiente de definir

- [ ] Validar los umbrales 🟡 con resultados reales de atletas.
- [ ] Varias competencias en el calendario (encadenar mesociclos mes a mes).
- [ ] Registro diario (pulso, RPE, peso, sueño) y ajuste automático de la carga.
- [ ] Más drills por fase para que las tardes no se repitan.
- [ ] Perfiles de boxeo, kickboxing y MMA validados por alguien de cada disciplina.
- [ ] Clima (calor y humedad) además de la altitud.
- [ ] Capa de IA: personalizar drills y explicar el porqué de cada sesión dentro de estas reglas.
