/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // pdf.js (Scanner d'offre, côté navigateur) référence le module natif « canvas » de Node : inutile ici.
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias || {}), canvas: false };
    return config;
  },
  // L'ancien « Hub » s'appelle désormais « Dashboard » : redirections permanentes des anciens liens.
  async redirects() {
    return [
      { source: "/hub", destination: "/dashboard", permanent: true },
      { source: "/hub/:path*", destination: "/dashboard/:path*", permanent: true },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer", "@prisma/client", "bcryptjs"],
    serverActions: { bodySizeLimit: "4mb" },
    // pdfkit charge ses polices standard dynamiquement : le traçage de Vercel ne les voit pas.
    outputFileTracingIncludes: {
      "/api/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
      "/api/cvs/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
      "/api/letters/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
      "/api/letters/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
      "/api/scores/[id]/pdf": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**", "./src/lib/pdf/fonts/**"],
    },
  },
};
export default nextConfig;
