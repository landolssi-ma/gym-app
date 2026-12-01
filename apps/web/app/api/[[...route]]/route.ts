import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

// Vercel sets VERCEL_URL to the deployment hostname (e.g. gym-app-tau-wine.vercel.app) but not
// APP_ORIGIN. Derive it here once at module load so the WeakMap in createApiHandler stays stable.
const env: NodeJS.ProcessEnv =
  process.env.APP_ORIGIN || !process.env.VERCEL_URL
    ? process.env
    : ({ ...process.env, APP_ORIGIN: `https://${process.env.VERCEL_URL}` } as NodeJS.ProcessEnv)

const handle = (req: Request) => createApiHandler(env, { waitUntil, site })(req)

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
