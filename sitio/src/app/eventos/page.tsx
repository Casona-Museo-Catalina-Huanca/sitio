import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { defineQuery, PortableText, type SanityDocument } from "next-sanity";
import Image from "next/image";

const EVENTS_QUERY = defineQuery(
  `*[_type == "event" && defined(title)] | order(date desc){ _id, title, date, description, image }`
);

const options = { next: { revalidate: 30 } };

export default async function EventsPage() {
  const events = await client.fetch<SanityDocument[]>(EVENTS_QUERY, {}, options);

  return (
    <div className="p-3 d-flex flex-column gap-3">
      <h5 className="mb-3">EVENTOS</h5>
      {events.map(event => (
        <div key={event._id} className="d-flex bg-primary2">
          {event.image ? (
            <Image
              src={urlFor(event.image).width(320).height(180).url()}
              alt={event.title as string}
              width={320}
              height={180}
              className="h-auto"
            />
          ) : (
            // default image if event.image is not available
            <Image
              src="/images/default-event.png"
              alt="Default Event"
              width={320}
              height={180}
              className="h-auto"
            />
          )}
          <div className="p-2">
            <div>{event.title.toLocaleUpperCase()}</div>
            <div className="mb-2">
              {new Date(event.date as string).toLocaleDateString()}
            </div>
            <div>
              {event.description && <PortableText value={event.description} />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
