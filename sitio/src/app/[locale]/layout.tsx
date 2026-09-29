import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/src/app/globals.scss";
import Header from "@/src/components/header";
import { routing } from "@/src/i18n/routing";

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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: t("title"),
    description: t("description"),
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
  const menuItems = [
    { name: t("home"), href: "/" },
    { name: t("exhibitions"), href: "/exhibiciones" },
    { name: t("events"), href: "/eventos" },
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
          <div className="bg-light text-dark">
            {children}
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
