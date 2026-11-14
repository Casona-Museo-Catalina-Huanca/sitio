import { getTranslations } from "next-intl/server";

// Pages render two of these. The sidebar one goes inside a position-relative area: its outer layer runs that area's
// full height, so the sticky box inside stays in view while scrolling. It shows from xl. Below xl the content column
// leaves no room beside it, so the inline one shows instead, in the column as a table of contents.
export default async function JumpLinks({ links, inline = false }: JumpLinksProps) {
  if (links.length === 0) {
    return null;
  }
  const t = await getTranslations("JumpLinks");

  const box = (
    <div
      className={`bg-white text-dark px-3 py-2 ${inline ? "" : "position-sticky"}`}
      style={inline ? undefined : { top: 16, width: 200 }}
    >
      <h5 className="text-uppercase mb-2">
        <i className="bi bi-arrow-down me-2" aria-hidden="true" />
        {t("heading")}
      </h5>
      <div className="d-flex flex-column gap-2">
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} className="jump-link link-dark text-decoration-none ps-2">
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );

  return inline ? (
    <nav className="d-xl-none" aria-label={t("heading")}>
      {box}
    </nav>
  ) : (
    <nav className="d-none d-xl-block position-absolute top-0 end-0 h-100 pt-3 pe-5" aria-label={t("heading")}>
      {box}
    </nav>
  );
}
