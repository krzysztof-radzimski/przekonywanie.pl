/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — produces ./out, deployed verbatim to Cloudflare Pages.
  // Dynamic data (YouTube InnerTube, WordPress) is served at runtime by the
  // Cloudflare Pages Functions in ./functions, so no Next.js server is needed.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
