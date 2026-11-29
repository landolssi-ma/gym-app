import { cloudflare } from "@cloudflare/vite-plugin"
import { fileURLToPath } from "node:url"
import vinext from "vinext"
import { defineConfig, loadEnv } from "vite"

// Vinext's page handler can intercept root-relative client module URLs. Route those
// existing source files through Vite's file handler before app routing runs.
const appSourceModules = {
  name: "app-source-modules",
  enforce: "pre" as const,
  configureServer(server: import("vite").ViteDevServer) {
    server.middlewares.use((req, _res, next) => {
      const pathname = new URL(req.url || "/", "http://localhost").pathname
      if (
        /^\/(?:app|components|config|content|features|lib)\/.*\.(?:tsx?|jsx?|json)$/.test(
          pathname
        )
      ) {
        req.url = `/@fs${process.cwd()}${req.url}`
      }
      next()
    })
  },
}

// Workspace packages export TypeScript source (./src/index.ts). Vite's fetchModule for the
// Cloudflare module runner always externalizes bare specifiers to file:// TypeScript paths;
// workerd then calls native import() on that path and fails with "No such module". This plugin
// re-fetches the externalized file:// URL so Vite's transform pipeline handles the TypeScript
// instead of letting workerd try to import it natively.
const inlineWorkspaceModules = {
  name: "inline-workspace-modules",
  enforce: "post" as const,
  configureServer(server: import("vite").ViteDevServer) {
    for (const env of Object.values(server.environments)) {
      if (env.name === "client" || typeof (env as any).fetchModule !== "function") continue
      const original = (env as any).fetchModule.bind(env)
      ;(env as any).fetchModule = async (id: string, importer?: string, opts?: object) => {
        const result = await original(id, importer, opts)
        if (
          result &&
          "externalize" in result &&
          typeof result.externalize === "string" &&
          result.externalize.startsWith("file://") &&
          /\.[cm]?tsx?$/.test(result.externalize) &&
          !fileURLToPath(result.externalize).includes("/node_modules/")
        ) {
          // Re-fetch as a file URL — this path in fetchModule triggers Vite's transform pipeline
          return original(result.externalize, importer, opts)
        }
        return result
      }
    }
  },
}

// vinext auto-registers @vitejs/plugin-rsc; adding rsc() here breaks the build.
export default defineConfig(({ mode }) => ({
  plugins: [
    appSourceModules,
    vinext(),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
    }),
    inlineWorkspaceModules,
  ],
  // The dev port follows APP_ORIGIN in .env; builds without a .env have no dev server.
  server: {
    port: Number(
      new URL(
        loadEnv(mode, process.cwd(), "").APP_ORIGIN || "http://localhost:5173"
      ).port
    ),
    strictPort: true,
  },
}))
