import { stegaClean } from "next-sanity";

// Accepts youtube.com/watch?v=…, youtu.be/…, and youtube.com/shorts/…, /embed/… or /live/… links.
// undefined for a missing or unrecognized link. stegaClean: the link carries edit markers in draft mode.
export function youtubeVideoId(link: string | null | undefined): string | undefined {
  const cleaned = stegaClean(link);
  if (!cleaned) return undefined;
  try {
    const url = new URL(cleaned);
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    if (host === "youtu.be") return url.pathname.slice(1) || undefined;
    if (host === "youtube.com") {
      return url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    }
  } catch {
    // Not a valid URL.
  }
  return undefined;
}
