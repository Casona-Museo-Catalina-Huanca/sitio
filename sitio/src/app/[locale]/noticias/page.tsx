import { urlFor } from "@/src/sanity/client";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Badge, Col, Row } from "react-bootstrap";

// News and events share a single feed ordered by feedDate: the event date for events, the publish date otherwise.
// Image dimensions are fetched so images render at their original proportions.
const NOTICIAS_QUERY = defineQuery(
  `*[_type == "noticia" && defined(title[language == "es"][0].value)] | order(coalesce(eventDate, publishedAt) desc){ _id, "title": ${localized("title")}, publishedAt, eventDate, "feedDate": coalesce(eventDate, publishedAt), "description": ${localized("description")}, image, "imageDimensions": image.asset->metadata.dimensions }`
);

// Render dates in the museum's timezone rather than the server's.
const TIME_ZONE = "America/Lima";

// Every timeline row (month headings and posts) carries the same left border, so the line runs unbroken down the feed.
// border-2 sets the width on all sides (and Tailwind's preflight makes every border solid), so the other edges are zeroed explicitly.
const TIMELINE_ROW = "position-relative ps-4";
// const TIMELINE_DOT_SIZE = 14;

// Images keep their proportions and are bounded only by height (px); a wide image may fill the post's
// full column width, as long as it stays under this height.
const IMAGE_MAX_HEIGHT = 500;
// Width requested from Sanity: about twice the widest the post column gets, for sharp images on high-density screens.
const IMAGE_REQUEST_WIDTH = 1600;

type MonthGroup = { key: string; date: string; items: SanityDocument[] };

// Groups noticias (already sorted by feedDate) into consecutive months, so only months that have posts get a section.
// Events land in the month of their event date, news in the month of its publish date.
function groupByMonth(noticias: SanityDocument[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const noticia of noticias) {
    const date = noticia.feedDate as string;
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
  const locale = await getLocale();
  const [{ data: noticias }, t] = await Promise.all([
    sanityFetch({ query: NOTICIAS_QUERY, params: { locale } }) as Promise<{ data: SanityDocument[] }>,
    getTranslations("NoticiasPage"),
  ]);
  // Month names use generic "es": es-PE spells September "setiembre", and we want "septiembre".
  const monthLocale = locale === "en" ? "en-US" : "es";
  // Times use es-PE for "5:00 p. m."; generic "es" gives a 24-hour "17:00".
  const timeLocale = locale === "en" ? "en-US" : "es-PE";

  // Dates in words without the year (the month heading above shows it): "20 de agosto" in Spanish and Wanka, "August 20" in English.
  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(monthLocale, { day: "numeric", month: "long", timeZone: TIME_ZONE });
  // "5:00 p. m." in Spanish and Wanka, "5:00 PM" in English.
  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString(timeLocale, { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE });
  const formatMonth = (value: string) =>
    new Date(value).toLocaleDateString(monthLocale, { month: "long", year: "numeric", timeZone: TIME_ZONE });

  const renderNoticia = (noticia: SanityDocument) => {
    const title = noticia.title as string;
    const description = noticia.description;
    const dimensions = noticia.imageDimensions as { width: number; height: number } | undefined;
    const isEvent = Boolean(noticia.eventDate);

    return (
      <div key={noticia._id} className={`${TIMELINE_ROW} pb-4`}>
        {/* Timeline dot. translate-middle centers it on the point given by left/top:
            left -1px is the middle of the 2px border (left 0 is its inner edge),
            top is half the date's line height (.small = 0.875rem × 1.5), so it lines up with the date. */}
        {/* <span
          className="position-absolute translate-middle rounded-circle bg-dark"
          style={{ width: TIMELINE_DOT_SIZE, height: TIMELINE_DOT_SIZE, left: -1, top: "calc(0.875rem * 1.5 / 2 + 17px)" }}
        /> */}

        {/* Each post sits in a white box with no border or rounding.
            Reads left to right: date and tag | title, description, then image (if any). Stacks on small screens. */}
        <div className="bg-white p-3">
          <Row className="g-3">
            {/* Events show their event date, with the time on the line below, instead of the publish date. */}
            <Col xs={12} md={2} className="small">
              <div className="mb-1">
                <div>{formatDate((isEvent ? noticia.eventDate : noticia.publishedAt) as string)}</div>
                {isEvent && <div>{formatTime(noticia.eventDate as string)}</div>}
              </div>
                <Badge bg="" className={`rounded-0 fw-normal ${isEvent ? "text-dark text-bg-info" : "text-dark text-bg-primary2"}`}>
                  {isEvent ? t("tagEvent") : t("tagNews")}
                </Badge>
            </Col>
            <Col xs={12} md>
              <div className="mb-2">{title.toLocaleUpperCase()}</div>
              {description && <PortableText value={description} />}
              {noticia.image && dimensions && (
                <Image
                  src={urlFor(noticia.image).width(IMAGE_REQUEST_WIDTH).url()}
                  alt={title}
                  width={dimensions.width}
                  height={dimensions.height}
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="d-block w-auto h-auto mt-2"
                  style={{ maxWidth: "100%", maxHeight: IMAGE_MAX_HEIGHT }}
                />
              )}
            </Col>
          </Row>
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 px-md-5 py-3">
      {/* Narrow centered column with equal side margins; text stays left-aligned. */}
      <Row className="justify-content-center">
        <Col lg={9} xl={7}>
          {groupByMonth(noticias).map((group) => (
            <div key={group.key}>
              <div className={`${TIMELINE_ROW} pb-2`}>
                {/* Month heading with a brown rule right below it; inline-block makes the rule end where the heading text does.
                    The rule is a filled span rather than a border, since border-2 would draw all four sides under Tailwind's preflight. */}
                <div className="d-inline-block">
                  <h5 className="fs-6 text-uppercase text-dark mb-1">
                    {/* <i className="bi bi-calendar3 small me-2" aria-hidden="true" /> */}
                    {formatMonth(group.date)}
                  </h5>
                  <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
                </div>
              </div>
              {group.items.map(renderNoticia)}
            </div>
          ))}
        </Col>
      </Row>
    </div>
  );
}
