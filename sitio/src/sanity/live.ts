import { defineLive } from "next-sanity/live";
import { client } from "@/src/sanity/client";
import { token } from "@/src/sanity/token";

// sanityFetch serves published content normally, and drafts (with stega) in draft mode.
// <SanityLive /> in the layout keeps pages updated as content changes, so no revalidate timer is needed.
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: token ?? false,
  browserToken: token ?? false,
});
