import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

// Hidden until there are exhibitions to show. To bring the page back, set this to
// true and restore the "exhibitions" entry in menuItems in [locale]/layout.tsx.
const EXHIBITIONS_ENABLED = false;

export default async function ExhibicionesPage() {
  if (!EXHIBITIONS_ENABLED) {
    notFound();
  }
  const t = await getTranslations("ExhibicionesPage");

  return (
    <div>
      {t("heading")}
    </div>
  );
}
