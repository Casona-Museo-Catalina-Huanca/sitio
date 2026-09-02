import { PortableText, defineQuery, type SanityDocument } from "next-sanity";
import { notFound } from "next/navigation";
import { client } from "@/sanity/client";

const EVENT_QUERY = defineQuery(
  `*[_type == "event" && slug.current == $slug][0]{ _id, title, date, location, description, body }`
);

const options = { next: { revalidate: 30 } };

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await client.fetch<SanityDocument | null>(
    EVENT_QUERY,
    { slug },
    options
  );

  if (!event) return notFound();

  return (
    <article className="p-8 max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">{event.title as string}</h1>
      <p className="text-gray-600 mb-4">
        {new Date(event.date as string).toLocaleDateString()}
      </p>
      {event.location && <p className="text-gray-700 mb-6">{event.location}</p>}
      {event.description && (
        <p className="text-lg mb-6">{event.description}</p>
      )}
      {Array.isArray(event.body) && <PortableText value={event.body} />}
    </article>
  );
}
