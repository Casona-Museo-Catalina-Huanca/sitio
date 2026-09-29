import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { pickLocalized } from "@/src/sanity/localized";
import { defineQuery, PortableText, toPlainText, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
// Import subcomponents directly (CardBody, not Card.Body): dot-notation members don't survive the client boundary in a Server Component.
import { Badge, Card, CardBody, Col, Row } from "react-bootstrap";

// News and events share a single feed ordered by publish date.
// Image dimensions are fetched so images render at their original proportions.
const NOTICIAS_QUERY = defineQuery(
  `*[_type == "noticia" && defined(title)] | order(publishedAt desc){ _id, title, titleEn, publishedAt, eventDate, description, descriptionEn, image, "imageDimensions": image.asset->metadata.dimensions }`
);

const options = { next: { revalidate: 30 } };

// Render dates in the museum's timezone rather than the server's.
const TIME_ZONE = "America/Lima";

// Descriptions longer than this (in plain-text characters) get a half-width card instead of a third.
const WIDE_CARD_THRESHOLD = 350;

// Card images are scaled down to at most this height (px); the card is sized to the image's resulting width.
const IMAGE_MAX_HEIGHT = 300;

type MonthGroup = { key: string; date: string; items: SanityDocument[] };

// Groups already-sorted noticias into consecutive months, so only months that have posts get a section.
function groupByMonth(noticias: SanityDocument[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const noticia of noticias) {
    const date = noticia.publishedAt as string;
    const key = new Date(date).toLocaleDateString("en-CA", { year: "numeric", month: "2-digit", timeZone: TIME_ZONE });
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.items.push(noticia);
    } else {
      groups.push({ key, date, items: [noticia] });
    }
  }
  return groups;
}

export default async function NoticiasPage() {
  const [noticias, locale, t] = await Promise.all([
    client.fetch<SanityDocument[]>(NOTICIAS_QUERY, {}, options),
    getLocale(),
    getTranslations("NoticiasPage"),
  ]);
  // English dates render as MM/DD/YYYY; Spanish and Wanka share DD/MM/YYYY.
  const dateLocale = locale === "en" ? "en-US" : "es-PE";
  const numericDate = { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TIME_ZONE } as const;

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale, numericDate);
  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString(dateLocale, { ...numericDate, hour: "numeric", minute: "2-digit" });
  const formatMonth = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale, { month: "long", year: "numeric", timeZone: TIME_ZONE });

  const renderNoticia = (noticia: SanityDocument) => {
    const title = pickLocalized(locale, noticia.title as string, noticia.titleEn as string | undefined);
    const description = pickLocalized(locale, noticia.description, noticia.descriptionEn);
    const dimensions = noticia.imageDimensions as { width: number; height: number } | undefined;
    const isEvent = Boolean(noticia.eventDate);
    const isWide = Boolean(noticia.image) || (description ? toPlainText(description).length > WIDE_CARD_THRESHOLD : false);
    // Width the image renders at once its height is capped; maxWidth still keeps the card inside its column.
    const cardWidth = dimensions
      ? Math.round(dimensions.width * Math.min(1, IMAGE_MAX_HEIGHT / dimensions.height))
      : undefined;

    return (
      <Col key={noticia._id} xs={12} md={6} lg={isWide ? 6 : 4}>
        <Card className="h-100 mw-100" style={noticia.image && cardWidth ? { width: cardWidth } : undefined}>
          {noticia.image && dimensions && (
            <Image
              src={urlFor(noticia.image).width(1200).url()}
              alt={title}
              width={dimensions.width}
              height={dimensions.height}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="card-img-top w-100 h-auto"
            />
          )}
          <CardBody>
            {/* badge + date published */}
            <div className="d-flex gap-1 mb-2 justify-content-between align-items-start">
              <div>{title.toLocaleUpperCase()}</div>
              <Badge bg="" className={`${isEvent ? "text-dark text-bg-info" : "text-dark text-bg-primary2"}`}>
                {isEvent ? t("tagEvent") : t("tagNews")}
              </Badge>
            </div>

            {/* Events show their event date instead of the publish date. */}
            <div className="mb-2">
              {isEvent
                ? t("eventDate", { date: formatDateTime(noticia.eventDate as string) })
                : formatDate(noticia.publishedAt as string)}
            </div>
            <div>
              {description && <PortableText value={description} />}
            </div>
          </CardBody>
        </Card>
      </Col>
    );
  };

  return (
    <div className="p-3 d-flex flex-column gap-3">
      <h5>{t("heading")}</h5>
      {groupByMonth(noticias).map((group) => (
        <div key={group.key}>
          <h5 className="fs-6 text-uppercase text-dark mb-2">{formatMonth(group.date)}</h5>
          <Row className="g-3">{group.items.map(renderNoticia)}</Row>
        </div>
      ))}
    </div>
  );
}
