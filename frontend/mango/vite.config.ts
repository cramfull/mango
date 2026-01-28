import { type ConfigEnv, defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isDev = mode === "development";

  return {
    server: {
      proxy: isDev
        ? {
            "/api": {
              target: env.VITE_API_BASE_URL,
              changeOrigin: true,
              secure: false,
            },
          }
        : undefined,
      cors: true,
    },
    plugins: [react(), tailwindcss()],
    define: {
      global: "window",
    },
  };
});
