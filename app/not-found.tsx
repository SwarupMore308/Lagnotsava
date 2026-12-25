import { BRAND } from "@/lib/brand";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-blush p-6 text-center">
      <div>
        <h1 className="font-display text-4xl text-maroon">This page isn&apos;t here</h1>
        <p className="mx-auto mt-3 max-w-md">If you followed an invitation link, check that it was copied in full, or ask the couple to send it again.</p>
        <Link href="/" className="btn btn-main mt-6">Go to {BRAND.name}</Link>
      </div>
    </main>
  );
}
