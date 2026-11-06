import Image from "next/image";
import { defineQuery, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/src/i18n/navigation";
import { sanityFetch } from "@/src/sanity/live";

const FOOTER_QUERY = defineQuery(`*[_id == "visitPage"][0]{ address, email }`);

export default async function Footer() {
    const locale = await getLocale();
    const [t, tFooter, { data: visit }] = await Promise.all([
        getTranslations("Nav"),
        getTranslations("Footer"),
        sanityFetch({ query: FOOTER_QUERY, params: { locale } }) as Promise<{
            data: { address?: string; email?: string } | null;
        }>,
    ]);
    return (
        // Logo and contact info side by side from md up; on narrow screens the info stacks below the logo, left-aligned.
        <footer className="bg-dark text-light px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3 gap-md-4 justify-content-between">
            {/* flex-shrink-0 keeps the title at its full one-line width when side by side, so the address and email
                wrap first. On narrow screens the blocks are stacked, so the title can still wrap rather than overflow. */}
            <div className="d-flex align-items-center gap-2 text-start flex-shrink-0 mw-100">
                <Image src="/images/logo-sin-texto.png" alt="" width={60} height={60} className="flex-shrink-0" />
                <h4 className="mb-0">{tFooter("name")}</h4>
            </div>
            {/* text-break lets a long address or email wrap instead of overflowing. */}
            <div className="d-flex flex-column gap-1 align-items-start align-items-md-end text-start text-md-end text-break" style={{ minWidth: 0 }}>
                <Link href="/visitar" className="text-light text-decoration-none">{t("visit")}</Link>
                {visit?.address && <div>{visit.address}</div>}
                {visit?.email && (
                    <div>
                        <a href={`mailto:${stegaClean(visit.email)}`} className="text-light text-decoration-none">{visit.email}</a>
                    </div>
                )}
            </div>
        </footer>
    );
}
