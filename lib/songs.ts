/**
 * Song ideas shown in the music step. These are titles only: picking one runs
 * a YouTube search, so no recordings are stored or copied.
 *
 * Instagram has no public feed of trending songs that a website can play, so
 * the "Reels hits" group is kept by hand. Update it every month or two and
 * change UPDATED. Source for the current list: IANS year-ender, 25 Dec 2026.
 */
export const UPDATED = "December 2026";

export const SONG_GROUPS: { id: string; label: string; songs: [title: string, from: string][] }[] = [
  { id: "reels", label: "Instagram Reels hits", songs: [
    ["Shararat", "Dhurandhar"], ["Jaiye Sajana", "Dhurandhar: The Revenge"], ["Aari Aari", "Dhurandhar: The Revenge"], ["Gehra Hua", "Dhurandhar"], ["Lutt Le Gaya", "Dhurandhar"],
    ["Bairan", "Banjaare"], ["Sheesha", "Mitta Ror"], ["Arz Kiya Hai", "Anuv Jain"], ["Dooron Dooron", "Paresh Pahuja"], ["Khat", "Navjot Ahuja"]] },
  { id: "hindi", label: "Hindi", songs: [
    ["Kesariya", "Brahmastra"], ["Raataan Lambiyan", "Shershaah"], ["Din Shagna Da", "Phillauri"], ["Kudmayi", "Rocky Aur Rani Kii Prem Kahaani"], ["Tere Vaaste", "Zara Hatke Zara Bachke"],
    ["Tum Kya Mile", "Rocky Aur Rani Kii Prem Kahaani"], ["Sajni", "Laapataa Ladies"], ["Kabira Encore", "Yeh Jawaani Hai Deewani"], ["Saajan Ji Ghar Aaye", "Kuch Kuch Hota Hai"]] },
  { id: "marathi", label: "Marathi", songs: [["Sairat Zaala Ji", "Sairat"], ["Zingaat", "Sairat"], ["Tola Tola", "Tu Hi Re"], ["Oli Halad", "Sonali Sonawane"], ["Navrai Majhi", "English Vinglish"]] },
  { id: "punjabi", label: "Punjabi", songs: [["Heeriye", "Jasleen Royal, Arijit Singh"], ["Lover", "Diljit Dosanjh"], ["Laung Laachi", "Mannat Noor"], ["Nai Jaana", "Neha Bhasin"], ["Kala Sha Kala", "folk"]] },
  { id: "tamil", label: "Tamil", songs: [["Thalapathy Kacheri", "Jana Nayagan"], ["Kalyana Maalai", "Pudhu Pudhu Arthangal"], ["Munbe Vaa", "Sillunu Oru Kaadhal"], ["Kannalane", "Bombay"]] },
  { id: "telugu", label: "Telugu", songs: [["Chikiri Chikiri", "Peddi"], ["Chuttamalle", "Devara"], ["Alanati Ramachandrudu", "Murari"], ["Samajavaragamana", "Ala Vaikunthapurramuloo"], ["Kalyanam", "Pushpaka Vimanam"]] },
  { id: "malayalam", label: "Malayalam", songs: [["Malare", "Premam"], ["Jimikki Kammal", "Velipadinte Pusthakam"]] },
  { id: "kannada", label: "Kannada", songs: [["Singara Siriye", "Kantara"], ["Belageddu", "Kirik Party"]] },
  { id: "gujarati", label: "Gujarati", songs: [["Chogada", "Loveyatri"], ["Vhalam Aavo Ne", "Love Ni Bhavai"]] },
  { id: "bengali", label: "Bengali", songs: [["Tumi Jake Bhalobasho", "Praktan"], ["Bojhena Shey Bojhena", "Bojhena Shey Bojhena"]] },
  { id: "rajasthani", label: "Rajasthani", songs: [["Kesariya Balam", "folk"], ["Banna Re", "wedding folk"]] },
];

/** Accepts every common YouTube link shape. Returns the 11-character id. */
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  let u: URL;
  try { u = new URL(/^https?:/.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  const id = host === "youtu.be" ? u.pathname.slice(1).split("/")[0]
    : host === "youtube.com" || host === "youtube-nocookie.com" ? u.searchParams.get("v") ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[1] ?? "" : "";
  return /^[\w-]{11}$/.test(id) ? id : null;
}
