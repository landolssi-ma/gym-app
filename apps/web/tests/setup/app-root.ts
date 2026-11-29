import { fileURLToPath } from "url"

// When turbo runs vitest from the monorepo root, process.cwd() != apps/web.
// APP_ROOT lets lib/og.ts find public/fonts/ using the correct absolute path.
process.env.APP_ROOT = fileURLToPath(new URL("../..", import.meta.url))
