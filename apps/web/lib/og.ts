import { readFileSync } from "fs"
import { join } from "path"

import { renderOgImage, type OgImageInput } from "@workspace/seo/og"

import { site } from "@/config/site"

// Load font from the app's public directory. process.cwd() is apps/web in Next.js build/runtime
// and on Vercel. In tests (turbo from monorepo root), APP_ROOT overrides cwd so the path resolves.
function loadFont(): ArrayBuffer {
  const root = process.env.APP_ROOT ?? process.cwd()
  const buf = readFileSync(join(root, "public/fonts/SpaceGrotesk-Bold.ttf"))
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
}

// Shared by every public route's opengraph-image.tsx: the product name is always the tag.
export const ogImage = (input: Omit<OgImageInput, "tag" | "fontData">) =>
  renderOgImage({ ...input, tag: site.name, fontData: loadFont() })
