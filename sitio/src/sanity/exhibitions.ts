import { urlFor } from "@/src/sanity/client";

// GROQ projection for an image shown in an ImageTextBox: `"image": image${BOX_IMAGE_PROJECTION}`.
// Dimensions are fetched so the photo renders whole, at its original proportions.
export const BOX_IMAGE_PROJECTION = `{ asset, "dimensions": asset->metadata.dimensions, "lqip": asset->metadata.lqip }`;

// Exhibitions have no slug field: their URL is the Spanish title, slugified, so renaming
// an exhibition changes its URL. Keep in step with slugify in the Studio's presentation/resolve.ts.
// "Cerámica del Valle" → "ceramica-del-valle"
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);

// Width requested from Sanity: about twice the widest the content column gets, for sharp images on high-density screens.
const IMAGE_REQUEST_WIDTH = 1600;

// Images with nothing uploaded are skipped. No crop or hotspot is applied, so the whole photo shows.
export function toBoxImage(image: SanityBoxImage | null | undefined): BoxImage | undefined {
  if (!image?.asset || !image.dimensions) return undefined;
  return {
    src: urlFor(image.asset).width(IMAGE_REQUEST_WIDTH).url(),
    width: image.dimensions.width,
    height: image.dimensions.height,
    blurDataURL: image.lqip,
  };
}
