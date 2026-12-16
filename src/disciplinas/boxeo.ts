import type { PerfilDisciplina } from "../motor/tipos";

// BORRADOR: sin validar por alguien con experiencia en boxeo.
// Existe para comprobar que el motor funciona igual con otra disciplina.
export const boxeo: PerfilDisciplina = {
  id: "boxeo",
  nombre: "Boxeo (amateur) — borrador",
  estado: "borrador",
  formatos: [
    {
      id: "torneo-amateur",
      nombre: "Torneo amateur (un combate por día)",
      combate: { rounds: 3, duracionRoundSeg: 180, descansoSeg: 60 },
      combatesPorDia: { min: 1, max: 1 },
      semanasCampamento: 4,
    },
  ],
  prueba: {
    nombre: "Test de golpeo en saco",
    accion: "golpes rectos",
    series: 3,
    duracionSerieSeg: 180,
    descansoSeg: 60,
  },
  categorias: {
    M: [50, 55, 60, 65, 70, 75, 80, 85, 90, null],
    F: [48, 51, 54, 57, 60, 65, 70, 75, 80, null],
  },
  tecnica: {
    acumulacion: [
      { nombre: "Fundamentos", descripcion: "Jab, cross, hook y uppercut en sombra y saco, 6 rounds × 3'." },
      { nombre: "Defensa", descripcion: "Bloqueos, esquivas y rolling con compañero o barra." },
    ],
    intensificacion: [
      { nombre: "Combinaciones con salida", descripcion: "Combinaciones de 3–4 golpes terminando con desplazamiento angular." },
      { nombre: "Contragolpe", descripcion: "Contra al jab y al cross en mitts." },
    ],
    realizacion: [
      { nombre: "Planes de pelea", descripcion: "Presión vs. boxeo a distancia; ajustes entre rounds." },
    ],
    taper: [{ nombre: "Velocidad y timing", descripcion: "Mitts cortos, máxima velocidad, poco volumen." }],
  },
  sparring: {
    acumulacion: { nombre: "Sparring técnico", descripcion: "Sparring a media intensidad con objetivos técnicos." },
    intensificacion: { nombre: "Sparring continuo", descripcion: "Rounds de 3' con descanso reducido." },
    realizacion: { nombre: "Rotación de rivales", descripcion: "Un rival fresco por round." },
    taper: { nombre: "Sparring liviano", descripcion: "Nada duro a menos de 7 días de competir." },
  },
  estilosRival: ["fajador", "estilista a distancia", "zurdo", "contragolpeador"],
  enfasisFisico: ["Fuerza de tren superior y rotación", "Resistencia de hombros"],
  tacticaEstatura: {
    alto: "Aprovecha tu alcance: jab, trabajo a distancia y salidas en ángulo. Evita quedarte en la corta distancia.",
    compacto: "Tus rivales suelen tener más alcance: presión, cierre de distancia con movimiento de cintura y trabajo al cuerpo en la corta.",
  },
};
