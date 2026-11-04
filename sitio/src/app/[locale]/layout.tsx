import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { defineQuery } from "next-sanity";
import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/src/app/globals.scss";
import DisableDraftMode from "@/src/components/disable-draft-mode";
import Footer from "@/src/components/footer";
import Header from "@/src/components/header";
import { routing } from "@/src/i18n/routing";
import { SanityLive, sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const SITE_SETTINGS_QUERY = defineQuery(
  `*[_id == "siteSettings"][0]{ "description": ${localized("description")} }`
);

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [t, { data: settings }] = await Promise.all([
    getTranslations("Metadata"),
    // stega off: invisible edit markers must never end up in <head>.
    sanityFetch({ query: SITE_SETTINGS_QUERY, params: { locale }, stega: false }) as Promise<{
      data: { description?: string } | null;
    }>,
  ]);
  return {
    ...(process.env.NEXT_PUBLIC_SITE_URL && { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }),
    title: t("title"),
    description: settings?.description,
    icons: {
      icon: "/images/logo-sin-texto.png",
      apple: "/images/logo-sin-texto.png",
    },
    openGraph: {
      title: t("title"),
      description: settings?.description,
      siteName: t("title"),
      locale,
      type: "website",
      images: [{ url: "/images/logo-sin-texto.png", width: 1735, height: 2209 }],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const t = await getTranslations("Nav");
  const { isEnabled: isDraftMode } = await draftMode();
  const menuItems = [
    { name: t("home"), href: "/" },
    // Hidden until there are exhibitions to show; restore along with EXHIBITIONS_ENABLED in exhibiciones/page.tsx.
    // { name: t("exhibitions"), href: "/exhibiciones" },
    { name: t("news"), href: "/noticias" },
    { name: t("resources"), href: "/recursos" },
    { name: t("visit"), href: "/visitar" },
  ];

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <Header menuItems={menuItems} />
          {/* Fills the rest of the screen so the light background shows even while the page is blank. */}
          <div className="bg-light text-dark flex-grow-1">
            {children}
          </div>
          <Footer />
          {isDraftMode && <DisableDraftMode />}
        </NextIntlClientProvider>
        {/* Keeps content up to date as it changes in Sanity (drafts too, in draft mode). */}
        <SanityLive />
        {/* Click-to-edit overlays for the Studio's Presentation tool. */}
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
