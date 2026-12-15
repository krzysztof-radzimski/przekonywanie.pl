/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js generuje witrynę i blog w katalogu ./out dla Cloudflare Pages.
  // Dane z YouTube dostarczają funkcje z katalogu ./functions.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
