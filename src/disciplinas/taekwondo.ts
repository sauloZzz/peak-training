import type { PerfilDisciplina } from "../motor/tipos";

// Taekwondo olímpico (reglamento World Taekwondo, combate).
// Contenido validado con la experiencia del usuario (ex-competidor).
export const taekwondo: PerfilDisciplina = {
  id: "taekwondo",
  nombre: "Taekwondo (combate olímpico)",
  estado: "validado",
  formatos: [
    {
      id: "torneo",
      nombre: "Torneo (varios combates en un día)",
      combate: { rounds: 3, duracionRoundSeg: 120, descansoSeg: 60 },
      combatesPorDia: { min: 4, max: 6 },
      semanasCampamento: 4,
    },
  ],
  prueba: {
    nombre: "Test de bandal",
    accion: "patadas bandal",
    series: 3,
    duracionSerieSeg: 120,
    descansoSeg: 60,
  },
  categorias: {
    M: [54, 58, 63, 68, 74, 80, 87, null],
    F: [46, 49, 53, 57, 62, 67, 73, null],
  },
  // Las listas se recorren en rotación: dos drills seguidos van en la misma tarde, por eso se alternan enfoques
  // (patadas, distancia, contraataque, combinaciones, táctica). Los marcados con `propuesta` están pendientes de validar.
  fundamentos: [
    { nombre: "Técnica de patadas a paleta", descripcion: "Bandal, dollyo, naeryo, yop y dwit chagi, 5×2' por patada alternando piernas. Foco en recoger la pierna y volver a guardia.", propuesta: true },
    { nombre: "Guardia y desplazamientos", descripcion: "Paso adelante y atrás, cambio de guardia, salida lateral y retroceso en escalera o conos: 6×2' con 1' de pausa.", propuesta: true },
    { nombre: "Pierna adelantada básica", descripcion: "Levantar la rodilla sin avisar con el hombro: bandal y yop (corte) de pierna adelantada, 5×10 por pierna.", propuesta: true },
    { nombre: "Juego de espejo", descripcion: "En parejas, uno se mueve libre y el otro mantiene la distancia de patada. 6×1' cambiando de rol.", propuesta: true },
    { nombre: "Combinaciones de dos tiempos", descripcion: "Bandal–bandal, bandal–dollyo y pierna adelantada–bandal atrás a paleta: 4×10 de cada una.", propuesta: true },
    { nombre: "Patadas de giro básicas", descripcion: "Dwit chagi y dwi huryeo a paleta: primero la cabeza, luego la cadera. 5×6 por lado, equilibrio al terminar.", propuesta: true },
    { nombre: "Puño y trabajo de cerca", descripcion: "Golpe recto al peto, bloqueos con los brazos y salir del cuerpo a cuerpo sin empujar ni agarrar (gam-jeom). 6×1'.", propuesta: true },
    { nombre: "Patadas altas controladas", descripcion: "Dollyo y naeryo lentas a la altura de la cabeza, sosteniendo 2\" arriba: 3×10 por pierna. Flexibilidad aplicada.", propuesta: true },
  ],
  tecnica: {
    acumulacion: [
      { nombre: "Volumen de patadas por bloques", descripcion: "Bandal, dollyo, naeryo y dwit chagi a pierna adelantada y atrasada: 6 bloques × 3', técnica limpia antes que velocidad." },
      { nombre: "Desplazamientos", descripcion: "Entradas, salidas, cambios de guardia y pasos laterales con escalera o conos." },
      { nombre: "Combinaciones base", descripcion: "Cadenas de 2–3 patadas con cambio de nivel (tronco–cabeza)." },
      { nombre: "Ataque y contra en parejas", descripcion: "A ataca con bandal, B contraataca con bandal de pierna atrasada; cambian de rol cada 10 repeticiones. 6 series.", propuesta: true },
      { nombre: "Resistencia de patadas al saco", descripcion: "8×1' de bandal alterno al saco a ritmo alto, 30\" de pausa. Cuenta las patadas de cada serie.", propuesta: true },
      { nombre: "Uso del área", descripcion: "Trabajar cerca de la línea: no salir del área (gam-jeom), girar para dejar al rival contra la línea y salir en diagonal.", propuesta: true },
      { nombre: "Patadas a la cabeza", descripcion: "Dollyo, naeryo de pierna adelantada y corte + dollyo a paleta alta: 5×8 por técnica, precisión antes que fuerza.", propuesta: true },
      { nombre: "Cuerpo a cuerpo", descripcion: "Puño + bandal corto, bandal cerrado y naeryo de cerca para puntuar sin separarse. 6×1' con compañero.", propuesta: true },
    ],
    intensificacion: [
      { nombre: "Contraataque", descripcion: "Bandal y dwit chagi de contra sobre ataque del compañero; trabajo de timing con paleta." },
      { nombre: "Cierre de distancia", descripcion: "Entrar con pierna adelantada (cut kick / pierna adelantada) y cerrar con golpe a cabeza." },
      { nombre: "Pierna adelantada", descripcion: "Series de ataques y bloqueos con pierna adelantada para controlar la distancia." },
      { nombre: "Ráfagas a paleta", descripcion: "8×(10\" de patadas al máximo + 20\" de desplazamiento activo). Mantener la técnica aunque llegue la fatiga.", propuesta: true },
      { nombre: "Giros de contra", descripcion: "Dwit chagi y dwi huryeo de contra al bandal del compañero: los giros dan más puntos. 5×6 por lado.", propuesta: true },
      { nombre: "Fintas", descripcion: "Amagar con la rodilla o el hombro, leer la reacción del rival y atacar el hueco que deja. 6×1'30\".", propuesta: true },
      { nombre: "Reacción al estímulo", descripcion: "El entrenador muestra la paleta a distintas alturas y ángulos; patear en cuanto aparece. 6×20 estímulos.", propuesta: true },
      { nombre: "Cadenas de 3–4 patadas", descripcion: "Combinaciones largas que cambian de ángulo y terminan fuera de la línea de contra del rival.", propuesta: true },
    ],
    realizacion: [
      { nombre: "Situaciones de marcador", descripcion: "Vas perdiendo por 2 con 20\" en el reloj; vas ganando por 1 y debes administrar; empate al último round." },
      { nombre: "Estrategia por tipo de rival", descripcion: "Plan de pelea contra contragolpeador, rival alto, rival agresivo de cuerpo a cuerpo." },
      { nombre: "Peto electrónico", descripcion: "Precisión y potencia mínima para marcar con peto y casco electrónicos; evitar acciones que no puntúan." },
      { nombre: "Round a round", descripcion: "Cada round se gana por separado: rounds sueltos de 2' empezando a ganar o a perder 1–1 en rounds, con un plan para cada caso.", propuesta: true },
      { nombre: "Penalizaciones (gam-jeom)", descripcion: "Sparring condicionado: no agarrar, no empujar, no caer, no salir del área. Cada falta suma 1 punto al compañero.", propuesta: true },
      { nombre: "Primeros y últimos segundos", descripcion: "Rounds de 30\": abrir el marcador en el arranque y cerrar el round sin dar contra en el final.", propuesta: true },
    ],
    taper: [
      { nombre: "Velocidad y timing", descripcion: "Pocas repeticiones, máxima calidad: reacción a estímulo, salidas explosivas." },
      { nombre: "Repaso táctico", descripcion: "Repasar 2–3 planes de pelea y las acciones que más puntos te dan." },
      { nombre: "Tus acciones de puntos", descripcion: "Las 3 acciones que más puntos te dan: 5 repeticiones perfectas de cada una, descanso completo.", propuesta: true },
      { nombre: "Rutina de competencia", descripcion: "Ensayar el calentamiento y lo que harás entre combates, como el día del torneo.", propuesta: true },
    ],
  },
  sparring: {
    acumulacion: { nombre: "Situaciones de combate y marcación", descripcion: "Sparring por situaciones con objetivos concretos y trabajo de marcación con peto." },
    intensificacion: { nombre: "Sparring continuo", descripcion: "Rounds continuos de sparring con descanso reducido; mantener ritmo alto toda la sesión." },
    realizacion: { nombre: "Rotación de rivales", descripcion: "Combate de 5 rounds seguidos, un rival distinto por round, para adaptarte a estilos diferentes y mantenerte alerta." },
    taper: { nombre: "Sparring liviano de timing", descripcion: "Contacto ligero, solo timing y distancia. Nada de sparring duro a menos de 5 días de competir." },
  },
  estilosRival: ["contragolpeador", "pierna adelantada", "rival más alto", "agresivo de cuerpo a cuerpo", "zurdo / guardia contraria"],
  enfasisFisico: ["Flexibilidad dinámica de cadera e isquiotibiales", "Pliometría unilateral", "Core antirrotación"],
  tacticaEstatura: {
    alto: "Aprovecha tu alcance: pierna adelantada para controlar la distancia, patadas a la cabeza y contraataque desde lejos. Evita que te metan al cuerpo a cuerpo.",
    compacto: "Tus rivales suelen tener más alcance: trabaja el cierre de distancia, el cuerpo a cuerpo (puño, bandal corto, naeryo de cerca) y el contraataque al ataque largo.",
  },
};
