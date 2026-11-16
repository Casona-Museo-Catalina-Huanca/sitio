import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/src/app/globals.scss";
import DisableDraftMode from "@/src/components/disable-draft-mode";
import Footer from "@/src/components/footer";
import Header from "@/src/components/header";
import { routing } from "@/src/i18n/routing";
import { SanityLive } from "@/src/sanity/live";
import { shareMetadata } from "@/src/sanity/share";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Pages without their own generateMetadata (e.g. 404s) show the logo.
export function generateMetadata() {
  return shareMetadata({});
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

  const [t, { isEnabled: isDraftMode }] = await Promise.all([
    getTranslations("Nav"),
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
          <Header menuItems={menuItems} showHiddenLocales={isDraftMode} />
          {/* Fills the rest of the screen so the light background shows even while the page is blank. */}
          <div className="bg-light text-dark flex-grow-1">
            {children}
          </div>
          <Footer />
          {isDraftMode && <DisableDraftMode />}
        </NextIntlClientProvider>
        <SanityLive />
        {/* Click-to-edit overlays for the Studio's Presentation tool. */}
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
