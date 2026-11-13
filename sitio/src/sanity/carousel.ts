import { urlFor } from "@/src/sanity/client";
import { localized } from "@/src/sanity/localized";

// Needs a { locale } param.
export const CAROUSEL_PROJECTION = `"carousel": carousel[]{ _key, "caption": ${localized("caption")}, images[]{ _key, asset, crop, hotspot, "lqip": asset->metadata.lqip } }`;

// Empty photos and slides are skipped: the Studio blocks publishing them, but older documents and drafts can
// still have them.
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
