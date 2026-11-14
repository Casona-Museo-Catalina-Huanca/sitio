import { getTranslations } from "next-intl/server";
import { SectionHeading } from "@/src/components/headings";

// Place inside a position-relative area: the outer layer runs that area's full height, so the sticky box inside
// stays in view while scrolling. Hidden below xl, where the content column leaves no room beside it.
export default async function JumpLinks({ links }: JumpLinksProps) {
  if (links.length === 0) {
    return null;
  }
  const t = await getTranslations("JumpLinks");

  return (
    <nav className="d-none d-xl-block position-absolute top-0 end-0 h-100 pt-3 pe-5" aria-label={t("heading")}>
      <div className="position-sticky bg-white text-dark px-3 py-2" style={{ top: 16, width: 200 }}>
        <SectionHeading>{t("heading")}</SectionHeading>
        <div className="d-flex flex-column gap-1">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="link-dark text-decoration-none">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
