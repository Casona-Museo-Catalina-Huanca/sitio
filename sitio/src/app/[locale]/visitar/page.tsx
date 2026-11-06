import { urlFor } from "@/src/sanity/client";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import type { SanityImageSource } from "@sanity/image-url";
import { defineQuery, PortableText, stegaClean, type PortableTextBlock } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Col, Row } from "react-bootstrap";

// Image dimensions are fetched so the drawn map renders at its original proportions.
const VISIT_QUERY = defineQuery(
  `*[_id == "visitPage"][0]{
    email,
    educationEmail,
    phone,
    facebookUrl,
    "restaurantName": ${localized("restaurantName")},
    "restaurantDescription": ${localized("restaurantDescription")},
    restaurantUrl,
    restaurantPhone,
    "shopName": ${localized("shopName")},
    shopPhone,
    "lodgingLabel": ${localized("lodgingLabel")},
    lodgingUrl,
    "hours": hours[]{ _key, icon, "place": ${localized("place")}, "schedule": ${localized("schedule")} },
    "admissionPrices": admissionPrices[]{ _key, "category": ${localized("category")}, price },
    "groupVisits": ${localized("groupVisits")},
    "freeEntry": ${localized("freeEntry")},
    "team": team[]{ _key, "role": ${localized("role")}, name },
    address,
    mapLocation,
    "directions": ${localized("directions")},
    directionsMap,
    "directionsMapDimensions": directionsMap.asset->metadata.dimensions
  }`
);

type VisitPage = {
  email?: string;
  educationEmail?: string;
  phone?: string;
  facebookUrl?: string;
  restaurantName?: string;
  restaurantDescription?: string;
  restaurantUrl?: string;
  restaurantPhone?: string;
  shopName?: string;
  shopPhone?: string;
  lodgingLabel?: string;
  lodgingUrl?: string;
  hours?: { _key: string; icon?: string; place: string; schedule: string }[];
  admissionPrices?: { _key: string; category: string; price?: number }[];
  groupVisits?: string;
  freeEntry?: string;
  team?: { _key: string; role: string; name?: string }[];
  address?: string;
  mapLocation?: { lat: number; lng: number };
  directions?: PortableTextBlock[];
  directionsMap?: SanityImageSource & { asset?: unknown };
  directionsMapDimensions?: { width: number; height: number };
};

// Bootstrap icon for each "icon" option in the visitPage hours schema.
const HOURS_ICONS: Record<string, string> = {
  museum: "bi-bank",
  restaurant: "bi-fork-knife",
  other: "bi-clock",
};

// Shows a URL without its protocol and "www.", e.g. facebook.com/CasonaMuseoCatalinaHuanca.
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

// Links are built from cleaned values; stega's invisible edit markers (draft mode only) would break them.
const telHref = (phone: string) => `tel:${stegaClean(phone).replace(/\s/g, "")}`;

// Section heading with a dark rule underneath, matching the home and recursos pages; inline-block makes
// the rule end where the heading text does.
// The rule is a filled span rather than a border, since border-2 would draw all four sides under Tailwind's preflight.
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="d-inline-block mb-2">
      <h5 className="mb-2">{children}</h5>
      <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
    </div>
  );
}

// One entry of a section (opening times, prices, a group of contacts) in a white box with no border or
// rounding, matching the home page and noticias boxes: a header line (with an icon, outside the contacts
// section), with the details below it.
function InfoBlock({ icon, header, children }: { icon?: string; header: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="bg-white text-dark p-3">
      <div>
        {icon && <i className={`bi ${icon} me-2`} aria-hidden="true" />}
        {header}
      </div>
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}

// A contact line with a label in front, e.g. "Información general: correo@ejemplo.com", and an optional
// icon before the label.
function LabeledLine({ icon, label, children }: { icon?: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      {icon && <i className={`bi ${icon} me-2`} aria-hidden="true" />}
      {label}: {children}
    </div>
  );
}

// An external link that opens in a new tab.
function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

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
  const drawnMap = page?.directionsMap?.asset ? page.directionsMap : undefined;
  const drawnMapDimensions = page?.directionsMapDimensions;
  const hasAdmission = Boolean(page?.admissionPrices?.length || page?.groupVisits || page?.freeEntry);
  const team = page?.team?.filter((member) => member.name) ?? [];
  const hasMuseumContacts = Boolean(
    page?.email || page?.educationEmail || (page?.shopName && page.shopPhone) || page?.phone ||
      page?.facebookUrl || (page?.lodgingLabel && page.lodgingUrl)
  );

  return (
    <div className="px-4 px-md-5 py-3">
      {/* Same centered column as the noticias and recursos pages, so text doesn't run across wide screens.
          Visiting information comes first, then contacts (the museum's team, the museum and the restaurant). */}
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          <div>
            <SectionHeading>{t("hoursHeading")}</SectionHeading>
            <div className="d-flex flex-column gap-2">
              {page?.hours?.map((entry) => (
                <InfoBlock
                  key={entry._key}
                  icon={HOURS_ICONS[stegaClean(entry.icon) ?? "other"] ?? HOURS_ICONS.other}
                  header={entry.place.toLocaleUpperCase()}
                >
                  {entry.schedule}
                </InfoBlock>
              ))}
            </div>
          </div>
          {hasAdmission && (
            <div>
              <SectionHeading>{t("admissionHeading")}</SectionHeading>
              <div className="d-flex flex-column gap-2">
                {/* All prices share one box: each type of ticket on the left, its price on the right. */}
                {page?.admissionPrices?.length ? (
                  <InfoBlock icon="bi-ticket-perforated" header={t("pricesHeader")}>
                    {page.admissionPrices.map((entry) => (
                      <div key={entry._key} className="d-flex justify-content-between gap-3">
                        <span>{entry.category}</span>
                        {typeof entry.price === "number" && <span className="text-nowrap">S/ {entry.price.toFixed(2)}</span>}
                      </div>
                    ))}
                  </InfoBlock>
                ) : null}
                {/* The group-visit and free-entry notes have no header of their own, so their text is the box's only line. */}
                {page?.groupVisits && <InfoBlock icon="bi-people-fill" header={page.groupVisits} />}
                {page?.freeEntry && <InfoBlock icon="bi-calendar-heart" header={page.freeEntry} />}
              </div>
            </div>
          )}
          <div>
            <SectionHeading>{t("locationHeading")}</SectionHeading>
            {page?.address && <InfoBlock icon="bi-geo-alt-fill" header={page.address} />}
            {/* The map fills the text column, which already bounds its width on wide screens. */}
            {mapSrc && (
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
            )}
            {/* Directions sit in a white box under the map, as part of the location section. */}
            {(page?.directions || drawnMap) && (
              <div className="mt-3">
                <InfoBlock icon="bi-bus-front" header={t("directionsHeading")}>
                  {page?.directions && <PortableText value={page.directions} />}
                  {drawnMap && drawnMapDimensions && (
                    <Image
                      src={urlFor(drawnMap).width(1600).url()}
                      alt={t("directionsMapAlt")}
                      width={drawnMapDimensions.width}
                      height={drawnMapDimensions.height}
                      sizes="(max-width: 992px) 100vw, 800px"
                      className="d-block w-100 h-auto mt-3"
                    />
                  )}
                </InfoBlock>
              </div>
            )}
          </div>
          <div>
            <SectionHeading>{t("contactHeading")}</SectionHeading>
            <div className="d-flex flex-column gap-2">
              {/* The whole team shares one box: each role on the left, the person's name on the right. */}
              {team.length > 0 && (
                <InfoBlock icon="bi-person-fill" header={t("teamHeading")}>
                  {team.map((member) => (
                    <div key={member._key} className="d-flex justify-content-between gap-3">
                      <span>{member.role}</span>
                      <span className="text-end">{member.name}</span>
                    </div>
                  ))}
                </InfoBlock>
              )}
              {/* Museum box: one labeled line per contact (including the lodging), then WhatsApp and Facebook. */}
              {hasMuseumContacts && (
                <InfoBlock icon="bi-bank" header={t("museumContactsHeader")}>
                  {page?.email && (
                    <LabeledLine label={t("generalInfoLabel")}>
                      <a href={`mailto:${stegaClean(page.email)}`}>{page.email}</a>
                    </LabeledLine>
                  )}
                  {page?.educationEmail && (
                    <LabeledLine label={t("educationLabel")}>
                      <a href={`mailto:${stegaClean(page.educationEmail)}`}>{page.educationEmail}</a>
                    </LabeledLine>
                  )}
                  {page?.shopName && page.shopPhone && (
                    <LabeledLine label={page.shopName}>
                      <a href={telHref(page.shopPhone)}>{page.shopPhone}</a>
                    </LabeledLine>
                  )}
                  {page?.lodgingLabel && page.lodgingUrl && (
                    <LabeledLine label={page.lodgingLabel}>
                      <ExternalLink href={page.lodgingUrl}>{displayUrl(page.lodgingUrl)}</ExternalLink>
                    </LabeledLine>
                  )}
                  {/* WhatsApp and social media go last, after the labeled contacts. */}
                  {page?.phone && (
                    <LabeledLine icon="bi-whatsapp" label={t("whatsappLabel")}>
                      <a href={telHref(page.phone)}>{page.phone}</a>
                    </LabeledLine>
                  )}
                  {page?.facebookUrl && (
                    <LabeledLine icon="bi-facebook" label={t("facebookLabel")}>
                      <ExternalLink href={page.facebookUrl}>{displayUrl(page.facebookUrl)}</ExternalLink>
                    </LabeledLine>
                  )}
                </InfoBlock>
              )}
              {/* Restaurant box: description first, then its WhatsApp and Facebook page. */}
              {page?.restaurantName && (
                <InfoBlock icon="bi-fork-knife" header={t("restaurantContactsHeader")}>
                  {page.restaurantDescription && <div>{page.restaurantDescription}</div>}
                  {page.restaurantPhone && (
                    <LabeledLine icon="bi-whatsapp" label={t("whatsappLabel")}>
                      <a href={telHref(page.restaurantPhone)}>{page.restaurantPhone}</a>
                    </LabeledLine>
                  )}
                  {page.restaurantUrl && (
                    <LabeledLine icon="bi-facebook" label={t("facebookLabel")}>
                      <ExternalLink href={page.restaurantUrl}>{page.restaurantName}</ExternalLink>
                    </LabeledLine>
                  )}
                </InfoBlock>
              )}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}
