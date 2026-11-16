import { defineQuery, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import { Image } from "next-sanity/image";
import { Link } from "@/src/i18n/navigation";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { BOX_IMAGE_PROJECTION, slugify, toBoxImage } from "@/src/sanity/exhibitions";
import { shareMetadata } from "@/src/sanity/share";

// The artifact filters run on the references before dereferencing: a filter after `artifacts[]->` would run on each
// artifact separately and leave nulls. The count uses the exhibition page's filter, so it counts the artifacts that
// page shows; exhibitions without such artifacts are left out. Sorted after projecting: most artifacts first, ties
// alphabetical by Spanish title.
const EXHIBITIONS_QUERY = defineQuery(
  `*[_type == "exhibition" && defined(title[language == "es"][0].value) && count(artifacts[defined(@->title[language == "es"][0].value)]) > 0]{ _id, "title": ${localized("title")}, "spanishTitle": title[language == "es"][0].value, "artifactCount": count(artifacts[defined(@->title[language == "es"][0].value)]), "coverImage": coverImage${BOX_IMAGE_PROJECTION}, "artifactImage": artifacts[defined(@->images[0].asset)][0]->images[0]${BOX_IMAGE_PROJECTION} } | order(artifactCount desc, spanishTitle asc)`
);

export function generateMetadata() {
  return shareMetadata({ page: "exhibitions" });
}

export default async function ExhibicionesPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("ExhibicionesPage")]);
  const { data: exhibitions } = (await sanityFetch({ query: EXHIBITIONS_QUERY, params: { locale } })) as {
    data: ExhibitionListItem[];
  };

  const items = exhibitions.map((exhibition) => ({
    ...exhibition,
    slug: slugify(stegaClean(exhibition.spanishTitle)),
  }));

  return (
    <div className="px-4 px-md-5 py-3">
      <Row className="justify-content-center">
        <Col lg={9} xl={7} className="d-flex flex-column gap-4">
          {items.map((item) => {
            const image = toBoxImage(item.coverImage) ?? toBoxImage(item.artifactImage);
            return (
              <Link
                key={item._id}
                href={`/exhibiciones/${item.slug}`}
                className="d-block position-relative text-decoration-none"
              >
                {image && (
                  <Image
                    src={image.src}
                    alt=""
                    width={image.width}
                    height={image.height}
                    sizes="(max-width: 992px) 100vw, 900px"
                    placeholder={image.blurDataURL ? "blur" : "empty"}
                    blurDataURL={image.blurDataURL}
                    className="d-block w-100 h-auto"
                  />
                )}
                {image && (
                  <div
                    className="exhibition-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 text-light text-uppercase fs-3"
                    aria-hidden="true"
                  >
                    {t("discover")}
                  </div>
                )}
                <div
                  className={`${image ? "position-absolute top-0 start-0" : "d-inline-block"} bg-dark text-light text-uppercase p-2`}
                >
                  {item.title}
                </div>
              </Link>
            );
          })}
          <div className="bg-white text-dark px-3 py-2">
            <i className={`bi bi-camera-fill me-2`} aria-hidden="true" />
            {t("photographerCredit")}
          </div>
        </Col>
      </Row>
    </div>
  );
}
