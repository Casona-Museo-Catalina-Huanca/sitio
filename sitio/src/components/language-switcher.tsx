"use client";

import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";

// Temporarily hidden until the Wanka limay translations are done; /wl URLs still work.
const HIDDEN_LOCALES: string[] = ["wl"];
const pickerLocales = routing.locales.filter((locale) => !HIDDEN_LOCALES.includes(locale));

export default function LanguageSwitcher({ className = "", onSelect }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const activeLocale = useLocale();
  const t = useTranslations("LanguageSwitcher");

  return (
    <div className={`d-flex align-items-center ${className}`}>
      <i className="bi bi-translate me-2 text-light" aria-hidden="true" />
      {pickerLocales.map((locale, index) => (
        <Fragment key={locale}>
          {index > 0 && <span className="text-light" aria-hidden="true">|</span>}
          <Link
            href={pathname}
            locale={locale}
            onClick={onSelect}
            className={`text-decoration-none px-2 ${locale === activeLocale ? "text-dark bg-light" : "text-light"}`}
          >
            {t(locale)}
          </Link>
        </Fragment>
      ))}
    </div>
  );
}
