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

const handle = async (req: Request): Promise<Response> => {
  try {
    const res = await createApiHandler(process.env, { waitUntil, site })(req)
    // Temporary debug: log any 5xx from auth endpoints to surface DB/Better Auth errors
    if (res.status >= 500 && new URL(req.url).pathname.startsWith("/api/auth/")) {
      res.clone().text().then((body) => {
        console.error(`[auth-debug] ${req.method} ${new URL(req.url).pathname} → ${res.status}: ${body || "(empty body)"}`)
      }).catch(() => {})
    }
    return res
  } catch (err) {
    console.error("[api-debug] unhandled top-level error:", err)
    return new Response(JSON.stringify({ error: "internal" }), { status: 500, headers: { "content-type": "application/json" } })
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
