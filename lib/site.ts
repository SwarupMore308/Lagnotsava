/** Public address of the site, for absolute links in previews. */
export function siteUrl() {
  // Vercel supplies the production domain by itself, custom domains included.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
