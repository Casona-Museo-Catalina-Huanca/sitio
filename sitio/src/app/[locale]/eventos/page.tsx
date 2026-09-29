import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { pickLocalized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

const EVENTS_QUERY = defineQuery(
  `*[_type == "event" && defined(title)] | order(date desc){ _id, title, titleEn, date, description, descriptionEn, image }`
);

const options = { next: { revalidate: 30 } };

export default async function EventsPage() {
  const [events, locale, t] = await Promise.all([
    client.fetch<SanityDocument[]>(EVENTS_QUERY, {}, options),
    getLocale(),
    getTranslations("EventsPage"),
  ]);
  const dateLocale = locale === "en" ? "en-US" : "es-PE";

  return (
    <div className="p-3 d-flex flex-column gap-3">
      <h5>{t("heading")}</h5>
      {events.map(event => {
        const title = pickLocalized(locale, event.title as string, event.titleEn as string | undefined);
        const description = pickLocalized(locale, event.description, event.descriptionEn);

        return (
          <div key={event._id} className="d-flex bg-primary2">
            {event.image ? (
              <Image
                src={urlFor(event.image).width(320).height(180).url()}
                alt={title}
                width={320}
                height={180}
                className="h-auto"
              />
            ) : (
              // default image if event.image is not available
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
              <div className="mb-2">
                {new Date(event.date as string).toLocaleDateString(dateLocale)}
              </div>
              <div>
                {description && <PortableText value={description} />}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
