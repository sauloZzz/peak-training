import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// `npm run build:vista` genera una vista previa autocontenida (rutas relativas, sin service worker)
// para publicarla como artifact y verla dentro de Claude.
export default defineConfig(({ mode }) => ({
  // En GitHub Pages la app vive en /<repositorio>/: el despliegue pasa esa ruta en BASE_PATH.
  base: mode === "vista" ? "./" : (process.env.BASE_PATH ?? "/"),
  build: mode === "vista" ? { outDir: "dist-vista" } : undefined,
  plugins: [
    react(),
    VitePWA({
      disable: mode === "vista",
      registerType: "autoUpdate",
      includeAssets: ["icono.svg", "apple-touch-icon.png"],
      // Fuentes e íconos también quedan guardados para usar la app sin conexión.
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Las fotos de los ejercicios se guardan al verlas por primera vez (no se descargan todas al instalar).
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes("/ejercicios/") && url.pathname.endsWith(".jpg"),
          handler: "CacheFirst",
          options: { cacheName: "ejercicios-fotos", expiration: { maxEntries: 80 } },
        }],
      },
      manifest: {
        name: "Peak Training",
        short_name: "Peak Training",
        description: "Planes de entrenamiento periodizados para deportes de combate: sube, descarga y llega a la cima el día de la competencia.",
        lang: "es",
        theme_color: "#0F1B2D",
        background_color: "#0F1B2D",
        display: "standalone",
        orientation: "portrait",
        icons: [
          { src: "icono-192.png", sizes: "192x192", type: "image/png" },
          { src: "icono-512.png", sizes: "512x512", type: "image/png" },
          { src: "icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          { src: "icono.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
    }),
  ],
}));
