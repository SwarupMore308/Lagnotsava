import { Bell, Ornament } from "@/components/brand/Logo";
import { Mandap, MandapShape } from "@/components/brand/Mandap";
import { DesignPicture } from "@/components/landing/DesignCard";
import { Showcase } from "@/components/landing/Showcase";
import { Studio } from "@/components/landing/Studio";
import { Website } from "@/components/landing/Website";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { BRAND } from "@/lib/brand";
import { TAGS, TEMPLATE_LIST } from "@/lib/templates";
import Link from "next/link";
import "./landing.css";

const STEPS = [
  ["Tell us about the wedding", "Names, families, events and venues, one short page at a time. Your progress saves as you type."],
  ["Add your photos", "Choose them straight from your phone and crop each one to fit. You can also add them later."],
  ["Pick a design", "See every design with your own names on it. Then choose the music and the opening scene."],
  ["Share one link", "Send it on WhatsApp, print the QR code, or post the card and video."],
];
const FEATURES = [
  ["Cards in four sizes", "For stories, posts, big screens and print, drawn to match your website."],
  ["An opening worth tapping", "Palace doors, a sealed envelope, velvet curtains, a royal scroll or a lamp that lights the page."],
  ["Music from any film industry", "Search Hindi, Marathi, Tamil, Punjabi and more, use one of our original tunes, or upload your own."],
  ["Every guest by name", "Send each family a link that greets them, then share their blessings on the page."],
  ["English, Hindi or Marathi", "Headings, dates and buttons switch language. Names stay exactly as you type them."],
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

const faiths = TAGS.filter((t) => "faith" in t);

export default function Home() {
  return (
    <>
      <Header />
      <MandapShape />
      <main>
        <section className="motif relative overflow-hidden bg-maroon text-ivory [&_:focus-visible]:outline-ivory">
          <div className="wrap grid items-end gap-x-14 gap-y-10 pt-12 sm:pt-16 lg:grid-cols-[1fr_1.12fr] lg:pt-14">
            <div className="lg:self-center lg:py-14">
              <h1 className="font-display text-[clamp(2.55rem,5vw,4.1rem)] leading-[1.06] font-medium tracking-[-.015em] text-balance">{BRAND.tagline}</h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-blush">Design an Indian wedding invitation that feels like the two of you: a wedding website, matching cards and a video, sent to everyone with one link.</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/create" className="btn btn-light btn-big max-sm:w-full">Create Your Invitation</Link>
                <Link href="/designs" className="btn btn-ghost btn-big max-sm:w-full">Explore Designs</Link>
              </div>
              <p className="mt-6 text-blush-deep">Free, with no account and no watermark.</p>
            </div>
            <div className="relative mx-auto flex w-full max-w-xl flex-col justify-end self-stretch lg:max-w-none lg:pt-24">
              <span className="hero-bell left-[12%] max-lg:hidden [--drop:5.5rem]"><Bell className="w-full" /></span>
              <span className="hero-bell right-[12%] max-lg:hidden [--drop:5.5rem]"><Bell className="w-full" /></span>
              <div className="hero-windows -mb-14 lg:-mb-20">
                <Mandap><DesignPicture id="stupadawn" eager className="h-full w-full object-cover" /></Mandap>
                <Mandap><DesignPicture id="kalash" eager className="h-full w-full object-cover" /></Mandap>
                <Mandap><DesignPicture id="minaret" eager className="h-full w-full object-cover" /></Mandap>
              </div>
            </div>
          </div>
        </section>

        <section id="designs" className="wrap py-20 sm:py-28">
          <Ornament />
          <h2 className="title mt-5">{TEMPLATE_LIST.length} designs, each for a different kind of wedding</h2>
          <p className="lead mt-4">Temple bells and marigolds, quiet marble, neon and newsprint. Each has its own artwork, lettering, opening scene and music.</p>
          <Showcase />
          <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-line pt-8">
            <Link href="/designs" className="btn btn-main btn-big">See all {TEMPLATE_LIST.length} designs</Link>
            <p className="max-w-2xl flex-1 basis-80">Designs for {faiths.map((t, i) => <span key={t.id}>{i > 0 && (i === faiths.length - 1 ? " and " : ", ")}<Link className="text-link" href={`/designs?for=${t.id}`}>{t.label}</Link></span>)} weddings.</p>
          </div>
        </section>

        <section id="website" className="bg-blush py-20 sm:py-28"><div className="wrap"><Website /></div></section>

        <section id="video" className="motif bg-maroon-deep py-20 text-ivory sm:py-28 [&_:focus-visible]:outline-ivory">
          <div className="wrap grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
            <video className="mx-auto aspect-[9/16] w-64 rounded-xl border border-gold sm:w-72" controls playsInline preload="none" poster="/brand/film-poster.webp" src="/brand/film.mp4" aria-label="Sample invitation video for Rahul and Priya, 31 seconds, with music" />
            <div>
              <h2 className="title text-ivory!">An invitation video, made from the same details</h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-blush">Your names, photos, events and venue become a short vertical film with music, sized for WhatsApp and Instagram. It&apos;s made in your browser in about a minute, and it&apos;s yours to download.</p>
              <p className="mt-6 max-w-xl font-editorial text-2xl leading-snug text-gold-light italic">This one was made here, exactly as yours will be.</p>
            </div>
          </div>
        </section>

        <section id="customise" className="wrap py-20 sm:py-28"><Studio /></section>

        <section id="how" className="bg-sage-pale py-20 sm:py-28">
          <div className="wrap">
            <h2 className="title">How it works</h2>
            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([t, d], i) => (
                <li key={t}><span className="font-display text-5xl text-gold-ink" aria-hidden="true">{i + 1}</span><h3 className="mt-3 font-display text-xl font-medium text-maroon">{t}</h3><p className="mt-2">{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap py-20 sm:py-28">
          <Ornament />
          <h2 className="title mt-5 max-w-2xl">Everything the invitation has to do, done beautifully</h2>
          <dl className="mt-12 grid gap-x-14 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([t, d]) => <div key={t}><dt className="font-display text-xl font-medium text-maroon">{t}</dt><dd className="mt-2">{d}</dd></div>)}
          </dl>
        </section>

        <section id="questions" className="border-t border-line py-20 sm:py-28">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
            <h2 className="title">Questions</h2>
            <div>
              {FAQ.map(([q, a]) => (
                <details key={q} className="faq border-b border-line">
                  <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-4 font-display text-xl font-medium text-maroon">{q}</summary>
                  <p className="max-w-prose pb-6">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="bg-blush-deep py-20 sm:py-24">
          <div className="wrap grid items-center gap-8 md:grid-cols-[1fr_auto] md:gap-16">
            <div>
              <h2 className="title">Everything is included, and it&apos;s free</h2>
              <p className="mt-4 max-w-xl text-lg">All {TEMPLATE_LIST.length} designs, 40 photos, unlimited replies, cards, video and QR code. No watermark and no card details.</p>
            </div>
            <Link href="/create" className="btn btn-main btn-big justify-self-start">Create Your Invitation</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
