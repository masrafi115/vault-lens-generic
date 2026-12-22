import { copyFileSync, mkdirSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import webExtension, { readJsonFile } from "vite-plugin-web-extension";


const _dirname = typeof __dirname !== 'undefined'
    ? __dirname
    : dirname(fileURLToPath(import.meta.url));

function generateManifest() {
  const manifest = readJsonFile("src/manifest.json");
  const pkg = readJsonFile("package.json");
  return {
    name: pkg.name,
    description: pkg.description,
    version: pkg.version,
    ...manifest,
  };
}

const target = process.env.TARGET || "chrome";

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __BROWSER__: JSON.stringify(target),
  },
  resolve: {
    alias: {
      "@": resolve(_dirname, "src")
    }
  },
  build: {
    outDir: './dist/' + target,
    emptyOutDir: true,
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          whitespace: 'preserve'
        },
      },
    }),
    webExtension({
      browser: target,
      manifest: generateManifest,
      watchFilePaths: ["package.json", "manifest.json"],
    }),
    {
      name: "copy-jq-wasm",
      writeBundle(_outputOptions, bundle) {
        const wasmFile = resolve(_dirname, "node_modules/jq-web/jq.wasm");
        for (const output of Object.values(bundle)) {
          if (output.type !== "chunk" || !output.code.includes("jq.wasm")) continue;
          const extensionDirectory = resolve(_dirname, "dist", target);
          mkdirSync(extensionDirectory, { recursive: true });
          copyFileSync(wasmFile, resolve(extensionDirectory, "jq.wasm"));
        }
      },
    },
  ]
});