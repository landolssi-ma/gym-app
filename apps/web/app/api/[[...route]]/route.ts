import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

// On Vercel, VERCEL_URL is the actual deployment hostname (e.g. gym-app-tau-wine.vercel.app).
// Always prefer it over whatever APP_ORIGIN is set to in env vars, so the exactOrigin() check
// matches what the browser sends. For a custom domain, set APP_ORIGIN to that domain and ensure
// VERCEL_URL is not set (or override this logic to use VERCEL_PROJECT_PRODUCTION_URL instead).
const env: NodeJS.ProcessEnv = process.env.VERCEL_URL
  ? ({ ...process.env, APP_ORIGIN: `https://${process.env.VERCEL_URL}` } as NodeJS.ProcessEnv)
  : process.env

const handle = (req: Request) => createApiHandler(env, { waitUntil, site })(req)

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
