import { notFound } from "next/navigation";
import { defineQuery, stegaClean } from "next-sanity";
import { getLocale } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import ImageTextBox from "@/src/components/image-text-box";
import { SectionHeading, SubsectionHeading } from "@/src/components/headings";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { BOX_IMAGE_PROJECTION, slugify, toBoxImage } from "@/src/sanity/exhibitions";

// Exhibitions have no slug field, so the URL's slug is matched against every exhibition's slugified Spanish title.
const EXHIBITION_TITLES_QUERY = defineQuery(
  `*[_type == "exhibition" && defined(title[language == "es"][0].value)]{ _id, "spanishTitle": title[language == "es"][0].value }`
);

// The filter runs on the references before dereferencing, so unpublished, deleted or untitled artifacts are dropped
// rather than coming back as nulls.
const EXHIBITION_QUERY = defineQuery(
  `*[_id == $id][0]{ "title": ${localized("title")}, "description": ${localized("description")}, "subsections": subsections[defined(title[language == "es"][0].value)]{ _key, "title": ${localized("title")} }, "artifacts": artifacts[defined(@->title[language == "es"][0].value)]->{ _id, "title": ${localized("title")}, "description": ${localized("description")}, "images": images[]${BOX_IMAGE_PROJECTION}, "audioUrl": audio.asset->url, subsectionKeys } }`
);

export default async function ExhibicionPage({ params }: PageProps<"/[locale]/exhibiciones/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);

  // stega off: the titles are only compared, never shown.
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

  // An artifact's keys can also belong to other exhibitions or to deleted subsections; those match nothing here.
  // stegaClean: the keys carry edit markers in draft mode.
  const artifacts = exhibition.artifacts ?? [];
  const subsectionKeyOf = (artifact: ExhibitionArtifact) =>
    (exhibition.subsections ?? []).find((subsection) =>
      (artifact.subsectionKeys ?? []).some((key) => stegaClean(key) === subsection._key)
    )?._key;
  // Artifacts without a subsection come first, under the exhibition's heading. Subsections without artifacts are hidden.
  const ungrouped = artifacts.filter((artifact) => !subsectionKeyOf(artifact));
  const groups = (exhibition.subsections ?? [])
    .map((subsection) => ({
      ...subsection,
      artifacts: artifacts.filter((artifact) => subsectionKeyOf(artifact) === subsection._key),
    }))
    .filter((group) => group.artifacts.length > 0);

  const renderArtifact = (artifact: ExhibitionArtifact) => (
    <ImageTextBox
      key={artifact._id}
      title={artifact.title}
      description={artifact.description}
      images={(artifact.images ?? []).map(toBoxImage).filter((image) => image !== undefined)}
      audioUrl={artifact.audioUrl ?? undefined}
    />
  );

  return (
    <div className="px-4 px-md-5 py-3">
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          <div>
            <SectionHeading>{exhibition.title}</SectionHeading>
            {exhibition.description && <div style={{ whiteSpace: "pre-line" }}>{exhibition.description}</div>}
          </div>
          {ungrouped.map(renderArtifact)}
          {groups.map((group) => (
            <div key={group._key}>
              <SubsectionHeading>{group.title}</SubsectionHeading>
              <div className="d-flex flex-column gap-4">{group.artifacts.map(renderArtifact)}</div>
            </div>
          ))}
        </Col>
      </Row>
    </div>
  );
}
