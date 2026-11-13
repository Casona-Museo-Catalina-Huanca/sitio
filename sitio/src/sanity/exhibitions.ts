import { IMAGE_REQUEST_WIDTH, urlFor } from "@/src/sanity/client";

// Usage: `"image": image${BOX_IMAGE_PROJECTION}`.
export const BOX_IMAGE_PROJECTION = `{ asset, "dimensions": asset->metadata.dimensions, "lqip": asset->metadata.lqip }`;

// Keep in step with slugify in the Studio's presentation/resolve.ts.
// "Cerámica del Valle" → "ceramica-del-valle"
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);

// No crop or hotspot is applied, so the whole photo shows.
export function toBoxImage(image: SanityBoxImage | null | undefined): BoxImage | undefined {
  if (!image?.asset || !image.dimensions) return undefined;
  return {
    src: urlFor(image.asset).width(IMAGE_REQUEST_WIDTH).url(),
    width: image.dimensions.width,
    height: image.dimensions.height,
    blurDataURL: image.lqip,
  };
}
