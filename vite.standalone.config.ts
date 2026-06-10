import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// One-off config for building the self-contained jasper.html game file.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist-jasper",
    rollupOptions: {
      input: path.resolve(__dirname, "jasper.html"),
    },
  },
});
