import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The preview page only. The library itself is not built by Vite.
export default defineConfig({
  root: "preview",
  plugins: [react(), tailwindcss()],
  server: { port: 5180, host: true },
});
