import { Brand } from "@/components/Brand";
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
    <main className="mx-auto max-w-2xl px-5 py-14 [&_a]:text-maroon [&_a]:underline [&_a]:underline-offset-4">
      <Brand className="text-2xl text-maroon no-underline!" />
      <h1 className="mt-6 font-display text-4xl text-maroon">Privacy</h1>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-1">{body}</p>
        </section>
      ))}
      {email && <section className="mt-8"><h2 className="text-xl font-semibold">Contact</h2><p className="mt-1"><a href={`mailto:${email}`}>{email}</a></p></section>}
    </main>
  );
}
