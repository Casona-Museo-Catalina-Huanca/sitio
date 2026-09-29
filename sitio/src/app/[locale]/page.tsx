import { getTranslations } from "next-intl/server";
import HomePageCarousel from "@/src/components/home-carousel";

export default async function Home() {
  const t = await getTranslations("HomePage");

  return (
    <div className="text-dark">

      <HomePageCarousel alt={t("imageAlt")} />
      <div className="d-flex flex-column gap-4 p-3">
        <div>
          <h5>{t("welcomeHeading")}</h5>
          <div>
            {t("welcomeBody")}
          </div>
        </div>
        <div>
          <h5>{t("zoraidaHeading")}</h5>
          <div>
            {t("zoraidaBody")}
          </div>
        </div>
      </div>
    </div>
  );
}
