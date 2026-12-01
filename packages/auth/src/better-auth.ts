import { betterAuth } from "better-auth/minimal"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin } from "better-auth/plugins/admin"
import { emailOTP } from "better-auth/plugins/email-otp"

import { account, and, eq, isNull, user, type Db } from "@workspace/db"
import * as schema from "@workspace/db"

import { hashPassword, verifyPassword } from "./password"

export const SIGN_IN_CODE_MINUTES = 10
export const INVITATION_HOURS = 48
export const PASSWORD_RESET_MINUTES = 60

export type AuthConfig = {
  db: Db
  secret: string
  appOrigin: string
  cookiePrefix: string
  waitUntil: (p: Promise<unknown>) => void
  // Absent when Google sign-in is not configured.
  google?: { clientId: string; clientSecret: string }
  // Additional origins to trust, e.g. the Vercel deployment URL when it differs from appOrigin.
  extraTrustedOrigins?: string[]
  sendSignInCode: (data: { email: string; code: string; minutes: number }) => Promise<void>
  sendVerificationEmail: (data: { email: string; url: string }) => Promise<void>
  sendPasswordReset: (data: { email: string; url: string }) => Promise<void>
  // Called once per user, the first time their email is verified by any method.
  onUserVerified: (data: { id: string; email: string; name: string }) => Promise<void>
}

// Removes a password nobody has proven they own: a password set by someone else during an
// unverified sign-up must never sign in to the real owner's account. Better Auth already does this
// for an email-code sign-in (revokeUnprovenAccountAccess); this covers Google linking.
async function dropUnprovenPassword(db: Db, userId: string): Promise<void> {
  await db.delete(account).where(and(eq(account.userId, userId), eq(account.providerId, "credential")))
}

// Claims user.verified_at; true only for the one call that set it.
async function claimFirstVerification(db: Db, userId: string): Promise<boolean> {
  const rows = await db
    .update(user)
    .set({ verifiedAt: new Date() })
    .where(and(eq(user.id, userId), eq(user.emailVerified, true), isNull(user.verifiedAt)))
    .returning({ id: user.id })
  return rows.length > 0
}

// Per request: db holds a request-scoped pg pool. Internal only -- never import this outside
// packages/auth. The facade in index.ts is the only thing other packages may call.
export function createBetterAuth(c: AuthConfig) {
  async function announceIfFirstVerification(u: { id: string; email: string; name: string; emailVerified?: boolean | null }) {
    if (!u.emailVerified || !(await claimFirstVerification(c.db, u.id))) return
    await c.onUserVerified({ id: u.id, email: u.email, name: u.name })
  }

  return betterAuth({
    baseURL: c.appOrigin,
    secret: c.secret,
    trustedOrigins: [c.appOrigin, ...(c.extraTrustedOrigins ?? [])],
    database: drizzleAdapter(c.db, { provider: "pg", schema }),
    user: {
      additionalFields: {
        // input:false: Better Auth never accepts a client-supplied value, so only a direct DB write
        // can make someone a platform admin. requireAdmin still re-reads the column on every request.
        role: { type: "string", input: false, defaultValue: "user" },
      },
      // A verified user's new address takes effect only once a link sent to it is opened.
      changeEmail: { enabled: true },
    },
    socialProviders: c.google ? { google: c.google } : {},
    account: {
      // Google may link to an existing unverified account: the account.create hook below drops the
      // unproven password at that moment, so the link cannot hand the account to whoever set it.
      accountLinking: { requireLocalEmailVerified: false },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      // shortcut: email verification disabled until Resend is configured, upgrade when email is live
      requireEmailVerification: false,
      autoSignIn: true,
      password: { hash: hashPassword, verify: verifyPassword },
      resetPasswordTokenExpiresIn: PASSWORD_RESET_MINUTES * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, url }) => c.sendPasswordReset({ email: user.email, url }),
    },
    emailVerification: {
      sendOnSignUp: false,
      sendOnSignIn: false,
      autoSignInAfterVerification: true,
      sendVerificationEmail: ({ user, url }) => c.sendVerificationEmail({ email: user.email, url }),
    },
    plugins: [
      emailOTP({
        otpLength: 8,
        expiresIn: SIGN_IN_CODE_MINUTES * 60,
        allowedAttempts: 5,
        sendVerificationOTP: async ({ email, otp, type }) => {
          if (type === "sign-in") await c.sendSignInCode({ email, code: otp, minutes: SIGN_IN_CODE_MINUTES })
        },
      }),
      // shortcut: haveIBeenPwned removed until Resend is configured; its network call fails silently and blocks signup
      // Impersonation lasts at most 1 hour; impersonating another platform admin is refused.
      admin({ defaultRole: "user", adminRoles: ["admin"], impersonationSessionDuration: 60 * 60 }),
    ],
    // Memory storage avoids a dependency on the rate_limit table when it may not exist in the DB.
    // shortcut: memory rate limits are per-process and do not persist across restarts, upgrade to
    // "database" once migrations are confirmed applied on the target database.
    rateLimit: {
      enabled: true,
      storage: "memory",
      customRules: {
        "/get-session": false,
        "/sign-in/*": { window: 60, max: 10 },
        "/sign-up/*": { window: 60, max: 5 },
        "/email-otp/*": { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 3 },
        "/request-password-reset": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 10 },
        "/change-password": { window: 60, max: 10 },
      },
    },
    // No cookie cache: every session read hits the database, so a revoked session or a ban takes
    // effect on the very next request.
    session: { cookieCache: { enabled: false }, additionalFields: { country: { type: "string", required: false, input: false } } },
    databaseHooks: {
      user: {
        create: { after: (u) => announceIfFirstVerification(u) },
        update: { after: (u) => announceIfFirstVerification(u) },
      },
      account: {
        create: {
          async after(created) {
            if (created.providerId === "credential") return
            const [owner] = await c.db.select({ emailVerified: user.emailVerified }).from(user).where(eq(user.id, created.userId))
            if (owner && !owner.emailVerified) await dropUnprovenPassword(c.db, created.userId)
          },
        },
      },
      session: {
        create: {
          async before(session, ctx) {
            return { data: { ...session, country: ctx?.headers?.get("cf-ipcountry") ?? null } }
          },
        },
      },
    },
    advanced: {
      // true would yield "__Secure-__Host-…"; secure comes from defaultCookieAttributes instead.
      useSecureCookies: false,
      cookiePrefix: c.cookiePrefix,
      defaultCookieAttributes: { secure: true, httpOnly: true, sameSite: "lax" },
      // cf-connecting-ip on Cloudflare Workers, x-forwarded-for on Vercel (last hop only).
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
      // Rate-limit cleanup and similar work runs via waitUntil, off the request path.
      backgroundTasks: { handler: c.waitUntil },
      // One joined session+user query instead of two.
      database: { joins: true },
    },
  })
}

export type BetterAuthInstance = ReturnType<typeof createBetterAuth>
