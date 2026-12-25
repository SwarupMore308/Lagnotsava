import type { MetadataRoute } from "next";

// Invitations ask not to be indexed in their own page headers instead. Blocking
// them here would also stop WhatsApp from fetching the link preview.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/api/", "/create", "/manage/", "/preview"] } };
}
