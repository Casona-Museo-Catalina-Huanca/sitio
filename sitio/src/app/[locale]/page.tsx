import { getTranslations } from "next-intl/server";
import Image from "next/image";

export default async function Home() {
  const t = await getTranslations("HomePage");

  return (
    <div className="text-dark">

      <Image
        src="/images/casona-tejido.jpg"
        alt={t("imageAlt")}
        width={800}
        height={600}
        className="w-full h-auto"
      />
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
