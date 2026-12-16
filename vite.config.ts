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
      manifest: {
        name: "Plan de Combate",
        short_name: "Combate",
        description: "Planes de entrenamiento periodizados para deportes de combate",
        lang: "es",
        theme_color: "#b91c1c",
        background_color: "#111111",
        display: "standalone",
        icons: [{ src: "icono.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
      },
    }),
  ],
}));
