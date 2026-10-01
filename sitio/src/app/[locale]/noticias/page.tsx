import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { pickLocalized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Badge, Col, Row } from "react-bootstrap";

// News and events share a single feed ordered by publish date.
// Image dimensions are fetched so images render at their original proportions.
const NOTICIAS_QUERY = defineQuery(
  `*[_type == "noticia" && defined(title)] | order(publishedAt desc){ _id, title, titleEn, publishedAt, eventDate, description, descriptionEn, image, "imageDimensions": image.asset->metadata.dimensions }`
);

const options = { next: { revalidate: 30 } };

// Render dates in the museum's timezone rather than the server's.
const TIME_ZONE = "America/Lima";

// Every timeline row (month headings and posts) carries the same left border, so the line runs unbroken down the feed.
// border-2 sets the width on all sides (and Tailwind's preflight makes every border solid), so the other edges are zeroed explicitly.
const TIMELINE_ROW = "position-relative border-start border-2 border-top-0 border-end-0 border-bottom-0 border-primary ps-4";
const TIMELINE_DOT_SIZE = 14;

// Images keep their proportions but are bounded to this box (px), so they sit below the description as a thumbnail.
const IMAGE_MAX_WIDTH = 300;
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
  // Month names use generic "es": es-PE spells September "setiembre", and we want "septiembre".
  const monthLocale = locale === "en" ? "en-US" : "es";
  const formatMonth = (value: string) =>
    new Date(value).toLocaleDateString(monthLocale, { month: "long", year: "numeric", timeZone: TIME_ZONE });

  const renderNoticia = (noticia: SanityDocument) => {
    const title = pickLocalized(locale, noticia.title as string, noticia.titleEn as string | undefined);
    const description = pickLocalized(locale, noticia.description, noticia.descriptionEn);
    const dimensions = noticia.imageDimensions as { width: number; height: number } | undefined;
    const isEvent = Boolean(noticia.eventDate);

    return (
      <div key={noticia._id} className={`${TIMELINE_ROW} pb-4`}>
        {/* Timeline dot. translate-middle centers it on the point given by left/top:
            left -1px is the middle of the 2px border (left 0 is its inner edge),
            top is half the date's line height (.small = 0.875rem × 1.5), so it lines up with the date. */}
        <span
          className="position-absolute translate-middle rounded-circle bg-primary"
          style={{ width: TIMELINE_DOT_SIZE, height: TIMELINE_DOT_SIZE, left: -1, top: "calc(0.875rem * 1.5 / 2 + 17px)" }}
        />

        {/* Reads left to right: date and tag | title, description, then image (if any). Stacks on small screens. */}
        <Row className="g-3">
          {/* Events show their event date instead of the publish date. */}
          <Col xs={12} md={2} className="small">
            <div className="mb-1">
              {isEvent
                ? formatDateTime(noticia.eventDate as string)
                : formatDate(noticia.publishedAt as string)}
            </div>
            <Badge bg="" className={`${isEvent ? "text-dark text-bg-info" : "text-dark text-bg-primary2"}`}>
              {isEvent ? t("tagEvent") : t("tagNews")}
            </Badge>
          </Col>
          <Col xs={12} md>
            <div className="mb-2">{title.toLocaleUpperCase()}</div>
            {description && <PortableText value={description} />}
            {noticia.image && dimensions && (
              <Image
                src={urlFor(noticia.image).width(IMAGE_MAX_WIDTH * 2).url()}
                alt={title}
                width={dimensions.width}
                height={dimensions.height}
                sizes={`${IMAGE_MAX_WIDTH}px`}
                className="d-block w-auto h-auto rounded mt-2"
                style={{ maxWidth: IMAGE_MAX_WIDTH, maxHeight: IMAGE_MAX_HEIGHT }}
              />
            )}
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <div className="px-4 px-md-5 py-3">
      {/* Narrow centered column with wide side margins; text stays left-aligned. */}
      <Row className="justify-content-left">
        <Col lg={9} xl={7}>
          <h5 className="mb-3">{t("heading")}</h5>
          {groupByMonth(noticias).map((group) => (
            <div key={group.key}>
              <div className={`${TIMELINE_ROW} pb-2`}>
                <h5 className="fs-6 text-uppercase text-dark mb-0">
                  <i className="bi bi-calendar3 small me-2" aria-hidden="true" />
                  {formatMonth(group.date)}
                </h5>
              </div>
              {group.items.map(renderNoticia)}
            </div>
          ))}
        </Col>
      </Row>
    </div>
  );
}
