// The site itself: Playfair Display, Inter, Noto Serif Devanagari and Cormorant Garamond.
import "@fontsource-variable/inter/wght.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/noto-serif-devanagari/400.css";
import "@fontsource/noto-serif-devanagari/500.css";
// Invitations.
import "@fontsource/rozha-one/400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/yatra-one/400.css";
import "@fontsource/marcellus/400.css";
import "@fontsource/amiri/400.css";
import "@fontsource/arima/400.css";
import "@fontsource/galada/400.css";
import "@fontsource/italiana/400.css";
import "@fontsource/philosopher/400.css";
import "@fontsource/reem-kufi/400.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource/eb-garamond/500.css";
// One face per scene design. A browser only downloads the ones a page uses.
import "@fontsource/playfair-display/400.css";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/syne/400.css";
import "@fontsource/bricolage-grotesque/400.css";
import "@fontsource/unbounded/400.css";
import "@fontsource/monoton/400.css";
import "@fontsource/tilt-neon/400.css";
import "@fontsource/limelight/400.css";
import "@fontsource/poiret-one/400.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel-decorative/400.css";
import "@fontsource/parisienne/400.css";
import "@fontsource/sacramento/400.css";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/allura/400.css";
import "@fontsource/caveat/400.css";
import "@fontsource/press-start-2p/400.css";
import "@fontsource/bangers/400.css";
import "@fontsource/shrikhand/400.css";
import "@fontsource/special-elite/400.css";
import "@fontsource/anton/400.css";
import "@fontsource/gloock/400.css";
import "@fontsource/young-serif/400.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/righteous/400.css";
import "@fontsource/yeseva-one/400.css";
import "@fontsource/forum/400.css";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/chonburi/400.css";
import "@fontsource/rakkas/400.css";
import "@fontsource/pacifico/400.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/lobster-two/400.css";
import "@fontsource/tenor-sans/400.css";
import "@fontsource/fredoka/400.css";
import "@fontsource/unifrakturcook/700.css";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { siteUrl } from "@/lib/site";
import type { Metadata, Viewport } from "next";

const title = `${BRAND.name}: digital wedding invitations`;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: `%s | ${BRAND.name}` },
  applicationName: BRAND.name,
  description: BRAND.description,
  openGraph: { type: "website", siteName: BRAND.name, title, description: BRAND.description, images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: `${BRAND.name}. ${BRAND.tagline}` }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: BRAND.maroon };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
