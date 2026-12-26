# Lagnotsava

*Every Love Story Deserves a Beautiful Beginning.* The name, its Devanagari spelling and the tagline live in `lib/brand.ts`; the logo is `components/brand/Logo.tsx`.

A digital wedding invitation maker. A couple fills in an eight-step form and gets a wedding website, four card sizes, a video, a QR code, personal links for each guest and a list of replies.

Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Supabase (Postgres and Storage). One app, set up for Vercel. No Docker, queues or paid APIs.

## 1. Try it on your computer

You need Node.js 20.9 or newer.

    npm install
    npm run dev

Open http://localhost:3000. Without Supabase settings, everything is saved in a local `.data` folder, so the full app works straight away. This mode is for development only.

## 2. Connect Supabase

1. Create a project at supabase.com.
2. Open the SQL Editor. Run all of `supabase/migrations/0001_init.sql`, then all of `0002_music_and_blessings.sql`. Together they create both tables, their security rules, and the bucket for photos and songs. If you set up the first version earlier, run only `0002`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the secret key (`sb_secret_...`) from Settings > API Keys. The older `service_role` key also works as `SUPABASE_SERVICE_ROLE_KEY`, but Supabase is retiring it.
4. Restart `npm run dev`.

The secret key can read and write everything. Keep it on the server: never commit it, and never give its name a `NEXT_PUBLIC_` prefix.

## 3. Deploy on Vercel

1. Push this folder to a private GitHub repository.
2. In Vercel, import the repository. Leave the build settings as detected.
3. Before deploying, add `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `NEXT_PUBLIC_CONTACT_EMAIL`. A production build stops with a clear message if a Supabase value is missing.
4. Deploy, then share only the production domain. Preview addresses ask visitors to log in to Vercel.

`vercel.json` runs the server code in Mumbai (`bom1`). Create the Supabase project in Mumbai too, or change the region here to match. The free Hobby plan allows one region.

`NEXT_PUBLIC_` variables are fixed at build time: redeploy after changing one.

Vercel's free Hobby plan is for personal, non-commercial use; anything earning money needs Pro. Supabase pauses free projects after a week without activity.

## 4. Song search (optional)

Create an API key for "YouTube Data API v3" in Google Cloud Console and set it as `YOUTUBE_API_KEY`. The free allowance is 100 searches a day. Without a key, or once the day's searches run out, the app sends couples to YouTube to copy a link instead.

## Before you release

`npm run check` runs the linter, the type checker and a production build. Set `NEXT_PUBLIC_CONTACT_EMAIL` and read through `app/privacy/page.tsx`: it describes what this code does today, so keep it true if you add analytics or other services.

## How it works

| Part | Where |
| --- | --- |
| Data shape and validation | `lib/schema.ts` |
| Templates: colours, fonts, text | `lib/templates.ts` |
| Template layouts | `components/invitation/`, `app/invitation.css` |
| Ornaments, drawn in code | `lib/art/shapes.ts` |
| Cards and video | `lib/render/` |
| Opening scenes and drifting effects | `components/invitation/Opening.tsx`, `lib/effects.ts` |
| Original tunes | `lib/music.ts` |
| Song suggestions, including Reels hits | `lib/songs.ts` |
| Hindi and Marathi wording | `lib/i18n.ts` |
| Form | `components/wizard/` |
| Sharing page and replies | `components/share/Manage.tsx` |
| Database access | `lib/store/` |
| API | `app/api/` |

**No accounts.** Each invitation has a secret edit key. Only its hash is stored, so a lost key cannot be recovered. The key sits after the `#` in the private link, which browsers do not send to servers.

**Drafts and published copies are separate.** Edits save automatically but guests see them only after "Publish changes". The public address never changes.

**Photos** are shrunk in the browser to 1600 px JPEGs with a 640 px copy for galleries, which also removes location data. They go straight to Supabase Storage through one-time URLs.

**Video** is recorded in the visitor's browser from a canvas, so there is no rendering bill. It takes as long to make as it lasts. Browsers that can encode H.264 with AAC make an MP4 that WhatsApp and Instagram accept; the page warns when a browser cannot. If you later need identical videos from every device, render on a server with FFmpeg or Remotion instead.

**Music** comes in three kinds. The seven original tunes are synthesised in `lib/music.ts`, so there is no recording to license. Film songs play only through YouTube's visible player, which holds the licence; do not hide the player or extract its audio, because both break YouTube's terms. Couples can also upload a recording they have the right to use.

**Reels hits** are a hand-kept list in `lib/songs.ts`. Update the songs and the `UPDATED` date every month or two.

**Guest messages** stay private until the couple ticks them on the sharing page.

**Privacy.** Invitation pages ask search engines not to index them, because they carry addresses and phone numbers. To change that, edit `robots` in `app/invite/[slug]/page.tsx`.

**Limits** (per connection, per hour): 20 new invitations, 40 replies per invitation. Change them in the matching files in `app/api/`.

## Remove old drafts

Run this in the Supabase SQL Editor now and then:

    delete from public.invitations where published is null and updated_at < now() - interval '60 days';

Photos from those drafts stay in the bucket, in folders named after the invitation id, until you delete them there.

## Brand

- `app/globals.css` holds the colours, type and shared pieces (`.btn`, `.chip`, `.panel`, `.field`, `.title`). Change a token there and every page follows. Invitations keep their own colours, from `lib/designs.ts`.
- `components/brand/` has the logo, bell, flourish and arch. `components/site/` has the header, footer and slim bar.
- `public/brand/logo.svg` is a vector tracing of the brand kit's master logo in the kit's maroon and gold. Its lettering takes the text colour around it. If a designer supplies a new vector, keep the same symbol names: `emblem`, `horizontal`, `stacked`, `ornament`, `bell`.
- `public/designs/<id>.webp` are pictures of each design for the public pages. If you change a design, delete its picture and the page draws the card live until you add a new one.
- `public/brand/film.mp4` is a sample made with the site's own video maker.

## Designs

There are 80. The 70 scene designs come from these files:

- `lib/art/scenes.ts` draws each full picture. The same code paints the page, the cards and the video, and fits any screen shape.
- `lib/art/faith.ts` holds the sixteen inspired by religious traditions. A faith's own symbol is drawn through `symbol()`, so couples can leave it out.
- `lib/designs.ts` holds each design's colours, lettering, photo frame, event layout and section style.
- `lib/art/emblems.ts` has the small drawing repeated over headings.

To add one, give it the same id in all three, plus a sample couple in `lib/sample.ts`. The original ten are in `lib/templates.ts`.

Couples can adjust parts of a design (colours, lettering, photo frame, event layout and a few switches). Their choices are saved in `custom`, and `designOf` in `lib/templates.ts` applies them for the page, cards and video.
