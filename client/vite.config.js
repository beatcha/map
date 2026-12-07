import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Enable JSX transformation and prebundle the styling dependency used by MUI
  plugins: [react()],
  optimizeDeps: {
    include: ["@emotion/styled"],
  },
  // Forward API requests to the seperate Express server
  server: {
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
