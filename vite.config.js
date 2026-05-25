import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import envCompatible from "vite-plugin-env-compatible";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import commonjs from "vite-plugin-commonjs";
import { visualizer } from "rollup-plugin-visualizer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// Tạo __dirname trong ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findFile(searchPaths) {
  for (const p of searchPaths) {
    const fullPath = path.resolve(__dirname, p);
    if (fs.existsSync(fullPath)) return fullPath;
  }
  return null;
}

export default defineConfig(({ mode }) => {
  return {
    envPrefix: "REACT_APP_",
    define: {
      // Dòng này giúp code cũ (import.meta.env.XXX) đọc được giá trị từ file .env
      // "import.meta.env": env,
      global: "window",
    },
    // --- QUAN TRỌNG: Cấu hình cho phép file .js chứa JSX ---
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.[jt]sx?$/, // Chấp nhận js, jsx, ts, tsx
      exclude: [],
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          ".js": "jsx",
        },
      },
      include: [
        "react-redux",
        "exceljs",
        "react-dnd",
        "react-dnd-html5-backend",
        "react-big-scheduler",
        "redux",
        "moment",
      ],
    },
    // --------------------------------------------------------
    assetsInclude: ["**/*.xlsx"],
    plugins: [
      commonjs(),
      react({
        jsxRuntime: "automatic",
        babel: {
          parserOpts: {
            plugins: ["decorators-legacy"],
          },
        },
        include: /\.(js|jsx|ts|tsx)$/,
        exclude: [/\/pdf\//, /\.solid\.tsx$/, /\/node_modules\//],
      }),
      envCompatible(),
      nodePolyfills({
        globals: {
          Buffer: true,
          global: true,
          process: true,
        },
        protocolImports: true,
      }),
      mode === "analyze" && visualizer({ open: true, filename: "stats.html" }),
    ],

    resolve: {
      // Tự động tìm đuôi file nếu import thiếu
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".scss"],

      alias: {
        "@": path.resolve(__dirname, "./src"),
        // --- FIX LỖI 1: logoImage ---
        "file/logo-image": path.resolve(__dirname, "src/file/logo-image.js"),
        "Hook/useSearch": path.resolve(__dirname, "src/Hook/useSearch.js"),
        "Hook/CustomModal": path.resolve(__dirname, "src/Hook/CustomModal.js"),

        "react-dnd": path.resolve(__dirname, "node_modules/react-dnd"),
        "react-dnd-html5-backend": path.resolve(
          __dirname,
          "node_modules/react-dnd-html5-backend",
        ),

        // --- FIX LỖI 2: HttpClient ---
        "HttpClient/index":
          findFile(["src/HttpClient/index.js", "src/HttpClient.js"]) ||
          path.resolve(__dirname, "src/HttpClient/index.js"),
        HttpClient:
          findFile(["src/HttpClient/index.js", "src/HttpClient.js"]) ||
          path.resolve(__dirname, "src/HttpClient/index.js"),

        store:
          findFile(["src/store.js", "src/store/index.js"]) ||
          path.resolve(__dirname, "src/store.js"),

        "~": path.resolve(__dirname, "node_modules"),
        "~@coreui": path.resolve(__dirname, "node_modules/@coreui"),

        // Map Folder
        actions: path.resolve(__dirname, "src/actions"),
        assets: path.resolve(__dirname, "src/assets"),
        commons: path.resolve(__dirname, "src/commons"),
        components: path.resolve(__dirname, "src/components"),
        const: path.resolve(__dirname, "src/const"),
        containers: path.resolve(__dirname, "src/containers"),
        Pages: path.resolve(__dirname, "src/Pages"),
        reducers: path.resolve(__dirname, "src/reducers"),
        sagas: path.resolve(__dirname, "src/sagas"),
        services: path.resolve(__dirname, "src/services"),
        utils: path.resolve(__dirname, "src/utils"),
        views: path.resolve(__dirname, "src/views"),

        routes: path.resolve(__dirname, "src/routes.js"),
        mobileRoutes: findFile([
          "src/Pages/MobileWeb/index.jsx",
          "src/Pages/MobileWeb/index.js",
        ]),
        src: path.resolve(__dirname, "./src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react-dnd",
        "react-dnd-html5-backend",
        "react-big-scheduler",
      ],
    },

    css: {
      preprocessorOptions: {
        scss: {
          // Xử lý dấu ngã ~ trong import SCSS
          includePaths: ["node_modules", "src"],
          importer: [
            (url) => {
              if (url.startsWith("~")) {
                return {
                  file: path.resolve(
                    __dirname,
                    "node_modules",
                    url.substring(1),
                  ),
                };
              }
              return null;
            },
          ],
          api: "modern-compiler",
          silenceDeprecations: [
            "legacy-js-api",
            "import",
            "global-builtin",
            "color-functions",
            "slash-div",
            "if-function",
          ],
        },
      },
    },

    server: {
      port: 8025,
      open: true,
      proxy: {
        "/api": {
          target: "http://api.ezlog.vn:5051",
          changeOrigin: true,
          secure: false,
        },
        "/avatars": {
          target: "http://api.ezlog.vn:5051",
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/avatars/, ''),
        }
      },
    },

    build: {
      outDir: "build",
      commonjsOptions: {
        transformMixedEsModules: true,
        include: [/node_modules/, /src/],
      },
      rollupOptions: {
        output: {
          intro: "var global = window; var self = window;",
        },
      },
    },
  };
});
