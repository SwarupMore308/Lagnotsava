import { BRAND } from "@/lib/brand";
import Link from "next/link";

/** Logo and name, linking home. It takes its text colour from whatever it sits on. */
export function Brand({ className = "text-xl" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 font-display leading-none focus-visible:outline-current ${className}`}>
      <svg viewBox="13 6 38 52" className="h-[1.35em] w-auto" aria-hidden="true">
        <path d="M14 58V30c0-6 4-7 5-10 1-3 5-4 8-5 3-1 4-4 5-8 1 4 2 7 5 8 3 1 7 2 8 5 1 3 5 4 5 10v28z" fill="#d9ae5f" />
        <path d="M32 47c-7-5-10-9-10-13 0-6 8-7 10-2 2-5 10-4 10 2 0 4-3 8-10 13z" fill="#6b1230" />
      </svg>
      {BRAND.name}
    </Link>
  );
}
