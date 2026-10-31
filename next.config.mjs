/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // pdf.js (Scanner d'offre, côté navigateur) référence le module natif « canvas » de Node : inutile ici.
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias || {}), canvas: false, "@napi-rs/canvas": false };
    return config;
  },
  // L'ancien « Hub » s'appelle désormais « Dashboard » : redirections permanentes des anciens liens.
  // En-têtes de sécurité sur toutes les réponses.
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "manifest-src 'self'",
      // Next.js injecte des scripts inline ; tesseract (Scanner) charge son moteur WebAssembly depuis jsDelivr.
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net",
      "worker-src 'self' blob:",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "media-src 'self' blob:",
      "font-src 'self' data:",
      "connect-src 'self' blob: data: https://cdn.jsdelivr.net https://tessdata.projectnaptha.com",
      "upgrade-insecure-requests",
    ].join("; ");
    return [
      // Film démo landing : cache long, immutable (noms versionnés par contenu).
      { source: "/demo/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }, { key: "Accept-Ranges", value: "bytes" }] },
      // Service worker : jamais mis en cache par le navigateur (mises à jour immédiates).
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
      // (placé après la règle générale pour la remplacer) CV partagés : non indexés, sans référent (le jeton ne fuit pas vers d'autres sites), jamais en cache.
      { source: "/mot-de-passe/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/p/:token*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, { key: "Referrer-Policy", value: "no-referrer" }, { key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/hub", destination: "/dashboard", permanent: true },
      { source: "/hub/:path*", destination: "/dashboard/:path*", permanent: true },
    ];
  },
  serverExternalPackages: ["@react-pdf/renderer", "@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  // pdfkit charge ses polices standard dynamiquement : le traçage de Vercel ne les voit pas.
  outputFileTracingIncludes: {
    "/api/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
    "/api/cvs/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
    "/api/letters/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
    "/api/letters/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
    "/api/scores/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
  },
};
export default nextConfig;
