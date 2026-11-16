"use client";

import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";

// Hidden from visitors until the Wanka limay translations are done; shown in draft mode for the translator.
// /wl URLs still work.
const HIDDEN_LOCALES: string[] = ["wl"];

export default function LanguageSwitcher({ className = "", onSelect, showHiddenLocales }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const activeLocale = useLocale();
  const t = useTranslations("LanguageSwitcher");
  const pickerLocales = showHiddenLocales
    ? routing.locales
    : routing.locales.filter((locale) => !HIDDEN_LOCALES.includes(locale));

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
