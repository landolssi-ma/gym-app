import { ImageResponse } from "next/og"

// Satori can't read CSS variables: these mirror packages/ui globals.css tokens
// (--background, --foreground, --muted-foreground, --brand). Keep them in sync.
const TOKENS = { background: "#faf8f4", foreground: "#111714", muted: "#4a544f", brand: "#d4541a" }

export const OG_SIZE = { width: 1200, height: 630 }

export type OgImageInput = { eyebrow?: string; title: string; tag?: string; fontData?: ArrayBuffer }

// Fallback for dev / test environments (Node.js, real import.meta.url).
// In production Next.js builds, the caller (apps/web/lib/og.ts) always passes fontData loaded
// from public/fonts/ — this avoids fetch() on a webpack-produced relative URL that Node.js
// can't resolve during static prerendering.
function loadFont(): ArrayBuffer {
  // Not `new URL('./...', import.meta.url)`: that pattern is transformed by webpack to a relative
  // asset path string, breaking fetch() in Node.js (no server base URL to resolve against).
  const { readFileSync } = require("fs") as typeof import("fs")
  const { dirname, join } = require("path") as typeof import("path")
  const { fileURLToPath } = require("url") as typeof import("url")
  const buf = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "assets/SpaceGrotesk-Bold.ttf"))
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
}

export async function renderOgImage({ eyebrow, title, tag, fontData }: OgImageInput) {
  const heading = fontData ?? loadFont()
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: TOKENS.background,
          color: TOKENS.foreground,
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: TOKENS.brand, textTransform: "uppercase", letterSpacing: 2 }}>{eyebrow ?? ""}</div>
        <div style={{ display: "flex", fontSize: 72, lineHeight: 1.1, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 28, color: TOKENS.muted }}>{tag ?? ""}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Space Grotesk", data: heading, weight: 700, style: "normal" }] },
  )
}
