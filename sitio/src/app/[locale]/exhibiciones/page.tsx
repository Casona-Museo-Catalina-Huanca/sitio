import { defineQuery, stegaClean } from "next-sanity";
import { getLocale } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import ImageTextBox from "@/src/components/image-text-box";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { BOX_IMAGE_PROJECTION, slugify, toBoxImage } from "@/src/sanity/exhibitions";

// Each exhibition's photo is its cover image, or else the first of its artifacts that has an image.
// The filter runs on the references (@-> looks up each artifact) before dereferencing: a filter after
// `artifacts[]->` would run on each artifact separately and leave nulls instead of dropping them.
// Sorted after projecting, so exhibitions are alphabetical in the active language.
const EXHIBITIONS_QUERY = defineQuery(
  `*[_type == "exhibition" && defined(title[language == "es"][0].value)]{ _id, "title": ${localized("title")}, "spanishTitle": title[language == "es"][0].value, "description": ${localized("description")}, "coverImage": coverImage${BOX_IMAGE_PROJECTION}, "artifactImage": artifacts[defined(@->image.asset)][0]->image${BOX_IMAGE_PROJECTION} } | order(title asc)`
);

export default async function ExhibicionesPage() {
  const locale = await getLocale();
  const { data: exhibitions } = (await sanityFetch({ query: EXHIBITIONS_QUERY, params: { locale } })) as {
    data: ExhibitionListItem[];
  };

  return (
    <div className="px-4 px-md-5 py-3">
      {/* Same centered column as the noticias page, so the boxes don't stretch across wide screens. */}
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          {exhibitions.map((exhibition) => (
            <ImageTextBox
              key={exhibition._id}
              title={exhibition.title}
              description={exhibition.description}
              image={toBoxImage(exhibition.coverImage) ?? toBoxImage(exhibition.artifactImage)}
              // The title carries invisible edit markers in draft mode, so clean it before building the URL.
              href={`/exhibiciones/${slugify(stegaClean(exhibition.spanishTitle))}`}
            />
          ))}
        </Col>
      </Row>
    </div>
  );
}
