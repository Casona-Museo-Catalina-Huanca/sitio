import { notFound } from "next/navigation";
import { defineQuery, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import { Link } from "@/src/i18n/navigation";
import FileLinks from "@/src/components/file-links";
import ImageTextBox from "@/src/components/image-text-box";
import JumpLinks from "@/src/components/jump-links";
import { SectionHeading } from "@/src/components/headings";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { BOX_IMAGE_PROJECTION, slugify, toBoxImage } from "@/src/sanity/exhibitions";
import { shareMetadata } from "@/src/sanity/share";

// Exhibitions have no slug field, so the URL's slug is matched against every exhibition's slugified Spanish title.
const EXHIBITION_TITLES_QUERY = defineQuery(
  `*[_type == "exhibition" && defined(title[language == "es"][0].value)]{ _id, "spanishTitle": title[language == "es"][0].value }`
);

// The filter runs on the references before dereferencing, so unpublished, deleted or untitled artifacts are dropped
// rather than coming back as nulls.
const EXHIBITION_QUERY = defineQuery(
  `*[_id == $id][0]{ "title": ${localized("title")}, "description": ${localized("description")}, "worksPdf": worksPdf{ "name": ${localized("name")}, "url": file.asset->url }, "subsections": subsections[defined(title[language == "es"][0].value)]{ _key, "title": ${localized("title")}, "description": ${localized("description")} }, "artifacts": artifacts[defined(@->title[language == "es"][0].value)]->{ _id, "title": ${localized("title")}, "description": ${localized("description")}, "images": images[]${BOX_IMAGE_PROJECTION}, "audioUrl": audio.asset->url, hideTitle, subsectionKeys } }`
);

// Same photo as the exhibition's box on the Exhibiciones page.
const EXHIBITION_SHARE_QUERY = defineQuery(
  `*[_id == $id][0]{ "title": ${localized("title")}, "image": coalesce(coverImage, artifacts[defined(@->images[0].asset)][0]->images[0]) }`
);

async function findExhibitionId(slug: string) {
  // stega off: the titles are only compared, never shown.
  const { data: titles } = (await sanityFetch({ query: EXHIBITION_TITLES_QUERY, stega: false })) as {
    data: { _id: string; spanishTitle: string }[];
  };
  return titles.find((exhibition) => slugify(exhibition.spanishTitle) === decodeURIComponent(slug))?._id;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/exhibiciones/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const id = await findExhibitionId(slug);
  if (!id) {
    return shareMetadata({ page: "exhibitions" });
  }
  // stega off: edit markers must never end up in <head>.
  const { data: exhibition } = (await sanityFetch({
    query: EXHIBITION_SHARE_QUERY,
    params: { id, locale },
    stega: false,
  })) as { data: { title?: string; image?: ShareImage | null } | null };
  return shareMetadata({ page: "exhibitions", image: exhibition?.image, title: exhibition?.title });
}

export default async function ExhibicionPage({ params }: PageProps<"/[locale]/exhibiciones/[slug]">) {
  const [{ slug }, locale, t] = await Promise.all([params, getLocale(), getTranslations("ExhibicionPage")]);

  const id = await findExhibitionId(slug);
  if (!id) {
    notFound();
  }

  const { data: exhibition } = (await sanityFetch({
    query: EXHIBITION_QUERY,
    params: { id, locale },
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
    .filter((group) => group.artifacts.length > 0)
    // stegaClean: the title carries edit markers in draft mode.
    .map((group) => ({ ...group, id: slugify(stegaClean(group.title)) }));

  const jumpLinks = groups.map((group) => ({ id: group.id, label: group.title }));

  const renderArtifact = (artifact: ExhibitionArtifact) => (
    <ImageTextBox
      key={artifact._id}
      title={artifact.title}
      hideTitle={artifact.hideTitle ?? false}
      description={artifact.description}
      images={(artifact.images ?? []).map(toBoxImage).filter((image) => image !== undefined)}
      audioUrl={artifact.audioUrl ?? undefined}
    />
  );

  const backIcon = <i className="bi bi-chevron-left" aria-hidden="true" />;

  return (
    <div className="px-4 px-md-5 py-3 position-relative">
      {/* From xl, mirrors the "Saltar a" box: same offsets on the left that it has on the right. Below xl the column
          reaches this spot, so the arrow sits beside the title instead. */}
      <div className="d-none d-xl-block position-absolute top-0 start-0 h-100 pt-3 ps-5">
        <Link
          href="/exhibiciones"
          className="link-dark d-inline-block position-sticky z-3 px-3 py-2 fs-3"
          style={{ top: 16 }}
          aria-label={t("back")}
        >
          {backIcon}
        </Link>
      </div>
      <JumpLinks links={jumpLinks} />
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          <div>
            <div className="d-flex align-items-center gap-2 mb-3">
              <Link href="/exhibiciones" className="link-dark d-xl-none fs-3" aria-label={t("back")}>
                {backIcon}
              </Link>
              {/* h2 at h1 size: the site title in the header is the page's h1. */}
              <h2 className="h1 text-uppercase text-dark mb-0">{exhibition.title}</h2>
            </div>
            {exhibition.description && <div style={{ whiteSpace: "pre-line" }}>{exhibition.description}</div>}
            {exhibition.worksPdf?.url && exhibition.worksPdf.name && (
              <div className="bg-white px-3 py-2 mt-3 d-flex align-items-center gap-3">
                <div className="fs-5 d-flex align-items-center flex-grow-1" style={{ minWidth: 0 }}>
                  <i className="bi bi-file-earmark-text me-2" aria-hidden="true" />
                  {exhibition.worksPdf.name}
                </div>
                <FileLinks url={exhibition.worksPdf.url} downloadLabel={t("download")} openLabel={t("open")} />
              </div>
            )}
          </div>
          <JumpLinks links={jumpLinks} inline />
          {ungrouped.map(renderArtifact)}
          {groups.map((group) => (
            <div key={group._key}>
              <SectionHeading id={group.id}>{group.title}</SectionHeading>
              {group.description && (
                <div className="mb-3" style={{ whiteSpace: "pre-line" }}>
                  {group.description}
                </div>
              )}
              <div className="d-flex flex-column gap-4">{group.artifacts.map(renderArtifact)}</div>
            </div>
          ))}
        </Col>
      </Row>
    </div>
  );
}
