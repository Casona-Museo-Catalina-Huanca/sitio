import { client } from "@/src/sanity/client";
import { urlFor } from "@/src/sanity/client";
import { defineQuery, type SanityDocument } from "next-sanity";
import Image from "next/image";
import Link from "next/link";

const EVENTS_QUERY = defineQuery(
  `*[_type == "event" && defined(title)] | order(date desc){ _id, title, date, image }`
);

const options = { next: { revalidate: 30 } };

export default async function EventsPage() {
  const events = await client.fetch<SanityDocument[]>(EVENTS_QUERY, {}, options);

  const titleToSlug = (title: string) => {
    return title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  };

  return (
    <main className="p-8">
      <h1 className="text-4xl font-bold mb-8">Events</h1>
      <ul className="space-y-4">
        {events.map((event) => (
          <li key={event._id} className="p-4 border border-light">
            {event.image && (
              <Image
                src={urlFor(event.image).width(640).height(360).url()}
                alt={event.title as string}
                width={640}
                height={360}
                className="w-full h-auto mb-4"
              />
            )}
            <Link
              href={`/eventos/${titleToSlug(event.title as string)}`}
              className="text-lg font-semibold hover:underline"
            >
              {event.title as string}
            </Link>
            <p className="text-sm text-gray-600">
              {new Date(event.date as string).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
