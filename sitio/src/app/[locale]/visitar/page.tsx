import { getTranslations } from "next-intl/server";

export default async function VisitarPage() {
  const t = await getTranslations("VisitarPage");

  return (
    <div className="p-3 d-flex flex-column gap-4">
      <h5>{t("heading")}</h5>
      <div>
        <h5>{t("hoursHeading")}</h5>
        <div>{t("hoursBody")}</div>
      </div>
      <div>
        <h5>{t("locationHeading")}</h5>
        <div>{t("locationBody")}</div>
      </div>
      <div>
        <h5>{t("contactHeading")}</h5>
        <div>{t("contactBody")}</div>
      </div>
    </div>
  );
}
