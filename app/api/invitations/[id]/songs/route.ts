import { authorize, denied, fail, handler, json } from "@/lib/server";
import { youtubeId } from "@/lib/songs";

export type Song = { videoId: string; title: string; channel: string };

/**
 * Song lookup through YouTube's own services.
 *   ?q=words  search. Needs YOUTUBE_API_KEY. Google's free allowance is 100
 *             searches a day, so results are cached for a day.
 *   ?v=link   checks one pasted link. Needs no key.
 */
export const GET = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  // Only someone making an invitation may search, which protects the allowance.
  if (!(await authorize(req, (await params).id))) return denied();
  const url = new URL(req.url);

  const link = url.searchParams.get("v");
  if (link) {
    const videoId = youtubeId(link);
    if (!videoId) return fail("That doesn't look like a YouTube link.", 400);
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`, { next: { revalidate: 86400 } }).catch(() => null);
    if (res && [400, 401, 403, 404].includes(res.status)) return fail("YouTube won't let this video play on other sites. Try another upload of the song.", 404);
    const info = res?.ok ? ((await res.json()) as { title?: string; author_name?: string }) : {};
    return json({ songs: [{ videoId, title: info.title ?? "YouTube song", channel: info.author_name ?? "" }] satisfies Song[] });
  }

  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 100);
  if (!q) return fail("Type a song, film or singer.", 400);
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return json({ songs: [], searchOff: true });
  const query = new URLSearchParams({ part: "snippet", type: "video", videoEmbeddable: "true", videoSyndicated: "true", videoCategoryId: "10", regionCode: "IN", safeSearch: "strict", maxResults: "10", q });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${query}`, { headers: { "x-goog-api-key": key }, next: { revalidate: 86400 } });
  if (res.status === 403 || res.status === 429) return json({ songs: [], searchOff: true });
  if (!res.ok) {
    console.error("YouTube search failed", res.status);
    return fail("Song search isn't working right now. You can paste a YouTube link instead.", 502);
  }
  const data = (await res.json()) as { items?: { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }[] };
  // YouTube sends titles with HTML entities in them.
  const plain = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const songs: Song[] = (data.items ?? []).flatMap((i) => (i.id?.videoId ? [{ videoId: i.id.videoId, title: plain(i.snippet?.title), channel: plain(i.snippet?.channelTitle) }] : []));
  return json({ songs });
});
