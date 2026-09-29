import { getTranslations } from "next-intl/server";

export default async function RecursosPage() {
  const t = await getTranslations("RecursosPage");

  return (
    <div>
      {t("heading")}
    </div>
  );
}
