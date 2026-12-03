import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "public",
  publicDir: false,
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  plugins: [react()],
  optimizeDeps: {
    include: ["@emotion/styled"],
  },
  server: {
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
