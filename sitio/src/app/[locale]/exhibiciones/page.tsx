import { getTranslations } from "next-intl/server";

export default async function ExhibicionesPage() {
  const t = await getTranslations("ExhibicionesPage");

  return (
    <div>
      {t("heading")}
    </div>
  );
}
