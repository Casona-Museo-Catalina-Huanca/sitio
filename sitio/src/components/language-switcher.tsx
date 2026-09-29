"use client";
import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";

export default function LanguageSwitcher() {
    const pathname = usePathname();
    const activeLocale = useLocale();
    const t = useTranslations("LanguageSwitcher");

    return (
        <div className="px-3 py-2 d-flex gap-2 ms-auto align-items-center">
            <i className="bi bi-translate text-light" aria-hidden="true" />
            {routing.locales.map((locale, index) => (
                <Fragment key={locale}>
                    {index > 0 && <span className="text-light opacity-50" aria-hidden="true">|</span>}
                    <Link
                        href={pathname}
                        locale={locale}
                        className={`text-decoration-none ${locale === activeLocale ? "fw-bold text-light" : "text-light opacity-75"}`}
                    >
                        {t(locale)}
                    </Link>
                </Fragment>
            ))}
        </div>
    );
}
