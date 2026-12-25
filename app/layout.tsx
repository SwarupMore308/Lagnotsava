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
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { siteUrl } from "@/lib/site";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${BRAND.name}: digital wedding invitation maker`, template: `%s | ${BRAND.name}` },
  applicationName: BRAND.name,
  description: "Make a wedding invitation website, card and video in minutes. No design or coding needed.",
  openGraph: { type: "website", siteName: BRAND.name, images: ["/og-default.jpg"] },
};
export const viewport: Viewport = { themeColor: "#6b1230" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
