import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { defineQuery, stegaClean } from "next-sanity";
import { Link } from "@/src/i18n/navigation";
import { sanityFetch } from "@/src/sanity/live";

const FOOTER_QUERY = defineQuery(`*[_id == "visitPage"][0]{ address, email }`);

export default async function Footer() {
  const [t, tFooter, { data: footer }] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Footer"),
    sanityFetch({ query: FOOTER_QUERY }) as Promise<{ data: FooterContact | null }>,
  ]);

  return (
    <footer className="bg-dark text-light px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3 gap-md-4 justify-content-between">
      {/* flex-shrink-0 keeps the title on one line beside the contact info, so the address and email wrap first. */}
      <div className="d-flex align-items-center gap-2 text-start flex-shrink-0 mw-100">
        <Image src="/images/logo-sin-texto-small.png" alt="" width={80} height={80} unoptimized className="flex-shrink-0" />
        <h3 className="mb-0">{tFooter("name")}</h3>
      </div>
      <div className="d-flex flex-column gap-1 align-items-start align-items-md-end text-start text-md-end text-break" style={{ minWidth: 0 }}>
        <Link href="/visitar" className="text-light text-decoration-none">{t("visit")}</Link>
        {footer?.address && <div>{footer.address}</div>}
        {footer?.email && (
          <div>
            <a href={`mailto:${stegaClean(footer.email)}`} className="text-light text-decoration-none">{footer.email}</a>
          </div>
        )}
        <div>
          {tFooter("siteCredit")}
        </div>
      </div>
    </footer>
  );
}
