import { notFound } from "next/navigation";
import { defineQuery } from "next-sanity";
import { getLocale } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import ImageTextBox from "@/src/components/image-text-box";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { BOX_IMAGE_PROJECTION, slugify, toBoxImage } from "@/src/sanity/exhibitions";

// Exhibitions have no slug field, so the URL's slug is matched against every exhibition's slugified Spanish title.
const EXHIBITION_TITLES_QUERY = defineQuery(
  `*[_type == "exhibition" && defined(title[language == "es"][0].value)]{ _id, "spanishTitle": title[language == "es"][0].value }`
);

// Artifacts in the order the exhibition lists them. The filter runs on the references (@-> looks up
// each artifact) before dereferencing, so references to unpublished or deleted artifacts, and artifacts
// with no Spanish name, are dropped rather than coming back as nulls.
const EXHIBITION_QUERY = defineQuery(
  `*[_id == $id][0]{ "title": ${localized("title")}, "description": ${localized("description")}, "artifacts": artifacts[defined(@->title[language == "es"][0].value)]->{ _id, "title": ${localized("title")}, "description": ${localized("description")}, "image": image${BOX_IMAGE_PROJECTION}, "audioUrl": audio.asset->url } }`
);

export default async function ExhibicionPage({ params }: PageProps<"/[locale]/exhibiciones/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);

  // stega off: the titles are only compared, never shown, so they must be free of edit markers.
  const { data: titles } = (await sanityFetch({ query: EXHIBITION_TITLES_QUERY, stega: false })) as {
    data: { _id: string; spanishTitle: string }[];
  };
  const match = titles.find((exhibition) => slugify(exhibition.spanishTitle) === decodeURIComponent(slug));
  if (!match) {
    notFound();
  }

  const { data: exhibition } = (await sanityFetch({
    query: EXHIBITION_QUERY,
    params: { id: match._id, locale },
  })) as { data: ExhibitionDetail | null };
  if (!exhibition) {
    notFound();
  }

  return (
    <div className="px-4 px-md-5 py-3">
      {/* Same centered column as the exhibitions list. */}
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          <div>
            {/* Heading with a dark rule underneath; inline-block makes the rule end where the heading text does. */}
            <div className="d-inline-block mb-3">
              <h5 className="text-uppercase mb-2">{exhibition.title}</h5>
              <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
            </div>
            {exhibition.description && <div style={{ whiteSpace: "pre-line" }}>{exhibition.description}</div>}
          </div>
          {(exhibition.artifacts ?? []).map((artifact) => (
            <ImageTextBox
              key={artifact._id}
              title={artifact.title}
              description={artifact.description}
              image={toBoxImage(artifact.image)}
              audioUrl={artifact.audioUrl ?? undefined}
            />
          ))}
        </Col>
      </Row>
    </div>
  );
}
