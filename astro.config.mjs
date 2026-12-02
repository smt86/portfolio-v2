import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import tailwind from "@astrojs/tailwind";

// Serves api/spotify.js under `astro dev`
const devApi = {
  name: "dev-api",
  configureServer(server) {
    Object.assign(process.env, loadEnv("development", process.cwd(), "SPOTIFY_"));
    server.middlewares.use("/api/spotify", async (req, res) => {
      const { default: handler } = await server.ssrLoadModule("/api/spotify.js");
      await handler(req, res);
    });
  },
};

// https://astro.build/config
export default defineConfig({
  site: "https://www.smthant.com",
  integrations: [tailwind()],
  vite: { plugins: [devApi] },
});
