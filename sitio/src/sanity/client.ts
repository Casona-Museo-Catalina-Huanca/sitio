import { createClient } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2025-09-02",
  useCdn: true,
  // Stega only encodes strings in draft mode (sanityFetch turns it on there), so the
  // Presentation tool's click-to-edit overlays know which Studio field to open.
  stega: {
    studioUrl: process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || "http://localhost:3333",
  },
});

const builder = createImageUrlBuilder(client);

// About twice the widest the content column gets, for sharp images on high-density screens.
export const IMAGE_REQUEST_WIDTH = 1600;

export const urlFor = (source: SanityImageSource) => builder.image(source);
