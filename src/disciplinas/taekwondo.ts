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
  tecnica: {
    acumulacion: [
      { nombre: "Volumen de patadas por bloques", descripcion: "Bandal, dollyo, naeryo y dwit chagi a pierna adelantada y atrasada: 6 bloques × 3', técnica limpia antes que velocidad." },
      { nombre: "Desplazamientos", descripcion: "Entradas, salidas, cambios de guardia y pasos laterales con escalera o conos." },
      { nombre: "Combinaciones base", descripcion: "Cadenas de 2–3 patadas con cambio de nivel (tronco–cabeza)." },
    ],
    intensificacion: [
      { nombre: "Contraataque", descripcion: "Bandal y dwit chagi de contra sobre ataque del compañero; trabajo de timing con paleta." },
      { nombre: "Cierre de distancia", descripcion: "Entrar con pierna adelantada (cut kick / pierna adelantada) y cerrar con golpe a cabeza." },
      { nombre: "Pierna adelantada", descripcion: "Series de ataques y bloqueos con pierna adelantada para controlar la distancia." },
    ],
    realizacion: [
      { nombre: "Situaciones de marcador", descripcion: "Vas perdiendo por 2 con 20\" en el reloj; vas ganando por 1 y debes administrar; empate al último round." },
      { nombre: "Estrategia por tipo de rival", descripcion: "Plan de pelea contra contragolpeador, rival alto, rival agresivo de cuerpo a cuerpo." },
      { nombre: "Peto electrónico", descripcion: "Precisión y potencia mínima para marcar con peto y casco electrónicos; evitar acciones que no puntúan." },
    ],
    taper: [
      { nombre: "Velocidad y timing", descripcion: "Pocas repeticiones, máxima calidad: reacción a estímulo, salidas explosivas." },
      { nombre: "Repaso táctico", descripcion: "Repasar 2–3 planes de pelea y las acciones que más puntos te dan." },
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
};
