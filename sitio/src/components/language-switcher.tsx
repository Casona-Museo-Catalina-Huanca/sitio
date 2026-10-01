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
        <div className="d-flex ms-auto align-items-center pt-3">
            <i className="bi bi-translate me-2 text-light" aria-hidden="true" />
            {routing.locales.map((locale, index) => (
                <Fragment key={locale}>
                    {index > 0 && <span className="text-light" aria-hidden="true">|</span>}
                    <Link
                        href={pathname}
                        locale={locale}
                        className={`text-decoration-none px-2 ${locale === activeLocale ? "text-dark bg-light" : "text-light"}`}
                    >
                        {t(locale)}
                    </Link>
                </Fragment>
            ))}
        </div>
    );
}
