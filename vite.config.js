import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "include-license",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "LICENSE",
          source: readFileSync(new URL("./LICENSE", import.meta.url)),
        });
      },
    },
  ],
});
