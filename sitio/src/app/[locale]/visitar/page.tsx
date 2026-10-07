import { getLocale, getTranslations } from "next-intl/server";

// Embedded by coordinates rather than place name, since the Google listing is
// labeled "Restaurante Catalina Huanca".
const MAP_COORDINATES = "-12.0545416,-75.2402384";
const PHONE_NUMBER = "+51956639370";
const EMAIL = "casonamuseocatalinahuanca@gmail.com";
const FACEBOOK_URL = "https://www.facebook.com/CasonaMuseoCatalinaHuanca";
const RESTAURANT_FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61593266136022";
const AIRBNB_URL = "https://www.airbnb.com/rooms/853675480735384836?guests=1&adults=1&s=39"

export default async function VisitarPage() {
  const t = await getTranslations("VisitarPage");
  const locale = await getLocale();
  // Google Maps doesn't support wanka lima, so fall back to Spanish map labels.
  const mapLanguage = locale === "en" ? "en" : "es";
  const mapSrc = `https://maps.google.com/maps?q=${MAP_COORDINATES}&z=17&hl=${mapLanguage}&output=embed`;

  return (
    <div className="p-3 d-flex flex-column gap-4">
      <h5>{t("heading")}</h5>
      <div className="d-flex flex-column gap-2">
        <h5 className="mb-0">{t("contactHeading")}</h5>
        <div>
          <i className="bi bi-whatsapp me-2" aria-hidden="true" />
          <a href={`tel:${PHONE_NUMBER}`}>+51 956 639 370</a>
          <span> –– {t("phoneDescription")}</span>
        </div>
        <div>
          <i className="bi bi-envelope-fill me-2" aria-hidden="true" />
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div>
          <i className="bi bi-facebook me-2" aria-hidden="true" />
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
            facebook.com/CasonaMuseoCatalinaHuanca
          </a>
        </div>
        <div>
          <i className="bi bi-fork-knife me-2" aria-hidden="true" />
          <a href={RESTAURANT_FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
            {t("restaurantName")}
          </a>
          <span> –– {t("restaurantDescription")}</span>
        </div>
        <div>
          <i className="bi bi-house-door-fill me-2" aria-hidden="true" />
          <a href={AIRBNB_URL} target="_blank" rel="noopener noreferrer">
            {t("lodging")}
          </a>
        </div>
      </div>
      <div>
        <h5>{t("hoursHeading")}</h5>
        <div>
          <i className="bi bi-bank me-2" aria-hidden="true" />
          {t("hoursMuseum")}
        </div>
        <div>
          <i className="bi bi-fork-knife me-2" aria-hidden="true" />
          {t("hoursRestaurant")}
        </div>
      </div>
      <div>
        <h5>{t("locationHeading")}</h5>
        <div>{t("locationBody")}</div>
        <div className="ratio ratio-16x9 mt-3">
          <iframe
            src={mapSrc}
            title="Casona Museo Catalina Huanca"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
      <div>
        <h5>{t("directionsHeading")}</h5>
        <div>{t("directionsBody")}</div>
      </div>
    </div>
  );
}
