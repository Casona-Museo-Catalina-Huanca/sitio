import { PortableText, defineQuery, type SanityDocument } from "next-sanity";
import { notFound } from "next/navigation";
import Image from "next/image";
import { client, urlFor } from "@/src/sanity/client";

const EVENT_QUERY = defineQuery(
  `*[_type == "event" && defined(title)]{ _id, title, date, description, body, image }`
);

const options = { next: { revalidate: 30 } };

const titleToSlug = (title: string) => {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
};

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const events = await client.fetch<SanityDocument[]>(
    EVENT_QUERY,
    {},
    options
  );
  const event = events.find(
    (candidate) => titleToSlug(candidate.title as string) === slug
  );

  if (!event) return notFound();

  return (
    <article className="p-8 max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">{event.title as string}</h1>
      <p className="text-gray-600 mb-4">
        {new Date(event.date as string).toLocaleDateString()}
      </p>
      {event.image && (
        <Image
          src={urlFor(event.image).width(1200).height(675).url()}
          alt={event.title as string}
          width={1200}
          height={675}
          className="w-full h-auto mb-6"
        />
      )}
      {event.location && <p className="text-gray-700 mb-6">{event.location}</p>}
      {event.description && (
        <div className="text-lg mb-6">
          <PortableText value={event.description} />
        </div>
      )}
      {Array.isArray(event.body) && <PortableText value={event.body} />}
    </article>
  );
}
