import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const base = process.env.VITE_BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@base-ui")) {
            return "base-ui";
          }
          if (id.includes("/packages/ui/src/icons/") || id.includes("/packages/ui/dist/icons")) {
            return "nibble-icons";
          }
          if (id.includes("/packages/ui/")) {
            return "nibble-ui";
          }
          return undefined;
        },
      },
    },
  },
});
