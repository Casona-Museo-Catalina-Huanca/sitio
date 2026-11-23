import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import { SectionHeading } from "@/src/components/headings";
import { shareMetadata } from "@/src/sanity/share";

const VISIT_QUERY = defineQuery(
  `*[_id == "visitPage"][0]{
    email,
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
    "hours": hours[]{ _key, "place": ${localized("place")}, "schedule": ${localized("schedule")} },
    "admissionPrices": admissionPrices[]{ _key, "category": ${localized("category")}, price },
    "groupVisits": ${localized("groupVisits")},
    "freeEntry": ${localized("freeEntry")},
    "team": team[]{ _key, "role": ${localized("role")}, name },
    address,
    mapLocation,
    "directions": ${localized("directions")}
  }`
);

// e.g. facebook.com/CasonaMuseoCatalinaHuanca.
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

// stegaClean: edit markers (draft mode only) would break the link.
const telHref = (phone: string) => `tel:${stegaClean(phone).replace(/\s/g, "")}`;

// A white box: with a header, an uppercase header line and the details below it; without one, the details
// beside the icon.
function InfoBlock({ icon, header, children }: InfoBlockProps) {
  const iconElement = <i className={`bi ${icon} me-2`} aria-hidden="true" />;
  return (
    <div className="bg-white text-dark px-3 py-2">
      {header ? (
        <>
          <div>
            {iconElement}
            <span className="text-uppercase">{header}</span>
          </div>
          <div className="mt-1">{children}</div>
        </>
      ) : (
        <div>
          {iconElement}
          {children}
        </div>
      )}
    </div>
  );
}

function LabeledLine({ icon, label, children }: LabeledLineProps) {
  return (
    <div className="d-flex gap-3">
      <div>
        {icon && <i className={`bi ${icon} me-2`} aria-hidden="true" />}
        {label}:
      </div>
      <div style={{ whiteSpace: "pre-line"}} className="text-end flex-grow-1">
        {children}
      </div>
    </div>
  );
}

function ExternalLink({ href, children }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function generateMetadata() {
  return shareMetadata({ page: "visit" });
}

export default async function VisitarPage() {
  const locale = await getLocale();
  const [t, { data: page }] = await Promise.all([
    getTranslations("VisitarPage"),
    sanityFetch({ query: VISIT_QUERY, params: { locale } }) as Promise<{ data: VisitPage | null }>,
  ]);
  // Google Maps doesn't support Wanka limay, so it falls back to Spanish map labels.
  const mapLanguage = locale === "en" ? "en" : "es";
  // By coordinates rather than place name, since the Google listing is labeled "Restaurante Catalina Huanca".
  const map = page?.mapLocation;
  const mapSrc = map && `https://maps.google.com/maps?q=${map.lat},${map.lng}&z=17&hl=${mapLanguage}&output=embed`;
  const hasAdmission = Boolean(page?.hours?.length || page?.admissionPrices?.length || page?.groupVisits || page?.freeEntry);
  const team = page?.team?.filter((member) => member.name) ?? [];
  const hasMuseumContacts = Boolean(
    page?.email || (page?.shopName && page.shopPhone) || page?.phone ||
      page?.facebookUrl || (page?.lodgingLabel && page.lodgingUrl)
  );

  return (
    <div className="px-4 px-md-5 py-3">
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          {hasAdmission && (
            <div>
              <SectionHeading>{t("admissionHeading")}</SectionHeading>
              <div className="d-flex flex-column gap-2">
                {page?.hours?.length ? (
                  <InfoBlock icon="bi-clock-fill" header={t("hoursHeading")}>
                    {/* With only the museum's schedule there's nothing to tell apart, so it goes without its label. */}
                    {page.hours.length === 1 ? (
                      <div style={{ whiteSpace: "pre-line" }}>{page.hours[0].schedule}</div>
                    ) : (
                      page.hours.map((entry) => (
                        <LabeledLine key={entry._key} label={entry.place}>
                          {entry.schedule}
                        </LabeledLine>
                      ))
                    )}
                  </InfoBlock>
                ) : null}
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
                {page?.groupVisits && <InfoBlock icon="bi-people-fill">{page.groupVisits}</InfoBlock>}
                {page?.freeEntry && <InfoBlock icon="bi-calendar-heart">{page.freeEntry}</InfoBlock>}
              </div>
            </div>
          )}
          <div>
            <SectionHeading>{t("locationHeading")}</SectionHeading>
            {page?.address && <InfoBlock icon="bi-geo-alt-fill">{page.address}</InfoBlock>}
            {mapSrc && (
              <div className="ratio ratio-16x9 mt-3">
                <iframe
                  src={mapSrc}
                  title="Casona Museo Catalina Huanca"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="border-0"
                />
              </div>
            )}
            {page?.directions && (
              <div className="mt-3">
                <InfoBlock icon="bi-bus-front" header={t("directionsHeading")}>
                  <PortableText value={page.directions} />
                </InfoBlock>
              </div>
            )}
          </div>
          <div>
            <SectionHeading>{t("contactHeading")}</SectionHeading>
            <div className="d-flex flex-column gap-2">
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
              {/* WhatsApp and Facebook go last, after the labeled contacts. */}
              {hasMuseumContacts && (
                <InfoBlock icon="bi-bank" header={t("museumContactsHeader")}>
                  {page?.email && (
                    <LabeledLine label={t("generalInfoLabel")}>
                      <a href={`mailto:${stegaClean(page.email)}`}>{page.email}</a>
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
