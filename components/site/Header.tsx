"use client";

import { HomeLink } from "@/components/brand/Logo";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LINKS } from "./links";

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ivory text-maroon" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="wrap flex min-h-16 items-center justify-between gap-4 py-2 sm:min-h-18">
        <HomeLink />
        <nav className="hidden items-center gap-7 text-ink lg:flex" aria-label="Main">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="nav-link">{l.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/create" className="btn btn-main hidden sm:inline-flex">Create Your Invitation</Link>
          <button type="button" className="icon-btn lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <nav id="menu" hidden={!open} className="absolute inset-x-0 top-full border-b border-line bg-ivory pb-6 shadow-lg lg:hidden" aria-label="Menu">
        <ul className="wrap">
          {LINKS.map((l) => <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-13 items-center border-b border-line font-display text-xl">{l.label}</Link></li>)}
          <li><Link href="/create" className="btn btn-main mt-5 w-full">Create Your Invitation</Link></li>
        </ul>
      </nav>
    </header>
  );
}
