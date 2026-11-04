import { urlFor } from "@/src/sanity/client";
import { localized } from "@/src/sanity/localized";
import type { SanityImageSource } from "@sanity/image-url";

// GROQ projection for a page's "carousel" field (see carousel.ts in the Studio), for use inside a page query:
// `*[_id == "homePage"][0]{ ${CAROUSEL_PROJECTION}, ... }`. Needs a { locale } param.
export const CAROUSEL_PROJECTION = `"carousel": carousel[]{ _key, "caption": ${localized("caption")}, images[]{ _key, asset, crop, hotspot, "lqip": asset->metadata.lqip } }`;

type SanityCarouselImage = SanityImageSource & {
  _key: string;
  asset?: unknown;
  hotspot?: { x: number; y: number };
  lqip?: string;
};

export type SanityCarousel = { _key: string; caption?: string; images?: SanityCarouselImage[] }[];

// The Studio hotspot marks the part of each photo that stays visible when it's cropped,
// so it maps straight onto CSS object-position.
// Photo items with nothing uploaded, and slides left with no photos, are skipped: the Studio blocks
// publishing them, but older documents (and drafts in preview) can still have them.
export function toCarouselSlides(carousel: SanityCarousel | undefined): CarouselSlide[] {
  return (carousel ?? [])
    .map((slide) => ({
      key: slide._key,
      caption: slide.caption,
      images: (slide.images ?? [])
        .filter((image) => image.asset)
        .map((image) => ({
          key: image._key,
          // The carousel's image loader adds the width for each screen size.
          src: urlFor(image).url(),
          position: image.hotspot ? `${image.hotspot.x * 100}% ${image.hotspot.y * 100}%` : "center",
          blurDataURL: image.lqip,
        })),
    }))
    .filter((slide) => slide.images.length > 0);
}
