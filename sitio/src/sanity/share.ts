import type { Metadata } from "next";
import { defineQuery } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { urlFor } from "@/src/sanity/client";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";

// Keys of `shareImages` in the Studio's siteSettings.
type SharePage = "home" | "exhibitions" | "resources" | "news" | "visit";

const SITE_SETTINGS_QUERY = defineQuery(
  `*[_id == "siteSettings"][0]{ "description": ${localized("description")}, "shareImage": shareImages[$page] }`
);

// 1200×630 is the size WhatsApp, Facebook and iMessage show as a large preview.
const SHARE_WIDTH = 1200;
const SHARE_HEIGHT = 630;
const LOGO = { url: "/images/logo-sin-texto.png", width: 1735, height: 2209 };

// Next.js replaces a parent's openGraph instead of merging it, so every page gets the full set from here.
// `image` (e.g. an exhibition's photo) wins over the page's photo from siteSettings; the logo is the last fallback.
export async function shareMetadata({
  page,
  image,
  title,
}: {
  page?: SharePage;
  image?: ShareImage | null;
  title?: string;
}): Promise<Metadata> {
  const locale = await getLocale();
  const [t, { data: settings }] = await Promise.all([
    getTranslations("Metadata"),
    // stega off: edit markers must never end up in <head>.
    sanityFetch({ query: SITE_SETTINGS_QUERY, params: { locale, page: page ?? "" }, stega: false }) as Promise<{
      data: SiteSettings | null;
    }>,
  ]);
  const source = [image, settings?.shareImage].find((candidate) => candidate?.asset);
  const shareImage = source
    ? {
        url: urlFor(source).width(SHARE_WIDTH).height(SHARE_HEIGHT).fit("crop").format("jpg").url(),
        width: SHARE_WIDTH,
        height: SHARE_HEIGHT,
      }
    : LOGO;

  return {
    ...(process.env.NEXT_PUBLIC_SITE_URL && { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }),
    title: t("title"),
    description: settings?.description,
    icons: {
      icon: "/images/logo-sin-texto.png",
      apple: "/images/logo-sin-texto.png",
    },
    openGraph: {
      title: title ?? t("title"),
      description: settings?.description,
      siteName: t("title"),
      locale,
      type: "website",
      images: [shareImage],
    },
    twitter: { card: "summary_large_image" },
  };
}
