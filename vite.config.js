import { fileURLToPath, URL } from "node:url";

import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import { createCarouselAdmin } from "./server/carouselAdmin.js";

const carouselProxy = {
  '/carousel': {
    target: 'https://engugu-web.github.io',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/carousel/, '/orangeGlobalMedia-images'),
  },
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const admin = createCarouselAdmin({ env: { ...loadEnv(mode, process.cwd(), ''), ...process.env } });
  const installAdmin = (server) => {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?')[0] === '/api/carousel-admin') return admin(req, res);
      next();
    });
  };
  return {
    plugins: [vue(), { name: 'carousel-admin-api', configureServer: installAdmin, configurePreviewServer: installAdmin }],
    server: { proxy: carouselProxy },
    preview: { proxy: carouselProxy },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      outDir: "docs",
    },
  };
});
