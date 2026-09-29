import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { pickLocalized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

// Upcoming events are pulled out on top; everything else (plain news and past events) forms the feed.
const NOTICIAS_QUERY = defineQuery(`{
  "upcoming": *[_type == "noticia" && defined(title) && eventDate >= now()] | order(eventDate asc){ _id, title, titleEn, publishedAt, eventDate, description, descriptionEn, image },
  "news": *[_type == "noticia" && defined(title) && (!defined(eventDate) || eventDate < now())] | order(publishedAt desc){ _id, title, titleEn, publishedAt, eventDate, description, descriptionEn, image }
}`);

const options = { next: { revalidate: 30 } };

// Render dates in the museum's timezone rather than the server's.
const TIME_ZONE = "America/Lima";

export default async function NoticiasPage() {
  const [{ upcoming, news }, locale, t] = await Promise.all([
    client.fetch<{ upcoming: SanityDocument[]; news: SanityDocument[] }>(NOTICIAS_QUERY, {}, options),
    getLocale(),
    getTranslations("NoticiasPage"),
  ]);
  const dateLocale = locale === "en" ? "en-US" : "es-PE";

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale, { dateStyle: "long", timeZone: TIME_ZONE });
  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString(dateLocale, { dateStyle: "long", timeStyle: "short", timeZone: TIME_ZONE });

  const renderNoticia = (noticia: SanityDocument) => {
    const title = pickLocalized(locale, noticia.title as string, noticia.titleEn as string | undefined);
    const description = pickLocalized(locale, noticia.description, noticia.descriptionEn);

    return (
      <div key={noticia._id} className="d-flex bg-primary2">
        {noticia.image ? (
          <Image
            src={urlFor(noticia.image).width(320).height(180).url()}
            alt={title}
            width={320}
            height={180}
            className="h-auto"
          />
        ) : (
          // default image if noticia.image is not available
          <Image
            src="/images/default-event.png"
            alt={t("defaultImageAlt")}
            width={320}
            height={180}
            className="h-auto"
          />
        )}
        <div className="p-2">
          <div>{title.toLocaleUpperCase()}</div>
          {noticia.eventDate && (
            <div className="fw-bold">
              {t("eventDate", { date: formatDateTime(noticia.eventDate as string) })}
            </div>
          )}
          <div className="mb-2 small">
            {t("publishedAt", { date: formatDate(noticia.publishedAt as string) })}
          </div>
          <div>
            {description && <PortableText value={description} />}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-3 d-flex flex-column gap-3">
      {upcoming.length > 0 && (
        <>
          <h5>{t("upcomingHeading")}</h5>
          {upcoming.map(renderNoticia)}
        </>
      )}
      <h5>{t("heading")}</h5>
      {news.map(renderNoticia)}
    </div>
  );
}
