import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

// Public avatars and logos, served by the API's /media route.
export const GET = (req: Request) => createApiHandler(process.env, { waitUntil, site })(req)
