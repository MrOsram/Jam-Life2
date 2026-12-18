/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep Next's tracing root on this app despite the separate repository-level lockfile.
  outputFileTracingRoot: process.cwd(),
  // Django's URLconf requires a trailing slash. Let rewrite destinations add
  // it instead of letting Next 308-redirect the browser before the proxy runs.
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [{ protocol: "http", hostname: "localhost" }, { protocol: "https", hostname: "localhost" }],
  },
  // Same-origin /api proxy to Django. Next rewrites stream the request body and
  // forward Authorization/cookies for every method, so no route handler is
  // needed. The destination appends Django's trailing slash, otherwise
  // APPEND_SLASH would answer a POST with a 301.
  async rewrites() {
    const internal = process.env.API_INTERNAL_URL;
    if (!internal) return [];
    const target = internal.replace(/\/$/, "");
    return [
      // Public media stays a same-origin concern; never expose S3/backend URLs.
      { source: "/api/media-proxy/:path*", destination: `${target}/media/:path*` },
      { source: "/api/:path*", destination: `${target}/api/:path*/` },
    ];
  },
};

export default nextConfig;
