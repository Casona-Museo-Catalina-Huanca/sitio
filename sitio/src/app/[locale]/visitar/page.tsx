import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, stegaClean, type PortableTextBlock } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";

const VISIT_QUERY = defineQuery(
  `*[_id == "visitPage"][0]{
    phone,
    "phoneDescription": ${localized("phoneDescription")},
    email,
    facebookUrl,
    "restaurantName": ${localized("restaurantName")},
    "restaurantDescription": ${localized("restaurantDescription")},
    restaurantUrl,
    "lodgingLabel": ${localized("lodgingLabel")},
    lodgingUrl,
    "hours": hours[]{ _key, icon, "place": ${localized("place")}, "schedule": ${localized("schedule")} },
    address,
    mapLocation,
    "directions": ${localized("directions")}
  }`
);

type VisitPage = {
  phone?: string;
  phoneDescription?: string;
  email?: string;
  facebookUrl?: string;
  restaurantName?: string;
  restaurantDescription?: string;
  restaurantUrl?: string;
  lodgingLabel?: string;
  lodgingUrl?: string;
  hours?: { _key: string; icon?: string; place: string; schedule: string }[];
  address?: string;
  mapLocation?: { lat: number; lng: number };
  directions?: PortableTextBlock[];
};

// Bootstrap icon for each "icon" option in the visitPage hours schema.
const HOURS_ICONS: Record<string, string> = {
  museum: "bi-bank",
  restaurant: "bi-fork-knife",
  other: "bi-clock",
};

// Shows a URL without its protocol and "www.", e.g. facebook.com/CasonaMuseoCatalinaHuanca.
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

export default async function VisitarPage() {
  const locale = await getLocale();
  const [t, { data: page }] = await Promise.all([
    getTranslations("VisitarPage"),
    sanityFetch({ query: VISIT_QUERY, params: { locale } }) as Promise<{ data: VisitPage | null }>,
  ]);
  // Google Maps doesn't support wanka limay, so fall back to Spanish map labels.
  const mapLanguage = locale === "en" ? "en" : "es";
  // Embedded by coordinates rather than place name, since the Google listing is
  // labeled "Restaurante Catalina Huanca".
  const map = page?.mapLocation;
  const mapSrc = map && `https://maps.google.com/maps?q=${map.lat},${map.lng}&z=17&hl=${mapLanguage}&output=embed`;

  return (
    <div className="px-4 px-md-5 py-3 d-flex flex-column gap-4">
      <h5>{t("heading")}</h5>
      <div className="d-flex flex-column gap-2">
        <h5 className="mb-0">{t("contactHeading")}</h5>
        {page?.phone && (
          <div>
            <i className="bi bi-whatsapp me-2" aria-hidden="true" />
            {/* Links are built from cleaned values; stega's invisible edit markers (draft mode only) would break them. */}
            <a href={`tel:${stegaClean(page.phone).replace(/\s/g, "")}`}>{page.phone}</a>
            {page.phoneDescription && <span> –– {page.phoneDescription}</span>}
          </div>
        )}
        {page?.email && (
          <div>
            <i className="bi bi-envelope-fill me-2" aria-hidden="true" />
            <a href={`mailto:${stegaClean(page.email)}`}>{page.email}</a>
          </div>
        )}
        {page?.facebookUrl && (
          <div>
            <i className="bi bi-facebook me-2" aria-hidden="true" />
            <a href={page.facebookUrl} target="_blank" rel="noopener noreferrer">
              {displayUrl(page.facebookUrl)}
            </a>
          </div>
        )}
        {page?.restaurantName && page.restaurantUrl && (
          <div>
            <i className="bi bi-fork-knife me-2" aria-hidden="true" />
            <a href={page.restaurantUrl} target="_blank" rel="noopener noreferrer">
              {page.restaurantName}
            </a>
            {page.restaurantDescription && <span> –– {page.restaurantDescription}</span>}
          </div>
        )}
        {page?.lodgingLabel && page.lodgingUrl && (
          <div>
            <i className="bi bi-house-door-fill me-2" aria-hidden="true" />
            <a href={page.lodgingUrl} target="_blank" rel="noopener noreferrer">
              {page.lodgingLabel}
            </a>
          </div>
        )}
      </div>
      <div>
        <h5>{t("hoursHeading")}</h5>
        {page?.hours?.map((entry) => (
          <div key={entry._key}>
            <i className={`bi ${HOURS_ICONS[stegaClean(entry.icon) ?? "other"] ?? HOURS_ICONS.other} me-2`} aria-hidden="true" />
            {entry.place.toLocaleUpperCase()} –– {entry.schedule}
          </div>
        ))}
      </div>
      <div>
        <h5>{t("locationHeading")}</h5>
        {page?.address && <div>{page.address}</div>}
        {mapSrc && (
          <div className="col-12 col-md-8 col-lg-6 mt-3">
            <div className="ratio ratio-16x9">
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
        )}
      </div>
      {page?.directions && (
        <div>
          <h5>{t("directionsHeading")}</h5>
          <PortableText value={page.directions} />
        </div>
      )}
    </div>
  );
}
