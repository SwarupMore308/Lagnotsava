import { BRAND } from "@/lib/brand";
import Link from "next/link";

// Sizes only: each symbol in the sprite carries its own origin.
const BOX = { horizontal: "0 0 1364 330", stacked: "0 0 1120 974", emblem: "0 0 904 660" } as const;

/** The logo, from the vector sprite. Lettering takes the text colour it sits in, so it works on ivory and on maroon. */
export function Logo({ form = "horizontal", className = "", label = BRAND.name }: { form?: keyof typeof BOX; className?: string; label?: string }) {
  return <svg viewBox={BOX[form]} className={className} role="img" aria-label={label}><use href={`/brand/logo.svg#${form}`} /></svg>;
}

export function HomeLink({ className = "h-12 sm:h-14" }: { className?: string }) {
  return <Link href="/" className="inline-block shrink-0 focus-visible:outline-current"><Logo className={`w-auto ${className}`} label={`${BRAND.name} home`} /></Link>;
}

/** The flourish from under the logo, used to open the main sections. */
export function Ornament({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 600 95" className={`h-6 w-auto ${className}`} aria-hidden="true"><use href="/brand/logo.svg#ornament" /></svg>;
}

export function Bell({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 60 68" className={className} aria-hidden="true"><use href="/brand/logo.svg#bell" /></svg>;
}
