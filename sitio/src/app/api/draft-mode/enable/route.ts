import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/src/sanity/client";
import { token } from "@/src/sanity/token";

// Called by the Studio's Presentation tool to turn on draft mode for the preview.
export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token }),
});
