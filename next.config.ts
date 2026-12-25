import type { NextConfig } from "next";

// Stop a production deploy that could only show errors, and say what is missing.
if (process.env.VERCEL_ENV === "production") {
  const missing = [
    !process.env.NEXT_PUBLIC_SUPABASE_URL && "NEXT_PUBLIC_SUPABASE_URL",
    !process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY && "SUPABASE_SECRET_KEY",
  ].filter(Boolean);
  if (missing.length) throw new Error(`Add ${missing.join(" and ")} in Vercel > Settings > Environment Variables, then redeploy.`);
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // This file is loaded by the bundler for Tailwind v4.
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Only our own pages may frame the site (the wizard preview needs it).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
