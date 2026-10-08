import { urlFor } from "@/src/sanity/client";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type PortableTextBlock } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import type { SanityImageSource } from "@sanity/image-url";
import HomePageCarousel from "@/src/components/home-carousel";

const HOME_QUERY = defineQuery(
  `*[_id == "homePage"][0]{
    "carousel": carousel[]{ _key, "caption": ${localized("caption")}, images[]{ _key, asset, crop, hotspot } },
    "sections": sections[]{ _key, "heading": ${localized("heading")}, "body": ${localized("body")} }
  }`
);

// Carousel photos are requested at this width (px); next/image resizes them further per screen.
const CAROUSEL_IMAGE_WIDTH = 1920;

type SanityCarouselImage = SanityImageSource & { _key: string; hotspot?: { x: number; y: number } };

type HomePage = {
  carousel?: { _key: string; caption?: string; images?: SanityCarouselImage[] }[];
  sections?: { _key: string; heading: string; body: PortableTextBlock[] }[];
};

export default async function Home() {
  const locale = await getLocale();
  const [t, { data: page }] = await Promise.all([
    getTranslations("HomePage"),
    sanityFetch({ query: HOME_QUERY, params: { locale } }) as Promise<{ data: HomePage | null }>,
  ]);

  // The Studio hotspot marks the part of each photo that stays visible when it's cropped,
  // so it maps straight onto CSS object-position.
  const slides: CarouselSlide[] = (page?.carousel ?? []).map((slide) => ({
    key: slide._key,
    caption: slide.caption,
    images: (slide.images ?? []).map((image) => ({
      key: image._key,
      src: urlFor(image).width(CAROUSEL_IMAGE_WIDTH).url(),
      position: image.hotspot ? `${image.hotspot.x * 100}% ${image.hotspot.y * 100}%` : "center",
    })),
  }));

  return (
    <div className="text-dark mt-2">
      {slides.length > 0 && <HomePageCarousel slides={slides} alt={t("imageAlt")} />}
      <div className="d-flex flex-column gap-4 px-4 px-md-5 py-3">
        {page?.sections?.map((section) => (
          <div key={section._key}>
            <h5>{section.heading.toLocaleUpperCase()}</h5>
            <PortableText value={section.body} />
          </div>
        ))}
      </div>
    </div>
  );
}
