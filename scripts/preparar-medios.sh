#!/usr/bin/env bash
# Prepara fotos y videos de ejercicios para la app.
#
# Uso: npm run medios -- <id-del-ejercicio> <foto-inicio> <foto-fin> [video]
#   ej.: npm run medios -- sentadilla ~/Fotos/sentadilla-1.jpg ~/Fotos/sentadilla-2.jpg ~/Videos/sentadilla.mov
#
# Deja en public/ejercicios/<id>/:
#   inicio.jpg y fin.jpg: 800 px de lado mayor, calidad web (~60–120 KB)
#   video.mp4: hasta 8", sin audio, 720 px, H.264 con arranque rápido, para que se reproduzca en todos los teléfonos
# Después hay que añadir el ejercicio en src/ejercicios/medios.ts con su crédito.
set -euo pipefail

if [ $# -lt 3 ]; then
  echo "Uso: npm run medios -- <id> <foto-inicio> <foto-fin> [video]" >&2
  exit 1
fi
command -v ffmpeg >/dev/null || { echo "Falta ffmpeg: instálalo (https://ffmpeg.org) y vuelve a intentar." >&2; exit 1; }

id="$1"; inicio="$2"; fin="$3"; video="${4:-}"
destino="public/ejercicios/$id"
mkdir -p "$destino"

foto() {
  ffmpeg -loglevel error -y -i "$1" -vf "scale='if(gt(iw,ih),800,-2)':'if(gt(iw,ih),-2,800)'" -q:v 4 "$2"
}
foto "$inicio" "$destino/inicio.jpg"
foto "$fin" "$destino/fin.jpg"

if [ -n "$video" ]; then
  ffmpeg -loglevel error -y -i "$video" -t 8 -an \
    -vf "scale='if(gt(iw,ih),720,-2)':'if(gt(iw,ih),-2,720)',fps=30" \
    -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 27 -preset slow -movflags +faststart \
    "$destino/video.mp4"
fi

du -h "$destino"/*
echo "Listo. Añade \"$id\" en src/ejercicios/medios.ts con su crédito."
