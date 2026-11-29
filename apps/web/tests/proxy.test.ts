import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"

const { default: middleware } = await import("../middleware")

const run = (path: string, cookieName?: string) => {
  const headers: Record<string, string> = {}
  if (cookieName) headers.cookie = `${cookieName}=session-value`
  return middleware(new NextRequest(new Request(`https://app.test${path}`, { headers })))
}
const passes = (res: Response) => res.headers.get("x-middleware-next") === "1"

describe("proxy", () => {
  it.each(["/", "/sign-in", "/reset-password", "/privacy", "/terms", "/changelog", "/blog", "/help", "/contact", "/blog/any-new-slug", "/opengraph-image", "/blog/x/opengraph-image", "/api/anything", "/media/avatars/a.png", "/favicon.ico"])(
    "%s is public: no session required",
    (path) => {
      expect(passes(run(path))).toBe(true)
    },
  )

  it("a protected path redirects signed-out visitors to sign-in with the path and query as return path", () => {
    const res = run("/projects?tab=archived")
    expect(res.status).toBe(307)
    const location = new URL(res.headers.get("location")!)
    expect(location.pathname + location.search).toBe("/sign-in?next=%2Fprojects%3Ftab%3Darchived")
  })

  it("checks the configured cookie prefix — only __Host-acme.* grants access", () => {
    expect(passes(run("/dashboard", "__Host-acme.session"))).toBe(true)
    expect(run("/dashboard", "other-prefix.session").status).toBe(307)
  })

  it("an OG image under a protected route stays protected", () => {
    expect(run("/dashboard/opengraph-image").status).toBe(307)
  })

  it("/admin/* needs a session cookie; the API's requireAdmin decides the rest", () => {
    expect(run("/admin").status).toBe(307)
    expect(passes(run("/admin", "__Host-acme.session"))).toBe(true)
  })
})
