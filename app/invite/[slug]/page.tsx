import { Invitation } from "@/components/invitation/Invitation";
import { brideShort, formatDate, groomShort, fileUrl } from "@/lib/format";
import { WORDS } from "@/lib/i18n";
import { upgrade } from "@/lib/schema";
import { store } from "@/lib/store";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

export const dynamic = "force-dynamic"; // an edit shows up on the next visit

const load = cache(async (slug: string) => {
  const row = /^[a-z0-9-]{1,120}$/.test(slug) ? await store().getPublished(slug) : null;
  return row?.published ? { ...row, published: upgrade(row.published) } : null;
});
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const row = await load((await params).slug);
  if (!row) return { title: "Invitation not found" };
  const d = row.published;
  const L = WORDS[d.language];
  const title = `${groomShort(d)} ${L.weds} ${brideShort(d)}`;
  const description = `${L.invited}. ${formatDate(d.details.date, d.language)}, ${d.details.venue}, ${d.details.city}.`;
  const image = row.og_image ? fileUrl({ path: row.og_image }) : "/og-default.jpg";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/invite/${row.slug}` },
    // Invitations carry home addresses and phone numbers, so they stay out of
    // search engines. Link previews in WhatsApp are not affected by this.
    robots: { index: false, follow: false },
    openGraph: { type: "website", title, description, url: `/invite/${row.slug}`, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const row = await load((await params).slug);
  if (!row?.slug) notFound();
  // Personal links look like /invite/rahul-weds-priya?to=Kale%20family
  const to = (await searchParams).to;
  const guest = typeof to === "string" ? to.trim().slice(0, 60) : "";
  // A missing blessings list must never take the invitation down with it.
  const wishes = await store().listWishes(row.id).catch((e) => { console.error(e); return []; });
  return <Invitation data={row.published} slug={row.slug} guest={guest} wishes={wishes} />;
}
