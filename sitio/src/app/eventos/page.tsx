import { client } from "@/src/sanity/client";
import { defineQuery, type SanityDocument } from "next-sanity";
import Link from "next/link";

const EVENTS_QUERY = defineQuery(
  `*[_type == "event" && defined(slug.current)] | order(date desc){ _id, title, slug, date }`
);

const options = { next: { revalidate: 30 } };

export default async function EventsPage() {
  const events = await client.fetch<SanityDocument[]>(EVENTS_QUERY, {}, options);

  return (
    <main className="p-8">
      <h1 className="text-4xl font-bold mb-8">Events</h1>
      <ul className="space-y-4">
        {events.map((event) => (
          <li key={event._id} className="p-4 border rounded">
            <Link
              href={`/events/${(event.slug as { current?: string })?.current}`}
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
