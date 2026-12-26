import { TEMPLATE_LIST } from "@/lib/templates";
import { Brand } from "@/components/Brand";
import { Designs, Haveli, SamplePhone } from "@/components/landing/Windows";
import { BRAND } from "@/lib/brand";
import Link from "next/link";
import "./landing.css";

const STEPS = [
  ["Tell us about the wedding", "Names, families, events and venues, one short page at a time. Your progress saves as you type."],
  ["Add your photos", "Choose them straight from your phone. Crop each one to fit, and we resize them so the page opens quickly."],
  ["Pick a design", `See all ${TEMPLATE_LIST.length} with your own names on them. Then choose the music, the opening scene and what drifts through the air.`],
  ["Share one link", "Send it on WhatsApp, print the QR code, or post the card and video."],
];
const FEATURES = [
  ["Every event, clearly laid out", "Haldi to reception, in order, each with its own time, venue and directions."],
  ["Replies in one list", "Guests answer on the page. You see the head count and can download it for the caterer."],
  ["Cards in four sizes", "For stories, posts, big screens and print, drawn to match your website."],
  ["Music from any film industry", "Search Hindi, Marathi, Tamil, Punjabi and more, use one of seven original tunes, or upload your own."],
  ["An opening worth tapping", "Palace doors, a sealed envelope, velvet curtains, a royal scroll or a lamp that lights the page."],
  ["Every guest by name", "Send each family a link that greets them, then share their blessings on the page."],
  ["A video with music", "Your names, photos and events as a short vertical film."],
  ["It scrolls by itself", "The page glides from section to section after it opens, and stops the moment a guest touches it."],
  ["A live countdown", "It runs to the exact minute, wherever your guests are, then turns into a thank-you."],
  ["Change it any time", "Venue moved? Edit it, publish, and the link you already sent shows the new details."],
];
const FAQ = [
  ["What does Lagnotsava mean?", "Lagna is a wedding and utsava is a festival: Lagnotsava (लग्नोत्सव) is the festival of a wedding. Say it lug-NOHT-suv."],
  ["Do I need an account?", "No. When you generate an invitation you get a private edit link. Save it: it is the only way back in to make changes or read replies on another device."],
  ["Who can see my invitation?", "Anyone with the link. We ask search engines not to list invitations, but guests can forward the link, so share only details you are comfortable with."],
  ["Can I type names in Hindi or Marathi?", "Yes. Names, messages and venues can be in Devanagari, and headings can switch to either language."],
  ["What if I don't have photos yet?", "Every design looks complete without them. You can add photos later and publish again."],
  ["Can I use a film song?", "Yes. On your invitation it plays through YouTube, which has the licence, so guests see a small player. If you have the song as a file, and permission to use it, upload it and there is no player. Film songs can't be built into the downloaded video, but you can add one to it inside Instagram."],
  ["Will the video work on WhatsApp?", "Recent versions of Chrome, Edge and Safari can make the kind of MP4 that WhatsApp and Instagram accept. The page tells you if your browser can only make another format."],
  ["Can I delete everything afterwards?", "Yes. Deleting from your private page removes the invitation, the photos and all replies."],
];

export default function Home() {
  return (
    <>
      <header className="bg-blush">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Brand className="text-[1.35rem] text-maroon sm:text-[1.7rem]" />
          <nav className="flex items-center gap-6" aria-label="Main">
            <a href="#designs" className="hidden hover:underline sm:block">Designs</a>
            <a href="#samples" className="hidden hover:underline sm:block">Samples</a>
            <a href="#questions" className="hidden hover:underline sm:block">Questions</a>
            <Link href="/create" className="btn">Create</Link>
          </nav>
        </div>
      </header>
      <main>
        <section className="overflow-hidden bg-blush pt-6 sm:pt-8">
          <div className="mx-auto grid max-w-6xl items-end gap-6 px-5 lg:grid-cols-[2fr_1fr] lg:gap-14">
            <h1 className="font-display text-[clamp(2.7rem,5.6vw,4.3rem)] leading-[1.02] text-balance text-maroon">Your Love Story Deserves a Beautiful Invitation.</h1>
            <div className="lg:pb-3">
              <p className="max-w-md text-xl leading-relaxed">Fill in a few details and get a wedding website, a printable card, a video and a link to send everyone you love.</p>
              <Link href="/create" className="btn btn-main mt-6 min-h-13 px-7 text-lg">Create Your Wedding Invitation</Link>
            </div>
          </div>
          <Haveli />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24">
          <h2 className="font-display text-4xl text-maroon sm:text-5xl">How it works</h2>
          <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="border-t-2 border-maroon pt-4">
                <span className="font-display text-3xl text-gold-ink" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold">{t}</h3>
                <p className="mt-2">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="designs" className="mx-auto max-w-6xl px-5 pb-24">
          <h2 className="font-display text-4xl text-maroon sm:text-5xl">{TEMPLATE_LIST.length} designs, {TEMPLATE_LIST.length} different weddings</h2>
          <Designs />
        </section>

        <section id="samples" className="bg-blush py-24"><div className="mx-auto max-w-5xl px-5"><SamplePhone /></div></section>

        <section className="mx-auto max-w-6xl px-5 py-24">
          <h2 className="max-w-2xl font-display text-4xl text-maroon sm:text-5xl">What your guests and you get</h2>
          <dl className="mt-10 grid gap-x-14 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([t, d]) => <div key={t}><dt className="text-xl font-semibold">{t}</dt><dd className="mt-1.5">{d}</dd></div>)}
          </dl>
        </section>

        <section id="pricing" className="bg-maroon py-20 text-ivory">
          <div className="mx-auto grid max-w-5xl items-center gap-8 px-5 md:grid-cols-[auto_1fr] md:gap-16">
            <p className="font-display text-7xl text-[#ebc77e] sm:text-8xl">Free</p>
            <div>
              <h2 className="text-2xl font-semibold">Everything is included, for every wedding</h2>
              <p className="mt-2 max-w-xl text-lg">All {TEMPLATE_LIST.length} designs, 40 photos, unlimited replies, cards, video and QR code. No watermark and no card details.</p>
              <Link href="/create" className="btn mt-6 border-ivory bg-ivory text-maroon hover:bg-blush focus-visible:outline-ivory">Create your invitation</Link>
            </div>
          </div>
        </section>

        <section id="questions" className="mx-auto max-w-3xl px-5 py-24">
          <h2 className="font-display text-4xl text-maroon sm:text-5xl">Questions</h2>
          <div className="mt-8">
            {FAQ.map(([q, a]) => (
              <details key={q} className="faq border-b border-blush-deep">
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 text-xl font-semibold">{q}</summary>
                <p className="max-w-prose pb-5">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="bg-maroon-deep text-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10">
          <div>
            <Brand className="text-3xl" />
            <p className="mt-4 font-display text-2xl text-[#ebc77e]" lang="mr">{BRAND.devanagari}</p>
            <p className="mt-1 text-blush-deep">{BRAND.tagline}</p>
          </div>
          <nav className="flex flex-wrap gap-6" aria-label="Footer">
            <a href="#designs" className="hover:underline">Designs</a><a href="#samples" className="hover:underline">Samples</a><a href="#pricing" className="hover:underline">Pricing</a><a href="#questions" className="hover:underline">Questions</a><Link href="/create" className="hover:underline">Create</Link><Link href="/privacy" className="hover:underline">Privacy</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
