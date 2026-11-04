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
        <footer className="bg-dark text-light px-3 py-3 d-flex align-items-center gap-4 justify-content-between">
            <div className="d-flex align-items-center gap-2 text-start">
                <Image src="/images/logo-sin-texto.png" alt="" width={60} height={60} />
                <div>
                    <h4 className="mb-0">{tFooter("nameLine1")}</h4>
                    <h4 className="mb-0">{tFooter("nameLine2")}</h4>
                </div>
            </div>
            <div className="d-flex flex-column gap-1 align-items-end text-center">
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
