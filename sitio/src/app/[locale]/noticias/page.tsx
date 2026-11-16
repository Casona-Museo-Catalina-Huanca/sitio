import { urlFor } from "@/src/sanity/client";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Image } from "next-sanity/image";
import { Badge, Col, Row } from "react-bootstrap";
import { SectionHeading } from "@/src/components/headings";
import { shareMetadata } from "@/src/sanity/share";

// News and events share one feed ordered by feedDate: the event date for events, the publish date otherwise.
const NOTICIAS_QUERY = defineQuery(
  `*[_type == "noticia" && defined(title[language == "es"][0].value)] | order(coalesce(eventDate, publishedAt) desc){ _id, "title": ${localized("title")}, publishedAt, eventDate, "feedDate": coalesce(eventDate, publishedAt), "description": ${localized("description")}, image, "imageDimensions": image.asset->metadata.dimensions }`
);

const TIME_ZONE = "America/Lima";

const IMAGE_MAX_HEIGHT = 500;

export function generateMetadata() {
  return shareMetadata({ page: "news" });
}

export default async function NoticiasPage() {
  const locale = await getLocale();
  const [{ data: noticias }, t] = await Promise.all([
    sanityFetch({ query: NOTICIAS_QUERY, params: { locale } }) as Promise<{ data: Noticia[] }>,
    getTranslations("NoticiasPage"),
  ]);
  // Generic "es" for months: es-PE spells September "setiembre", and we want "septiembre".
  const monthLocale = locale === "en" ? "en-US" : "es";
  // es-PE for "5:00 p. m."; generic "es" gives a 24-hour "17:00".
  const timeLocale = locale === "en" ? "en-US" : "es-PE";

  // Consecutive months of the already-sorted feed, so only months that have posts get a section.
  const months: MonthGroup[] = [];
  for (const noticia of noticias) {
    const key = new Date(noticia.feedDate).toLocaleDateString("en-CA", { year: "numeric", month: "2-digit", timeZone: TIME_ZONE });
    const last = months[months.length - 1];
    if (last?.key === key) {
      last.items.push(noticia);
    } else {
      months.push({ key, date: noticia.feedDate, items: [noticia] });
    }
  }

  return (
    <div className="px-4 px-md-5 py-3">
      <Row className="justify-content-center">
        <Col lg={9} xl={7}>
          {months.map((month) => (
            <div key={month.key}>
              <div className="ps-4">
                <SectionHeading>
                  {new Date(month.date).toLocaleDateString(monthLocale, { month: "long", year: "numeric", timeZone: TIME_ZONE })}
                </SectionHeading>
              </div>
              {month.items.map((noticia) => (
                <div key={noticia._id} className="ps-4 pb-4">
                  <div className="bg-white px-3 py-2">
                    <Row className="g-3">
                      <Col xs={12} md={2} className="small">
                        {/* Without the year, which the month heading shows. */}
                        <div className="mb-1">
                          <div>
                            {new Date(noticia.eventDate ?? noticia.publishedAt).toLocaleDateString(monthLocale, { day: "numeric", month: "long", timeZone: TIME_ZONE })}
                          </div>
                          {noticia.eventDate && (
                            <div>
                              {new Date(noticia.eventDate).toLocaleTimeString(timeLocale, { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE })}
                            </div>
                          )}
                        </div>
                        <Badge bg="" className={`rounded-0 fw-normal text-dark ${noticia.eventDate ? "text-bg-info" : "text-bg-primary2"}`}>
                          {noticia.eventDate ? t("tagEvent") : t("tagNews")}
                        </Badge>
                      </Col>
                      <Col xs={12} md>
                        <div className="text-uppercase mb-2">{noticia.title}</div>
                        {noticia.description && <PortableText value={noticia.description} />}
                        {noticia.image && noticia.imageDimensions && (
                          <Image
                            src={urlFor(noticia.image).url()}
                            alt={noticia.title}
                            width={noticia.imageDimensions.width}
                            height={noticia.imageDimensions.height}
                            sizes="(max-width: 768px) 100vw, 800px"
                            className="d-block w-auto h-auto mt-2"
                            style={{ maxWidth: "100%", maxHeight: IMAGE_MAX_HEIGHT }}
                          />
                        )}
                      </Col>
                    </Row>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </Col>
      </Row>
    </div>
  );
}
