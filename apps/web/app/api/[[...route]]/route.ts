import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is the stable production hostname
// (e.g. gym-app-tau-wine.vercel.app); VERCEL_URL is a unique per-deployment URL and differs.
// Override APP_ORIGIN before the first createApiHandler call so Better Auth's trustedOrigins
// and our exactOrigin() middleware both match what the browser sends as Origin.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
if (vercelHost) process.env.APP_ORIGIN = `https://${vercelHost}`
console.log("[route] APP_ORIGIN:", process.env.APP_ORIGIN, "VERCEL_HOST:", vercelHost)

const handle = (req: Request) => createApiHandler(process.env, { waitUntil, site })(req)

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
