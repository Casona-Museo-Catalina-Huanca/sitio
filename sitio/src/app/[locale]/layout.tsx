import type { Metadata } from "next";
import Image from "next/image";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { defineQuery, stegaClean } from "next-sanity";
import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/src/app/globals.scss";
import DisableDraftMode from "@/src/components/disable-draft-mode";
import Header from "@/src/components/header";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { SanityLive, sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const SITE_SETTINGS_QUERY = defineQuery(
  `*[_id == "siteSettings"][0]{ "description": ${localized("description")} }`
);

const FOOTER_QUERY = defineQuery(`*[_id == "visitPage"][0]{ address, email }`);

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [t, { data: settings }] = await Promise.all([
    getTranslations("Metadata"),
    // stega off: edit markers must never end up in <head>.
    sanityFetch({ query: SITE_SETTINGS_QUERY, params: { locale }, stega: false }) as Promise<{
      data: SiteSettings | null;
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

  const [t, tFooter, { data: footer }, { isEnabled: isDraftMode }] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Footer"),
    sanityFetch({ query: FOOTER_QUERY }) as Promise<{ data: FooterContact | null }>,
    draftMode(),
  ]);
  const menuItems = [
    { name: t("home"), href: "/" },
    { name: t("exhibitions"), href: "/exhibiciones" },
    { name: t("resources"), href: "/recursos" },
    { name: t("news"), href: "/noticias" },
    { name: t("visit"), href: "/visitar" },
  ];

  return (
    <html lang={locale}>
      <body className="min-vh-100 d-flex flex-column">
        <NextIntlClientProvider>
          <Header menuItems={menuItems} />
          {/* Fills the rest of the screen so the light background shows even while the page is blank. */}
          <div className="bg-light text-dark flex-grow-1">
            {children}
          </div>
          <footer className="bg-dark text-light px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3 gap-md-4 justify-content-between">
            {/* flex-shrink-0 keeps the title on one line beside the contact info, so the address and email wrap first. */}
            <div className="d-flex align-items-center gap-2 text-start flex-shrink-0 mw-100">
              <Image src="/images/logo-sin-texto-small.png" alt="" width={60} height={60} unoptimized className="flex-shrink-0" />
              <h4 className="mb-0">{tFooter("name")}</h4>
            </div>
            <div className="d-flex flex-column gap-1 align-items-start align-items-md-end text-start text-md-end text-break" style={{ minWidth: 0 }}>
              <Link href="/visitar" className="text-light text-decoration-none">{t("visit")}</Link>
              {footer?.address && <div>{footer.address}</div>}
              {footer?.email && (
                <div>
                  <a href={`mailto:${stegaClean(footer.email)}`} className="text-light text-decoration-none">{footer.email}</a>
                </div>
              )}
            </div>
          </footer>
          {isDraftMode && <DisableDraftMode />}
        </NextIntlClientProvider>
        <SanityLive />
        {/* Click-to-edit overlays for the Studio's Presentation tool. */}
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
