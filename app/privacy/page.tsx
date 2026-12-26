import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

const SECTIONS: [string, React.ReactNode][] = [
  ["What couples give us", "The names, messages, dates, addresses, phone number, photos and song you add to an invitation. Photos are resized in your browser first, which also removes any location stored inside them."],
  ["What guests give us", "The name, reply, number of guests, optional phone number and optional message in the RSVP form. Only the couple can see replies. A message appears on the invitation only if the couple chooses to show it."],
  ["Who can see an invitation", "Anyone who has its link. We ask search engines not to list invitations, but a link can be forwarded."],
  ["What we keep to prevent abuse", "A scrambled form of your internet address, used only to limit how many invitations or replies one connection can send. The address itself is not stored."],
  ["On your own device", "Your browser remembers your unfinished invitation and your private edit key, so you can come back to them. We set no advertising or tracking cookies."],
  ["Other services", <>Invitations and photos are stored with Supabase. Maps come from Google, and film songs play through YouTube, so those companies receive your internet address when a map or song loads. Song search uses YouTube API Services, under the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a> and the <a href="https://policies.google.com/privacy">Google Privacy Policy</a>.</>],
  ["Deleting your data", "Use Delete invitation on your private page. It removes the invitation, its photos and every reply. Guests who want a reply removed can ask the couple, or us."],
];

export default function Privacy() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <>
      <Header />
      <main className="wrap grid gap-x-16 pt-12 pb-24 sm:pt-16 lg:grid-cols-[1fr_2fr] [&_a]:text-maroon [&_a]:underline [&_a]:underline-offset-4">
        <div><h1 className="title">Privacy</h1><p className="lead mt-4">What we keep, who sees it, and how to remove it.</p></div>
        <div className="max-w-2xl">
          {SECTIONS.map(([title, body]) => (
            <section key={title} className="border-b border-line py-7 first:pt-10 lg:first:pt-2">
              <h2 className="font-display text-xl font-medium text-maroon">{title}</h2>
              <p className="mt-2">{body}</p>
            </section>
          ))}
          {email && <section className="py-7"><h2 className="font-display text-xl font-medium text-maroon">Contact</h2><p className="mt-2"><a href={`mailto:${email}`}>{email}</a></p></section>}
        </div>
      </main>
      <Footer />
    </>
  );
}
