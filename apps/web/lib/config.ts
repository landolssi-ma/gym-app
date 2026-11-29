import { parseApiEnv, type ApiEnv } from "@workspace/api/bootstrap"

export type Config = ApiEnv

// process.env is stable per process — parse once, cache forever.
let _config: Config | undefined

export function getConfig(): Config {
  return (_config ??= parseApiEnv(process.env))
}

// The only config values the browser may see. Everything else stays on the server; the
// client secrets check (tooling/scripts/check-client-secrets.ts) fails the build otherwise.
export type PublicConfig = { appOrigin: string; posthog: Config["posthog"]; googleEnabled: boolean; aiEnabled: boolean }

export function getPublicConfig(): PublicConfig {
  const c = getConfig()
  return { appOrigin: c.APP_ORIGIN, posthog: c.posthog, googleEnabled: !!c.google, aiEnabled: !!c.ai }
}
