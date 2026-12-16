import type { Animacion, Pose } from "./figura";

// Biblioteca de ejercicios con vista previa animada y explicación, al estilo de las apps de gimnasio.
// Cada ejercicio tiene patrones que lo reconocen en los bloques del plan (nombre + detalle).

export type Categoria = "Fuerza" | "Potencia" | "Resistencia" | "Core y movilidad" | "Técnica";

export interface Ejercicio {
  id: string;
  nombre: string;
  categoria: Categoria;
  musculos: string[];
  pasos: string[];
  errores: string[];
  patrones: RegExp[];
  animacion: Animacion;
}

// --- poses reutilizables ------------------------------------------------------

const de_pie: Pose = { t: 0, bc: [8, 12], bl: [-6, 12], pc: [2, -2], pl: [-3, 2] };
const guardia: Pose = { t: -5, bc: [35, -140], bl: [20, -130], pc: [-22, 6], pl: [18, -6] };
/** Brazos en rack frontal (barra apoyada en los hombros, codos altos). */
const rack: Pick<Pose, "bc" | "bl"> = { bc: [95, -165], bl: [90, -160] };
/** Brazos sujetando una barra sobre la espalda. */
const espalda: Pick<Pose, "bc" | "bl"> = { bc: [-35, -120], bl: [-30, -120] };
const sentado = (t: number, muslo = 85): Pick<Pose, "t" | "pc" | "pl"> => ({ t, pc: [muslo, -muslo - 30], pl: [muslo - 5, -muslo - 25] });

const patada = (extension: Pose["pc"], t: number, ms = 520): Animacion => ({
  ms,
  escena: [extension[0] >= 100 ? "paletaAlta" : "paleta"],
  poses: [
    guardia,
    { ...guardia, t: t / 2, pc: [100, -125], pl: [0, -4] },
    { ...guardia, t, pc: extension, pl: [-4, 0] },
    { ...guardia, t: t / 2, pc: [100, -125], pl: [0, -4] },
  ],
});

const correr = (amplitud: number, t: number, ms: number): Animacion => ({
  ms,
  poses: [
    { t, bc: [-amplitud * 0.8, 95], bl: [amplitud * 0.8, 85], pc: [amplitud, -amplitud * 1.5], pl: [-amplitud * 0.6, -40], sube: 1 },
    { t, bc: [amplitud * 0.8, 85], bl: [-amplitud * 0.8, 95], pc: [-amplitud * 0.6, -40], pl: [amplitud, -amplitud * 1.5], sube: 1 },
  ],
});

// --- catálogo -----------------------------------------------------------------

export const EJERCICIOS: Ejercicio[] = [
  {
    id: "sentadilla", nombre: "Sentadilla con barra", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Aductores", "Core"],
    pasos: [
      "Barra apoyada sobre los trapecios, pies a la anchura de los hombros y puntas ligeramente hacia fuera.",
      "Toma aire, aprieta el abdomen y baja llevando la cadera atrás y abajo, rodillas en la dirección de las puntas.",
      "Baja hasta que el muslo quede al menos paralelo al suelo, con la espalda neutra.",
      "Sube empujando el suelo con todo el pie y suelta el aire al final.",
      "En la máquina Smith: pies un poco por delante de la barra. El recorrido es guiado y no trabaja el equilibrio, así que la carga es orientativa.",
    ],
    errores: ["Rodillas que se van hacia dentro al subir.", "Talones que se despegan del suelo.", "Redondear la zona lumbar abajo."],
    patrones: [/\bsentadilla\b(?! goblet| con salto| frontal| con mancuernas| búlgara)/i],
    animacion: {
      ms: 1100, carga: "barraEspalda",
      poses: [{ t: 5, ...espalda, pc: [0, 0], pl: [0, 0] }, { ...sentado(40), ...espalda }],
    },
  },
  {
    id: "sentadilla-goblet", nombre: "Sentadilla goblet", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Core"],
    pasos: [
      "Sujeta una pesa rusa o mancuerna pegada al pecho, codos hacia abajo.",
      "Baja entre las piernas manteniendo el pecho alto.",
      "Los codos pasan por dentro de las rodillas abajo; sube empujando con todo el pie.",
    ],
    errores: ["Dejar caer el pecho hacia delante.", "Separar la pesa del cuerpo."],
    patrones: [/sentadillas? goblet/i],
    animacion: {
      ms: 1000, carga: "pesa",
      poses: [{ t: 3, bc: [25, -150], bl: [20, -150], pc: [0, 0], pl: [0, 0] }, { ...sentado(28), bc: [40, -150], bl: [35, -150] }],
    },
  },
  {
    id: "press-banca", nombre: "Press de banca", categoria: "Fuerza",
    musculos: ["Pectoral", "Tríceps", "Deltoides anterior"],
    pasos: [
      "Acostado en el banco, ojos bajo la barra, pies firmes en el suelo y escápulas juntas.",
      "Agarra la barra algo más abierto que los hombros y sácala con los brazos estirados.",
      "Baja controlado hasta tocar la parte baja del pecho, codos a unos 45° del cuerpo.",
      "Empuja la barra hacia arriba y un poco hacia la cabeza hasta estirar los brazos.",
      "En la máquina Smith: coloca el banco para que la barra baje a la parte baja del pecho; el recorrido es recto.",
    ],
    errores: ["Rebotar la barra en el pecho.", "Levantar la cadera del banco.", "Abrir los codos a 90°."],
    patrones: [/press de banca|press banca/i],
    animacion: {
      ms: 1100, carga: "barraManos", escena: ["banco"],
      poses: [
        { t: -90, x: 60, y: 69, bc: [180, 0], bl: [180, 0], pc: [70, -70], pl: [65, -65] },
        { t: -90, x: 60, y: 69, bc: [-20, 175], bl: [-20, 175], pc: [70, -70], pl: [65, -65] },
      ],
    },
  },
  {
    id: "peso-muerto", nombre: "Peso muerto", categoria: "Fuerza",
    musculos: ["Glúteos", "Isquiotibiales", "Espalda baja", "Dorsales"],
    pasos: [
      "Pies a la anchura de la cadera, barra sobre la mitad del pie, cerca de las tibias.",
      "Agarra la barra justo por fuera de las piernas; espalda neutra y pecho arriba.",
      "Empuja el suelo y lleva la cadera adelante, con la barra rozando las piernas.",
      "Termina de pie con glúteos apretados, sin echar el cuerpo hacia atrás. Baja con el mismo recorrido.",
      "Con barra hexagonal: te pones dentro de la barra y agarras las asas a los lados; la espalda queda más vertical y es más fácil mantenerla recta.",
    ],
    errores: ["Redondear la espalda.", "Alejar la barra del cuerpo.", "Tirar con los brazos."],
    patrones: [/peso muerto(?! con mancuernas| con pesa| a una pierna)/i],
    animacion: {
      ms: 1200, carga: "barraManos",
      poses: [{ t: 0, bc: [0, 0], bl: [0, 0], pc: [0, 0], pl: [0, 0] }, { t: 68, bc: [0, 0], bl: [0, 0], pc: [55, -65], pl: [50, -60] }],
    },
  },
  {
    id: "remo", nombre: "Remo (barra, mancuerna o banda)", categoria: "Fuerza",
    musculos: ["Dorsales", "Romboides", "Bíceps"],
    pasos: [
      "Inclina el tronco hacia delante con la espalda recta y las rodillas algo flexionadas.",
      "Deja colgar el peso con el brazo estirado.",
      "Tira llevando el codo hacia atrás y arriba, pegado al cuerpo, y junta la escápula.",
      "Baja controlado sin girar el tronco.",
    ],
    errores: ["Tirar con impulso del cuerpo.", "Encoger los hombros hacia las orejas."],
    patrones: [/\bremo\b(?! invertido| en trx)/i],
    animacion: {
      ms: 900, carga: "mancuernas",
      poses: [
        { t: 70, bc: [0, 0], bl: [0, 0], pc: [30, -35], pl: [25, -30] },
        { t: 70, bc: [-85, 85], bl: [-85, 85], pc: [30, -35], pl: [25, -30] },
      ],
    },
  },
  {
    id: "dominadas", nombre: "Dominadas (o jalón en polea)", categoria: "Fuerza",
    musculos: ["Dorsales", "Bíceps", "Antebrazos", "Core"],
    pasos: [
      "Cuelga de la barra con agarre algo más abierto que los hombros.",
      "Baja las escápulas antes de tirar.",
      "Sube hasta pasar la barbilla por encima de la barra, sin balancearte.",
      "Baja controlado hasta estirar los brazos.",
      "Sin barra fija, jalón al pecho en polea: lleva la barra a la clavícula con el pecho alto, sin echar el tronco atrás.",
    ],
    errores: ["Balancear las piernas para subir.", "Hacer medio recorrido."],
    patrones: [/dominadas|jal[oó]n/i],
    animacion: {
      ms: 1000, escena: ["barraFija"],
      poses: [
        { t: 0, x: 50, y: 58, bc: [178, 0], bl: [178, 0], pc: [8, -30], pl: [4, -25] },
        { t: 0, x: 50, y: 37, bc: [25, 150], bl: [25, 150], pc: [15, -45], pl: [10, -40] },
      ],
    },
  },
  {
    id: "zancadas", nombre: "Zancadas", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Estabilidad de cadera"],
    pasos: [
      "De pie, da un paso largo hacia delante.",
      "Baja hasta que la rodilla de atrás casi toque el suelo, con la rodilla de delante sobre el tobillo.",
      "Empuja con la pierna de delante para volver y alterna.",
    ],
    errores: ["Rodilla delantera que se va hacia dentro.", "Paso demasiado corto."],
    patrones: [/zancadas?/i],
    animacion: {
      ms: 1000,
      poses: [
        { t: 0, bc: [10, 20], bl: [-5, 20], pc: [22, -5], pl: [-22, 5] },
        { t: 2, bc: [10, 20], bl: [-5, 20], pc: [82, -84], pl: [-12, -85] },
      ],
    },
  },
  {
    id: "cargada", nombre: "Cargada (clean)", categoria: "Potencia",
    musculos: ["Cadena posterior", "Cuádriceps", "Trapecios"],
    pasos: [
      "Empieza como en el peso muerto (o con la barra a la altura de las rodillas en la cargada colgante).",
      "Sube la barra pegada a las piernas y, al pasar las rodillas, extiende cadera, rodillas y tobillos de golpe.",
      "Encoge los hombros y mete los codos rápido por debajo de la barra.",
      "Recíbela sobre los hombros, codos altos, en media sentadilla, y ponte de pie.",
    ],
    errores: ["Tirar con los brazos antes de extender la cadera.", "Recibir con los codos bajos.", "Alejar la barra del cuerpo."],
    patrones: [/cargadas?\b/i],
    animacion: {
      ms: 650, carga: "barraManos",
      poses: [
        { t: 45, bc: [0, 0], bl: [0, 0], pc: [55, -75], pl: [50, -70] },
        { t: -8, bc: [8, 0], bl: [8, 0], pc: [-6, 0], pl: [-6, 0], sube: 4 },
        { t: 12, ...rack, ...{ pc: [48, -70], pl: [44, -65] } },
        { t: 0, ...rack, pc: [0, 0], pl: [0, 0] },
      ],
    },
  },
  {
    id: "thruster", nombre: "Thruster", categoria: "Resistencia",
    musculos: ["Piernas", "Hombros", "Tríceps", "Core"],
    pasos: [
      "Barra en rack frontal sobre los hombros, codos altos.",
      "Haz una sentadilla frontal completa.",
      "Al subir, usa el impulso de las piernas para empujar la barra por encima de la cabeza.",
      "Baja la barra a los hombros mientras empiezas la siguiente sentadilla.",
    ],
    errores: ["Separar la sentadilla y el empuje (pierdes el impulso).", "Arquear la zona lumbar arriba."],
    patrones: [/thrusters?/i],
    animacion: {
      ms: 800, carga: "barraManos",
      poses: [{ ...sentado(25), ...rack }, { t: 0, ...rack, pc: [0, 0], pl: [0, 0] }, { t: 0, bc: [178, 0], bl: [178, 0], pc: [0, 0], pl: [0, 0] }],
    },
  },
  {
    id: "flexiones", nombre: "Flexiones de pecho", categoria: "Fuerza",
    musculos: ["Pectoral", "Tríceps", "Core"],
    pasos: [
      "Manos bajo los hombros, cuerpo en línea recta de la cabeza a los talones.",
      "Baja el pecho hasta casi tocar el suelo con los codos a unos 45°.",
      "Empuja hasta estirar los brazos sin perder la línea del cuerpo.",
    ],
    errores: ["Dejar caer la cadera.", "Abrir los codos en cruz."],
    patrones: [/flexiones/i],
    animacion: {
      ms: 900,
      poses: [
        { t: 66, x: 45, bc: [0, 0], bl: [0, 0], pc: [-66, 0], pl: [-64, 0] },
        { t: 73, x: 45, bc: [-55, 55], bl: [-55, 55], pc: [-73, 0], pl: [-71, 0] },
      ],
    },
  },
  {
    id: "swing", nombre: "Swing con pesa rusa", categoria: "Potencia",
    musculos: ["Glúteos", "Isquiotibiales", "Core"],
    pasos: [
      "Pies algo más abiertos que la cadera, pesa rusa entre las piernas.",
      "Bisagra de cadera: lleva la pesa hacia atrás entre los muslos con la espalda recta.",
      "Extiende la cadera de golpe para que la pesa suba hasta la altura del pecho; los brazos solo la guían.",
    ],
    errores: ["Hacer sentadilla en lugar de bisagra.", "Levantar la pesa con los hombros."],
    patrones: [/swings?\b/i],
    animacion: {
      ms: 650, carga: "pesa",
      poses: [{ t: 62, bc: [-15, 0], bl: [-15, 0], pc: [35, -40], pl: [30, -35] }, { t: -4, bc: [92, 0], bl: [92, 0], pc: [0, 0], pl: [0, 0] }],
    },
  },
  {
    id: "burpee", nombre: "Burpee", categoria: "Resistencia",
    musculos: ["Cuerpo completo", "Capacidad aeróbica"],
    pasos: [
      "De pie, agáchate y apoya las manos en el suelo.",
      "Lanza los pies atrás hasta la plancha (con flexión si se pide).",
      "Recoge los pies junto a las manos de un salto.",
      "Salta con los brazos arriba y vuelve a empezar.",
    ],
    errores: ["Dejar caer la cadera en la plancha.", "Aterrizar con las piernas rígidas."],
    patrones: [/burpees?/i],
    animacion: {
      ms: 420,
      poses: [
        de_pie,
        { t: 70, bc: [-60, 0], bl: [-60, 0], pc: [95, -140], pl: [90, -135] },
        { t: 66, bc: [0, 0], bl: [0, 0], pc: [-66, 0], pl: [-64, 0] },
        { t: 70, bc: [-60, 0], bl: [-60, 0], pc: [95, -140], pl: [90, -135] },
        { t: 0, bc: [175, 0], bl: [175, 0], pc: [-5, 10], pl: [-5, 10], sube: 7 },
      ],
    },
  },
  {
    id: "salto-cajon", nombre: "Salto al cajón", categoria: "Potencia",
    musculos: ["Cuádriceps", "Glúteos", "Gemelos"],
    pasos: [
      "De pie frente al cajón, a medio paso de distancia.",
      "Lleva los brazos atrás y flexiona cadera y rodillas.",
      "Salta lanzando los brazos y cae suave con los dos pies sobre el cajón, en media sentadilla.",
      "Ponte de pie arriba y baja caminando, no saltando.",
    ],
    errores: ["Caer con las rodillas hacia dentro.", "Elegir un cajón tan alto que caes en sentadilla profunda."],
    patrones: [/saltos? al caj[oó]n/i],
    animacion: {
      ms: 600, escena: ["cajon"],
      poses: [
        { ...de_pie, x: 38 },
        { t: 45, x: 38, bc: [-70, 0], bl: [-70, 0], pc: [65, -85], pl: [60, -80] },
        { t: 20, x: 55, bc: [160, 0], bl: [160, 0], pc: [80, -120], pl: [75, -115], sube: 20 },
        { t: 30, x: 74, bc: [60, 0], bl: [60, 0], pc: [60, -80], pl: [55, -75], sube: 14 },
        { ...de_pie, x: 74, sube: 14 },
      ],
    },
  },
  {
    id: "salto-vertical", nombre: "Salto vertical", categoria: "Potencia",
    musculos: ["Cuádriceps", "Glúteos", "Gemelos"],
    pasos: [
      "Pies a la anchura de la cadera.",
      "Baja rápido a un cuarto de sentadilla llevando los brazos atrás.",
      "Salta lo más alto posible lanzando los brazos arriba.",
      "Cae suave sobre la punta de los pies y amortigua con las rodillas.",
    ],
    errores: ["Pausar abajo (pierdes el rebote).", "Aterrizar con las piernas rígidas."],
    patrones: [/sentadillas? con salto|\bsaltos?\b(?! al caj| larg)/i],
    animacion: {
      ms: 550,
      poses: [
        de_pie,
        { t: 40, bc: [-75, 0], bl: [-75, 0], pc: [60, -80], pl: [55, -75] },
        { t: -2, bc: [175, 0], bl: [175, 0], pc: [-4, 6], pl: [-4, 6], sube: 16 },
        { t: 20, bc: [20, 0], bl: [20, 0], pc: [35, -50], pl: [30, -45] },
      ],
    },
  },
  {
    id: "carrera", nombre: "Carrera continua", categoria: "Resistencia",
    musculos: ["Capacidad aeróbica", "Piernas"],
    pasos: [
      "Corre relajado, con el tronco un poco inclinado y la mirada al frente.",
      "Pisa debajo de la cadera, no muy por delante; zancada corta y frecuente.",
      "En zona 2 debes poder hablar en frases completas. En intervalos, sigue el ritmo indicado.",
      "La bicicleta sirve igual para el trabajo aeróbico si quieres cuidar las articulaciones.",
    ],
    errores: ["Ir demasiado rápido en los días de zona 2.", "Talonear muy por delante del cuerpo."],
    patrones: [/rodaje|carrera|caminata|bici/i],
    animacion: correr(38, 8, 380),
  },
  {
    id: "sprint", nombre: "Sprint", categoria: "Potencia",
    musculos: ["Glúteos", "Isquiotibiales", "Velocidad"],
    pasos: [
      "Sal desde parado con el tronco inclinado hacia delante.",
      "Empuja fuerte el suelo hacia atrás y lleva la rodilla alta.",
      "Brazos con braceo amplio y rápido, codos a 90°.",
      "Recupera por completo entre repeticiones: la calidad es lo que cuenta.",
    ],
    errores: ["Hacer sprints sin calentar.", "Acortar la pausa y convertirlo en resistencia."],
    patrones: [/sprints?/i],
    animacion: correr(60, 18, 260),
  },
  {
    id: "core", nombre: "Press Pallof (core antirrotación)", categoria: "Core y movilidad",
    musculos: ["Oblicuos", "Transverso abdominal"],
    pasos: [
      "De lado a una polea o banda elástica anclada a la altura del pecho.",
      "Sujeta el agarre pegado al esternón, rodillas algo flexionadas.",
      "Estira los brazos al frente sin dejar que el tronco gire hacia el anclaje.",
      "Aguanta 2\" y vuelve. 8–12 por lado.",
      "Sin banda ni polea: plancha lateral de 30–40\" por lado o plancha tocándote el hombro contrario sin mover la cadera.",
    ],
    errores: ["Girar el tronco o la cadera.", "Contener la respiración."],
    patrones: [/\bcore\b/i],
    animacion: {
      ms: 1000, escena: ["cable"],
      poses: [{ t: 0, bc: [35, -150], bl: [30, -150], pc: [10, -15], pl: [-8, -10] }, { t: 0, bc: [88, 0], bl: [86, 0], pc: [10, -15], pl: [-8, -10] }],
    },
  },
  {
    id: "movilidad", nombre: "Movilidad de cadera y piernas", categoria: "Core y movilidad",
    musculos: ["Flexores de cadera", "Isquiotibiales", "Aductores"],
    pasos: [
      "Balanceos de pierna adelante y atrás, apoyado en una pared: 10–15 por pierna, cada vez más alto.",
      "Balanceos laterales cruzando por delante del cuerpo.",
      "Termina con estiramientos dinámicos: zancada con giro, sentadilla profunda sostenida.",
      "Después del entrenamiento puedes sostener los estiramientos 20–30\".",
    ],
    errores: ["Forzar con rebotes bruscos en frío.", "Inclinar el tronco para ganar altura."],
    patrones: [/movilidad|flexibilidad|estiramientos/i],
    animacion: {
      ms: 650,
      poses: [
        { t: 0, bc: [12, 10], bl: [-8, 10], pc: [95, 0], pl: [0, 0] },
        { t: 4, bc: [12, 10], bl: [-8, 10], pc: [-40, 0], pl: [0, 0] },
      ],
    },
  },
  {
    id: "pliometria", nombre: "Saltos a una pierna", categoria: "Potencia",
    musculos: ["Glúteos", "Cuádriceps", "Tobillo"],
    pasos: [
      "Apóyate sobre una pierna con la rodilla algo flexionada.",
      "Salta hacia delante o arriba con esa pierna, ayudándote de los brazos.",
      "Cae sobre la misma pierna, estable y con la rodilla alineada; aguanta 1\" antes del siguiente.",
    ],
    errores: ["Rodilla que se va hacia dentro al caer.", "Encadenar saltos sin control."],
    patrones: [/pliometr/i],
    animacion: {
      ms: 520,
      poses: [
        { t: 30, bc: [-60, 20], bl: [40, 20], pc: [50, -70], pl: [70, -110] },
        { t: 5, bc: [80, 20], bl: [-40, 20], pc: [-8, 0], pl: [75, -110], sube: 12 },
      ],
    },
  },
  {
    id: "sentadilla-frontal", nombre: "Sentadilla frontal", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Core"],
    pasos: [
      "Sin rack: sube la barra del suelo a los hombros con una cargada.",
      "Barra apoyada delante, sobre los hombros, con los codos altos y apuntando al frente.",
      "Baja con el tronco lo más vertical posible hasta romper el paralelo.",
      "Sube empujando con todo el pie sin dejar caer los codos.",
    ],
    errores: ["Bajar los codos (la barra se va hacia delante).", "Inclinar el tronco como en la sentadilla trasera."],
    patrones: [/sentadilla frontal/i],
    animacion: { ms: 1100, carga: "barraManos", poses: [{ t: 3, ...rack, pc: [0, 0], pl: [0, 0] }, { ...sentado(22), ...rack }] },
  },
  {
    id: "sentadilla-mancuernas", nombre: "Sentadilla con mancuernas", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Agarre"],
    pasos: [
      "Una mancuerna en cada mano, brazos estirados a los lados del cuerpo.",
      "Baja como en la sentadilla con barra, pecho alto y rodillas en la dirección de las puntas.",
      "Las mancuernas bajan rectas por los costados; sube empujando con todo el pie.",
      "Si las mancuernas se te quedan ligeras, baja más lento (3\") o haz una pausa abajo.",
    ],
    errores: ["Redondear la espalda para llegar más abajo.", "Dejar que las mancuernas se vayan hacia delante."],
    patrones: [/sentadilla con mancuernas/i],
    animacion: { ms: 1100, carga: "mancuernas", poses: [{ t: 3, bc: [0, 0], bl: [0, 0], pc: [0, 0], pl: [0, 0] }, { ...sentado(32), bc: [0, 0], bl: [0, 0] }] },
  },
  {
    id: "sentadilla-bulgara", nombre: "Sentadilla búlgara", categoria: "Fuerza",
    musculos: ["Cuádriceps", "Glúteos", "Estabilidad de cadera"],
    pasos: [
      "De espaldas a una silla, banco o escalón, apoya encima el empeine del pie de atrás.",
      "El pie de delante, a un paso largo; el peso, sobre esa pierna.",
      "Baja recto hasta que la rodilla de atrás casi toque el suelo.",
      "Sube empujando con el talón de delante. Termina todas las repeticiones y cambia de pierna.",
    ],
    errores: ["Pie de delante demasiado cerca: la rodilla se pasa mucho de la punta.", "Empujar con la pierna de atrás."],
    patrones: [/sentadilla búlgara/i],
    animacion: {
      ms: 1000, escena: ["escalon"],
      poses: [{ t: 2, bc: [10, 20], bl: [-5, 20], pc: [8, -5], pl: [-25, -45] }, { t: 6, bc: [10, 20], bl: [-5, 20], pc: [75, -75], pl: [-25, -89] }],
    },
  },
  {
    id: "press-mancuernas", nombre: "Press con mancuernas", categoria: "Fuerza",
    musculos: ["Pectoral", "Tríceps", "Deltoides anterior"],
    pasos: [
      "Acostado en un banco (o en el suelo), una mancuerna en cada mano a la altura del pecho.",
      "Empuja las dos mancuernas hacia arriba hasta estirar los brazos, juntándolas un poco arriba.",
      "Baja controlado hasta que los codos queden algo por debajo del pecho (en el suelo, hasta que los codos toquen el suelo).",
      "Con barra y sin banco, el press de suelo se hace igual: el suelo limita el recorrido.",
    ],
    errores: ["Dejar caer las mancuernas al bajar.", "Abrir los codos a 90°."],
    patrones: [/press con mancuernas|press de suelo/i],
    animacion: {
      ms: 1100, carga: "mancuernas", escena: ["banco"],
      poses: [
        { t: -90, x: 60, y: 69, bc: [180, 0], bl: [180, 0], pc: [70, -70], pl: [65, -65] },
        { t: -90, x: 60, y: 69, bc: [-20, 175], bl: [-20, 175], pc: [70, -70], pl: [65, -65] },
      ],
    },
  },
  {
    id: "peso-muerto-mancuernas", nombre: "Peso muerto con mancuernas", categoria: "Fuerza",
    musculos: ["Glúteos", "Isquiotibiales", "Espalda baja", "Agarre"],
    pasos: [
      "Una mancuerna en cada mano (o una pesa rusa entre los pies), delante de los muslos.",
      "Espalda neutra y pecho arriba: baja llevando la cadera atrás, las mancuernas rozando las piernas.",
      "Baja hasta media tibia o hasta donde mantengas la espalda recta.",
      "Sube empujando el suelo y llevando la cadera adelante; termina con los glúteos apretados.",
    ],
    errores: ["Redondear la espalda al bajar.", "Separar las mancuernas de las piernas."],
    patrones: [/peso muerto con (mancuernas|pesa)/i],
    animacion: {
      ms: 1200, carga: "mancuernas",
      poses: [{ t: 0, bc: [0, 0], bl: [0, 0], pc: [0, 0], pl: [0, 0] }, { t: 68, bc: [0, 0], bl: [0, 0], pc: [55, -65], pl: [50, -60] }],
    },
  },
  {
    id: "peso-muerto-una-pierna", nombre: "Peso muerto a una pierna", categoria: "Fuerza",
    musculos: ["Isquiotibiales", "Glúteos", "Equilibrio"],
    pasos: [
      "De pie sobre una pierna, rodilla apenas flexionada.",
      "Inclina el tronco hacia delante mientras la otra pierna sube estirada hacia atrás, en línea con la espalda.",
      "Baja hasta que el tronco quede casi paralelo al suelo, con la cadera mirando al suelo (sin abrirla).",
      "Vuelve apretando el glúteo de la pierna de apoyo. Con mancuerna o pesa en la mano es más difícil.",
    ],
    errores: ["Girar la cadera hacia fuera.", "Doblar mucho la rodilla de apoyo."],
    patrones: [/peso muerto a una pierna/i],
    animacion: {
      ms: 1200,
      poses: [{ t: 0, bc: [5, 10], bl: [-5, 10], pc: [0, 0], pl: [-5, 10] }, { t: 80, bc: [0, 0], bl: [0, 0], pc: [12, -18], pl: [-80, 0] }],
    },
  },
  {
    id: "remo-invertido", nombre: "Remo invertido", categoria: "Fuerza",
    musculos: ["Dorsales", "Romboides", "Bíceps", "Core"],
    pasos: [
      "Acuéstate boca arriba bajo una mesa firme (o una barra baja) y agarra el borde con los brazos estirados.",
      "Cuerpo recto de los talones a la cabeza, glúteos apretados.",
      "Tira hasta llevar el pecho al borde, juntando las escápulas.",
      "Baja controlado. Más difícil: pies más adelante o elevados.",
      "Con TRX o paralelas bajas es el mismo movimiento: cuanto más horizontal el cuerpo, más difícil.",
    ],
    errores: ["Dejar caer la cadera.", "Tirar con el cuello hacia delante."],
    patrones: [/remo invertido|remo en trx/i],
    animacion: {
      ms: 1000, escena: ["mesa"],
      poses: [
        { t: 70, x: 45, y: 79.5, bc: [180, 0], bl: [180, 0], pc: [-70, 0], pl: [-68, 0] },
        { t: 50, x: 45, y: 71.3, bc: [-80, -136], bl: [-80, -136], pc: [-50, 0], pl: [-48, 0] },
      ],
    },
  },
  {
    id: "salto-largo", nombre: "Salto largo", categoria: "Potencia",
    musculos: ["Glúteos", "Cuádriceps", "Isquiotibiales"],
    pasos: [
      "Pies a la anchura de la cadera, brazos arriba.",
      "Baja rápido llevando los brazos atrás y la cadera atrás.",
      "Salta hacia delante lo más lejos posible lanzando los brazos.",
      "Cae con los dos pies a la vez, amortiguando con cadera y rodillas, y aguanta la caída 1\".",
    ],
    errores: ["Caer con las piernas rígidas.", "Saltar más arriba que adelante."],
    patrones: [/saltos? largos?/i],
    animacion: {
      ms: 520,
      poses: [
        { ...de_pie, x: 26 },
        { t: 50, x: 26, bc: [-80, 0], bl: [-80, 0], pc: [65, -90], pl: [60, -85] },
        { t: 25, x: 50, bc: [120, 0], bl: [120, 0], pc: [70, -60], pl: [65, -55], sube: 10 },
        { t: 40, x: 72, bc: [80, 0], bl: [80, 0], pc: [60, -85], pl: [55, -80] },
        { ...de_pie, x: 72 },
      ],
    },
  },
  {
    id: "bandal", nombre: "Bandal chagi", categoria: "Técnica",
    musculos: ["Flexores de cadera", "Cuádriceps", "Oblicuos"],
    pasos: [
      "Desde la guardia, levanta la rodilla de la pierna de atrás hacia el objetivo.",
      "Gira sobre la punta del pie de apoyo y la cadera a la vez.",
      "Estira la pierna golpeando con el empeine a la altura del peto.",
      "Recoge la pierna rápido y vuelve a la guardia.",
    ],
    errores: ["Avisar con el hombro antes de patear.", "No girar el pie de apoyo.", "Bajar la guardia al patear."],
    patrones: [/bandal|patadas al m[aá]ximo|patadas? al saco|volumen de patadas/i],
    animacion: patada([88, 0], -15),
  },
  {
    id: "dollyo", nombre: "Dollyo chagi (a la cabeza)", categoria: "Técnica",
    musculos: ["Flexores de cadera", "Aductores", "Flexibilidad"],
    pasos: [
      "Igual que el bandal, pero con la rodilla más alta y el tronco un poco atrás.",
      "Gira la cadera por completo para que el empeine llegue a la altura de la cabeza.",
      "Golpea con precisión, no con fuerza: en el casco electrónico basta con un contacto válido.",
      "Recoge y vuelve a guardia.",
    ],
    errores: ["Echar el tronco demasiado atrás y perder el equilibrio.", "Patear sin girar la cadera."],
    patrones: [/dollyo|patadas a la cabeza|golpe a cabeza/i],
    animacion: patada([115, 0], -30),
  },
  {
    id: "naeryo", nombre: "Naeryo chagi (hacha)", categoria: "Técnica",
    musculos: ["Isquiotibiales", "Flexores de cadera", "Flexibilidad"],
    pasos: [
      "Sube la pierna estirada (o con la rodilla flexionada y luego extendida) por encima de la cabeza del rival.",
      "Baja el talón en vertical sobre la cabeza o el hombro.",
      "Recupera la guardia tras el contacto.",
    ],
    errores: ["Levantar la pierna sin control.", "Quedarse sin equilibrio tras la bajada."],
    patrones: [/naeryo/i],
    animacion: {
      ms: 520, escena: ["paletaAlta"],
      poses: [guardia, { ...guardia, t: -25, pc: [165, -5], pl: [-3, 0] }, { ...guardia, t: -10, pc: [100, 0], pl: [-3, 0] }],
    },
  },
  {
    id: "yop", nombre: "Yop chagi y corte (pierna adelantada)", categoria: "Técnica",
    musculos: ["Glúteo medio", "Cuádriceps", "Core"],
    pasos: [
      "Recoge la rodilla al pecho con el pie apuntando al objetivo.",
      "Empuja la pierna en línea recta golpeando con el talón o el canto del pie.",
      "En el corte, usa la pierna adelantada para frenar o anular la entrada del rival.",
      "Recoge y vuelve a guardia.",
    ],
    errores: ["Patear en arco en lugar de en línea recta.", "No recoger antes de extender."],
    patrones: [/\byop\b|\bcorte\b|cut kick|pierna adelantada/i],
    animacion: patada([92, -5], -35, 480),
  },
  {
    id: "dwit", nombre: "Dwit chagi (patada hacia atrás)", categoria: "Técnica",
    musculos: ["Glúteos", "Isquiotibiales", "Core"],
    pasos: [
      "Gira mirando por encima del hombro al objetivo.",
      "Recoge la rodilla y lanza la pierna hacia atrás en línea recta con el talón.",
      "Mantén la vista en el rival durante todo el giro.",
      "Termina el giro y vuelve a guardia.",
    ],
    errores: ["Perder de vista al rival.", "Abrir la patada en arco."],
    patrones: [/dwit/i],
    animacion: {
      ms: 500,
      poses: [guardia, { ...guardia, t: 25, pc: [40, -110], pl: [0, -5] }, { ...guardia, t: 50, pc: [-105, 0], pl: [5, -5] }, { ...guardia, t: 25, pc: [40, -110], pl: [0, -5] }],
    },
  },
  {
    id: "dwi-huryeo", nombre: "Dwi huryeo chagi (gancho de giro)", categoria: "Técnica",
    musculos: ["Isquiotibiales", "Glúteos", "Flexibilidad"],
    pasos: [
      "Gira la cabeza y los hombros para ver al rival por detrás.",
      "Lanza la pierna casi estirada en arco, golpeando con el talón a la cabeza.",
      "Deja que el giro continúe y vuelve a guardia.",
    ],
    errores: ["Girar sin mirar.", "Frenar el giro y perder potencia."],
    patrones: [/dwi huryeo|giros/i],
    animacion: {
      ms: 520,
      poses: [guardia, { ...guardia, t: 30, pc: [-60, -20], pl: [0, -5] }, { ...guardia, t: 40, pc: [-135, -15], pl: [5, -5] }],
    },
  },
  {
    id: "guardia", nombre: "Guardia, desplazamientos y sombra", categoria: "Técnica",
    musculos: ["Gemelos", "Coordinación", "Capacidad aeróbica"],
    pasos: [
      "Guardia de perfil, peso repartido y apoyado en la punta de los pies, brazos protegiendo el tronco.",
      "Mantén un rebote corto y continuo para poder salir en cualquier dirección.",
      "Avanza, retrocede y sal en lateral sin cruzar los pies ni perder la guardia.",
      "En sombra, combina desplazamientos con patadas como si tuvieras un rival delante.",
    ],
    errores: ["Quedarse plantado sobre los talones.", "Bajar los brazos al desplazarse."],
    patrones: [/guardia|desplazamientos|sombra|escalera|juego de espejo/i],
    animacion: {
      ms: 330,
      poses: [{ ...guardia, x: 46 }, { ...guardia, x: 50, sube: 3 }, { ...guardia, x: 54 }, { ...guardia, x: 50, sube: 3 }],
    },
  },
];

const POR_ID = new Map(EJERCICIOS.map((e) => [e.id, e]));

export function ejercicio(id: string): Ejercicio | undefined {
  return POR_ID.get(id);
}

/** Ejercicios que aparecen en un texto, en el orden en que se mencionan. */
export function ejerciciosEn(texto: string): Ejercicio[] {
  const encontrados: { e: Ejercicio; pos: number }[] = [];
  for (const e of EJERCICIOS) {
    let pos = Infinity;
    for (const p of e.patrones) {
      const m = p.exec(texto);
      if (m && m.index < pos) pos = m.index;
    }
    if (pos < Infinity) encontrados.push({ e, pos });
  }
  return encontrados.sort((a, b) => a.pos - b.pos).map((x) => x.e);
}
