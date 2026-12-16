// Fotos y videos reales de los ejercicios físicos. Los archivos van en public/ejercicios/<id>/:
//   inicio.jpg y fin.jpg (posición inicial y final, 800 px de lado mayor) y video.mp4 (5–8", sin audio, en bucle).
// `npm run medios` los prepara a partir de los originales. Si un ejercicio no tiene nada, se muestra la figura animada.
// Cada entrada lleva su crédito y licencia: solo se agrega material propio o con licencia que permita usarlo en la app.

export interface Medios {
  /** Una foto, o dos (posición inicial y final) que se alternan. */
  fotos?: string[];
  video?: string;
  /** Autor y licencia, visibles en la ficha. */
  credito: string;
}

// Material de Pixabay (licencia de contenido de Pixabay: uso gratuito, también comercial, sin atribución obligatoria;
// se acredita igual a cada autor). Elegido y revisado a mano: cada foto y video muestra el ejercicio de su ficha.
export const MEDIOS: Record<string, Medios> = {
  "sentadilla": { fotos: ["sentadilla/foto.jpg"], video: "sentadilla/video.mp4", credito: "FabianoAdvertising, xavier_dev · Pixabay (licencia de contenido de Pixabay)" },
  "sentadilla-frontal": { fotos: ["sentadilla-frontal/foto.jpg"], credito: "Pexels · Pixabay (licencia de contenido de Pixabay)" },
  "peso-muerto": { fotos: ["peso-muerto/foto.jpg"], video: "peso-muerto/video.mp4", credito: "revolutionprinters, tixonov_valentin · Pixabay (licencia de contenido de Pixabay)" },
  "press-banca": { fotos: ["press-banca/foto.jpg"], video: "press-banca/video.mp4", credito: "trainmoment, tixonov_valentin · Pixabay (licencia de contenido de Pixabay)" },
  "dominadas": { fotos: ["dominadas/foto.jpg"], video: "dominadas/video.mp4", credito: "katetrysh, tixonov_valentin · Pixabay (licencia de contenido de Pixabay)" },
  "flexiones": { fotos: ["flexiones/foto.jpg"], video: "flexiones/video.mp4", credito: "Keifit, u_mv4esujzr4 · Pixabay (licencia de contenido de Pixabay)" },
  "swing": { fotos: ["swing/inicio.jpg", "swing/fin.jpg"], video: "swing/video.mp4", credito: "hsariman, tacofleur · Pixabay (licencia de contenido de Pixabay)" },
  "zancadas": { fotos: ["zancadas/foto.jpg"], credito: "happyveganfit · Pixabay (licencia de contenido de Pixabay)" },
  "salto-cajon": { fotos: ["salto-cajon/foto.jpg"], credito: "StockSnap · Pixabay (licencia de contenido de Pixabay)" },
  "remo": { fotos: ["remo/foto.jpg"], video: "remo/video.mp4", credito: "1114467, blackmarketmusic · Pixabay (licencia de contenido de Pixabay)" },
  "burpee": { fotos: ["burpee/foto.jpg"], video: "burpee/video.mp4", credito: "Keifit, tixonov_valentin · Pixabay (licencia de contenido de Pixabay)" },
  "carrera": { fotos: ["carrera/foto.jpg"], credito: "wal_172619_II · Pixabay (licencia de contenido de Pixabay)" },
  "sprint": { fotos: ["sprint/inicio.jpg", "sprint/fin.jpg"], credito: "Pexels, MahmurMarganti · Pixabay (licencia de contenido de Pixabay)" },
  "press-mancuernas": { fotos: ["press-mancuernas/foto.jpg"], credito: "3841851 · Pixabay (licencia de contenido de Pixabay)" },
  "peso-muerto-una-pierna": { fotos: ["peso-muerto-una-pierna/foto.jpg"], video: "peso-muerto-una-pierna/video.mp4", credito: "thenickmurphy · Pixabay (licencia de contenido de Pixabay)" },
  "peso-muerto-mancuernas": { fotos: ["peso-muerto-mancuernas/foto.jpg"], credito: "EnergieFitness · Pixabay (licencia de contenido de Pixabay)" },
  "movilidad": { fotos: ["movilidad/foto.jpg"], video: "movilidad/video.mp4", credito: "Endho, thenickmurphy · Pixabay (licencia de contenido de Pixabay)" },
  "sentadilla-bulgara": { fotos: ["sentadilla-bulgara/foto.jpg"], video: "sentadilla-bulgara/video.mp4", credito: "u_kxgnw6g0jw · Pixabay (licencia de contenido de Pixabay)" },
  "remo-invertido": { fotos: ["remo-invertido/foto.jpg"], video: "remo-invertido/video.mp4", credito: "Valsanfox, tixonov_valentin · Pixabay (licencia de contenido de Pixabay)" },
  "pliometria": { fotos: ["pliometria/foto.jpg"], credito: "Pexels · Pixabay (licencia de contenido de Pixabay)" },
};

/** Ruta pública de un archivo de medios, respetando la base de la app (GitHub Pages vive en /peak-training/). */
export function rutaMedio(archivo: string): string {
  return `${import.meta.env.BASE_URL}ejercicios/${archivo}`;
}
