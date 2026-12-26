import { Logo } from "@/components/brand/Logo";
import { BRAND } from "@/lib/brand";
import Link from "next/link";
import { LINKS } from "./links";

export function Footer() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const group = (title: string, links: { href: string; label: string }[]) => (
    <nav aria-label={title}>
      <h2 className="font-display text-lg text-gold-light">{title}</h2>
      <ul className="mt-2">{links.map((l) => <li key={l.href}><Link href={l.href} className="inline-flex min-h-11 items-center hover:underline hover:underline-offset-4">{l.label}</Link></li>)}</ul>
    </nav>
  );
  return (
    <footer className="motif bg-maroon-deep text-ivory focus-within:[&_:focus-visible]:outline-ivory">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr] md:py-20">
        <div>
          <Logo form="stacked" className="h-44 w-auto" />
          <p className="mt-6 max-w-xs font-editorial text-2xl leading-snug italic">{BRAND.tagline}</p>
        </div>
        {group("Explore", LINKS)}
        {group("Your invitation", [{ href: "/create", label: "Create your invitation" }, { href: "/privacy", label: "Privacy" }, ...(email ? [{ href: `mailto:${email}`, label: "Contact us" }] : [])])}
      </div>
    </footer>
  );
}
