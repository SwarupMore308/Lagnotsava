import { Manage } from "@/components/share/Manage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Download and share", robots: { index: false }, referrer: "no-referrer" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Manage id={(await params).id} />;
}
