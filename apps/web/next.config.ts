import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  // Workspace packages ship TypeScript source; Next.js needs to compile them.
  serverExternalPackages: [],
}

export default nextConfig
