import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

// On Vercel, VERCEL_URL is the actual deployment hostname. Override APP_ORIGIN so the origin
// check and Better Auth's trustedOrigins both match what the browser sends. For a custom domain,
// set APP_ORIGIN to that domain and unset VERCEL_URL (or rely on APP_ORIGIN alone).
if (process.env.VERCEL_URL) process.env.APP_ORIGIN = `https://${process.env.VERCEL_URL}`

const handle = (req: Request) => createApiHandler(process.env, { waitUntil, site })(req)

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
