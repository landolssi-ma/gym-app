import { createApiHandler } from "@workspace/api/bootstrap"

import { site } from "@/config/site"

const waitUntil = (p: Promise<unknown>): void => {
  p.catch((e) => console.error(e))
}

const handle = (req: Request) => createApiHandler(process.env, { waitUntil, site })(req)

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS }
