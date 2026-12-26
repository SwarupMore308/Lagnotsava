import { Notice } from "@/components/site/Bar";
import { BRAND } from "@/lib/brand";
import Link from "next/link";

export default function NotFound() {
  return <Notice title="This page isn&apos;t here"><p className="mt-4">If you followed an invitation link, check that it was copied in full, or ask the couple to send it again.</p><Link href="/" className="btn btn-main mt-7">Go to {BRAND.name}</Link></Notice>;
}
