// Fotos y videos reales de los ejercicios físicos. Los archivos van en public/ejercicios/<id>/:
//   inicio.jpg y fin.jpg (posición inicial y final, 800 px de lado mayor) y video.mp4 (5–8", sin audio, en bucle).
// `npm run medios` los prepara a partir de los originales. Si un ejercicio no tiene nada, se muestra la figura animada.
// Cada entrada lleva su crédito y licencia: solo se agrega material propio o con licencia que permita usarlo en la app.

export interface Medios {
  /** Posición inicial y final. */
  fotos?: [string, string] | [string];
  video?: string;
  /** Autor y licencia, visibles en la ficha. */
  credito: string;
}

export const MEDIOS: Record<string, Medios> = {};

/** Ruta pública de un archivo de medios, respetando la base de la app (GitHub Pages vive en /peak-training/). */
export function rutaMedio(archivo: string): string {
  return `${import.meta.env.BASE_URL}ejercicios/${archivo}`;
}
