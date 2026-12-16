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

## Edad deportiva

- Se pide la fecha de nacimiento y la edad se cuenta **por año**, como en las categorías de competencia: quien nació el 18/03/2005 tiene 22 años durante todo 2027 (`edadDeportiva` en `src/motor/fechas.ts`).
- Por ahora solo se muestra; aún no cambia el plan.

## Estatura y categoría (propuesta)

- Con la estatura se calcula el IMC que tendrías pesando el límite de tu categoría (`avisoEstatura` en `src/motor/peso.ts`).
- IMC < 18,5: alerta, la categoría es demasiado ligera para tu estatura.
- IMC < 20,5: eres alto para la categoría; IMC > 23,5: eres compacto. Cada disciplina dice qué aprovechar en cada caso (`tacticaEstatura`).
- Umbrales propuestos, pendientes de validar con datos de competidores.

## Equipo disponible (`src/motor/equipo.ts`)

- El 1RM se mide siempre con barra olímpica en un gimnasio. El equipo marcado solo cambia los ejercicios del día a día.
- Todo se marca con fichas, con los pesos que hay de verdad:
  - Barras olímpicas de 20 kg (masculina) y/o 15 kg (femenina o técnica); barra hexagonal (20–25 kg); Smith (barra vacía de 10–20 kg). Usan **discos olímpicos (50 mm)**: 1,25 a 25 kg y fraccionales de 0,25 a 1 kg.
  - Barra recta estándar de casa (6–10 kg) y mancuernas armables (barra corta de 1,5–2,5 kg y kit de 20, 30 o 50 kg). Usan **discos estándar (25–28 mm)**: 1,25 a 20 kg.
  - Mancuernas fijas por pares (ligeras de 1 a 5 kg; de 2,5 en 2,5 hasta 30 kg y pesadas hasta 50 kg); mancuernas de selector (modelos de 2 a 24, 4 a 32 o 4 a 40 kg, de 2 en 2); pesas rusas de 8 a 32 kg.
  - Rack o soportes de sentadilla, banco de press con soporte, banco plano o ajustable, estación de dominadas o barra de puerta, paralelas bajas, cajón, poleas, bandas por tensión, TRX y chaleco lastrado.
- **Carga con barra:** se prueba cada barra disponible con sus discos (se asumen pares suficientes) y se usa la que más se acerca al % del RM, con el desglose por lado. Dentro de ±0,5 kg se prefiere el montaje con menos discos; en empate, la barra de 20 kg.
- **Mancuernas:** se reúnen todas las que existen (fijas, de selector y armables con los discos estándar, sin pasar del kit: cada mancuerna lleva como mucho un cuarto del kit por lado) y se elige la más cercana. La carga sale del RM con barra (suma de las dos ≈ 60% en sentadilla, 70% en peso muerto y 80% en press). Si ni la más pesada llega, se suman 3 repeticiones y bajada lenta.
- Orden de reemplazo:
  - Sentadilla: barra con rack o soportes → Smith → frontal (barra sin rack) → mancuernas → pesa rusa (goblet) → búlgara (con chaleco si lo hay).
  - Press de banca: barra con banco de press, o banco dentro del rack → Smith con banco → mancuernas (en banco o en el suelo) → press de suelo con barra → flexiones (con chaleco si lo hay).
  - Peso muerto: barra → barra hexagonal → mancuernas → pesa rusa → a una pierna.
  - Dominadas: barra fija o de puerta (con chaleco si haces más de 10; asistidas con banda fuerte si no llegas a 5) → jalón en polea → TRX → remo invertido.
  - Remo: barra → mancuerna → polea → TRX → banda → remo invertido (paralelas o mesa).
  - Cargadas: barra → saltos con barra hexagonal (25% del RM de sentadilla) → cargada con mancuerna → swing → saltos verticales.
  - Core antirrotación: press Pallof en polea → con banda ligera o media → plancha lateral.
- Fuera de la barra, la carga se ajusta además por repeticiones en reserva: 4 al 60–65%, 2–3 al 70–75%, 2 al ~80%, 1–2 al 85%.
- Pendiente: la cantidad de discos de cada peso (hoy se asumen pares suficientes) y la barra Z y la barra corta, que no cambian ningún ejercicio del plan.

## 4. Altitud ✅ (`src/motor/ambiente.ts`)

- Se registra la altitud de dónde entrenas y de dónde compites. Por ahora solo Colombia: se elige departamento y municipio (o se usa la ubicación del teléfono) y la altitud sale de la cabecera municipal (`src/ubicacion/`, error típico ±50 m).
- Diferencia ≥ 1500 m (por ejemplo, Montería → Bogotá): alerta. Llegar < 24 h antes o con ≥ 2 semanas; evitar llegar 3–7 días antes.
- Diferencia ≥ 800 m: aviso, y se refuerza la base aeróbica.
- Competir más abajo de donde vives: ventaja.

## 5. Periodización ✅ estructura / 🟡 progresión (`src/motor/plan.ts`)

El plan cubre **todo el período**, desde la fecha en que el atleta empieza a entrenar (la elige en un calendario) hasta la competencia:

```
Inicio ─► Adaptación (1–3 sem) ─► Mesociclos de preparación general ─► Mesociclo específico (4 sem) ─► Competencia
```

**Cómo se reparten las semanas:**
1. Las últimas 4 semanas son siempre el **mesociclo específico**.
2. Las anteriores se agrupan en **mesociclos generales de 4 semanas**: 3 de carga y 1 de descarga con re-evaluación.
3. Las semanas que sobran (1 a 3) van al principio como **adaptación**.

Ejemplo: 15 semanas = 3 de adaptación + 2 mesociclos generales + el específico.

| Fase | Objetivo | Fuerza |
|---|---|---|
| Adaptación | Retomar la rutina, técnica de los ejercicios | 3×10 al 60% |
| Preparación general | Base de fuerza, aeróbica y técnica | Progresión 🟡: 4×10 al 65% → 4×8 al 70% → 4×6 al 75% |
| Descarga | Asimilar la carga; re-evaluación (viernes: 1RM y salto; sábado: peso, % de grasa y prueba específica) | 3×5 al 65% |
| Acumulación | Fuerza máxima, base aeróbica, volumen técnico | 4×6 al 75% |
| Intensificación | Potencia, intervalos con la estructura real del combate | 80–85% |
| Realización | Rounds de sobrecarga (rounds + 2, descanso × 0,75), simulación de torneo, rotación de rivales | 85%, mantenimiento |
| Taper | Volumen bajo, intensidad alta y breve | 2×2 al 80% |

- La primera semana puede empezar a mitad de semana: se respeta el día elegido.
- Si hay menos de 4 semanas, el mesociclo específico se comprime quitando primero la acumulación.
- Más de 52 semanas: aviso para meter competencias intermedias (B o C).
- **Prioridad A**: taper completo. **B/C**: se mantiene la carga hasta 4 días antes (con −20% de volumen) y luego un ajuste corto.
- Las cargas se calculan con el RM de la evaluación inicial. El plan queda fijo al crearlo (evaluación, equipo y competencia): para cambiar algo hay que eliminarlo y crear uno nuevo. Las re-evaluaciones de cada descarga se anotan como progreso y base del siguiente plan. Pendiente decidir si deben actualizar las cargas de los mesociclos siguientes.

## 6. Semana tipo ✅

- **Lunes a viernes**: gimnasio por la mañana (fuerza, halterofilia, crossfit) y técnica-táctica por la tarde.
- **Sábado**: sparring todo el día, con una variante por fase:
  - Acumulación: situaciones de combate y marcación
  - Intensificación: sparring continuo
  - Realización: rotación de 5 rivales distintos, uno por round, más la lista de estilos a buscar
  - Taper: sparring liviano de timing
- **Domingo**: descanso.

### Contenido técnico de las tardes 🟡 (`src/disciplinas/`, rotación en `src/motor/plan.ts`)

- Cada disciplina tiene un banco de drills por fase, más **fundamentos** para adaptación, preparación general y descarga (si no los tiene, se usan los de acumulación).
- Cada tarde usa dos drills. El primero avanza un puesto por día y cinco por semana; el segundo está unos puestos más adelante en el banco. Así ninguna tarde repite pareja en la semana y el mismo día cambia de una semana a la siguiente.
- Los bancos se ordenan alternando enfoques (patadas, distancia, contraataque, combinaciones, táctica) para que una tarde mezcle cosas distintas.
- Los drills marcados `propuesta: true` en el código están pendientes de validar.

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
- [ ] Varias competencias en el calendario (competir mes a mes dentro del mismo período).
- [ ] Guardar el historial de evaluaciones para ver el progreso entre mesociclos.
- [ ] Registro diario (pulso, RPE, peso, sueño) y ajuste automático de la carga.
- [x] Más drills por fase para que las tardes no se repitan (TKD: 8 de fundamentos, 8 de acumulación, 8 de intensificación, 6 de realización y 4 de taper).
- [ ] Validar los drills de TKD marcados como `propuesta`.
- [ ] Perfiles de boxeo, kickboxing y MMA validados por alguien de cada disciplina.
- [ ] Clima (calor y humedad) además de la altitud.
- [ ] Capa de IA: personalizar drills y explicar el porqué de cada sesión dentro de estas reglas.
