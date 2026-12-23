import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cp } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pages = ["index", "works", "about", "contact", "journal", "article", "project"];
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "copy-site-assets",
      apply: "build",
      async closeBundle() {
        await cp(resolve(root, "assets"), resolve(root, "dist/assets"), { recursive: true });
      }
    }
  ],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((page) => [page, resolve(root, `${page}.html`)]))
    }
  }
});
