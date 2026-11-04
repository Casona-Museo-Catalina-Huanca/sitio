import { CAROUSEL_PROJECTION, toCarouselSlides, type SanityCarousel } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, stegaClean, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import PhotoCarousel from "@/src/components/photo-carousel";

// Sorted after projecting, so resources are alphabetical in the active language.
const RECURSOS_QUERY = defineQuery(
  `*[_type == "educationalMaterial" && defined(name[language == "es"][0].value)]{ _id, "name": ${localized("name")}, "description": ${localized("description")}, level, "files": files[]{ _key, "url": asset->url, "filename": asset->originalFilename } } | order(name asc)`
);

const PAGE_QUERY = defineQuery(`*[_id == "resourcesPage"][0]{ ${CAROUSEL_PROJECTION}, "intro": ${localized("intro")} }`);

type ResourcesPage = { carousel?: SanityCarousel; intro?: string };

// Schema level values, in display order; each doubles as its heading key in the RecursosPage messages.
const LEVELS = ["inicial", "primaria", "secundaria"] as const;

type ResourceFile = { _key: string; url: string; filename: string };

// Icon-only links. title shows the label in the browser's own tooltip after hovering a moment,
// and aria-label gives screen readers the same label, since the links have no visible text.
// Sanity's CDN sends a download header when ?dl= is present; the download attribute alone is ignored cross-origin.
function FileLinks({ url, downloadLabel, openLabel }: { url: string; downloadLabel: string; openLabel: string }) {
  return (
    <div className="d-flex gap-3 fs-3 flex-shrink-0">
      <a href={`${url}?dl=`} aria-label={downloadLabel} title={downloadLabel}>
        <i className="bi bi-download" aria-hidden="true" />
      </a>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={openLabel} title={openLabel}>
        <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
      </a>
    </div>
  );
}

export default async function RecursosPage() {
  const locale = await getLocale();
  const [t, { data: recursos }, { data: page }] = await Promise.all([
    getTranslations("RecursosPage"),
    sanityFetch({ query: RECURSOS_QUERY, params: { locale } }) as Promise<{ data: SanityDocument[] }>,
    sanityFetch({ query: PAGE_QUERY, params: { locale } }) as Promise<{ data: ResourcesPage | null }>,
  ]);
  const slides = toCarouselSlides(page?.carousel);

  return (
    <div className="text-dark mt-2">
      {/* Full-width carousel above the content column, as on the home page. */}
      {slides.length > 0 && <PhotoCarousel slides={slides} alt={t("imageAlt")} />}
      <div className="px-4 px-md-5 py-3">
        {/* Same centered column as the noticias page, so the boxes don't stretch across wide screens. */}
        <Row className="justify-content-center">
          <Col lg={9} xl={7} className="d-flex flex-column gap-4">
            {page?.intro && <div>{page.intro}</div>}
            {LEVELS.map((level) => (
              <div key={level}>
                {/* Heading with a dark rule underneath; inline-block makes the rule end where the heading text does.
                    The rule is a filled span rather than a border, matching the month rules on noticias. */}
                <div className="d-inline-block mb-3">
                  <h5 className="mb-2">{t(level)}</h5>
                  <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
                </div>
                <div className="d-flex flex-column gap-3">
                  {recursos
                    // level carries invisible edit markers in draft mode, so clean it before comparing.
                    .filter((recurso) => stegaClean(recurso.level) === level)
                    .map((recurso) => {
                      const files = (recurso.files ?? []) as ResourceFile[];
                      return (
                        // Text on the left; with a single file, its links sit on the right, centered on the box's height.
                        <div key={recurso._id} className="bg-white text-dark px-3 py-2 d-flex align-items-center gap-3">
                          <div className="flex-grow-1" style={{ minWidth: 0 }}>
                            <div className="fs-5 d-flex align-items-center">
                              <i className="bi bi-file-earmark-text me-2" aria-hidden="true" />
                              {recurso.name}
                            </div>
                            {recurso.description && (
                              <div className="mt-1">{recurso.description}</div>
                            )}
                            {/* With several files, each gets its own row of links under the name and description. */}
                            {files.length > 1 && (
                              <div className="d-flex flex-column gap-1 mt-1">
                                {files.map((file) => (
                                  <div key={file._key} className="d-flex justify-content-between align-items-center gap-3">
                                    <div>{file.filename}</div>
                                    <FileLinks url={file.url} downloadLabel={t("download")} openLabel={t("open")} />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          {files.length === 1 && (
                            <FileLinks url={files[0].url} downloadLabel={t("download")} openLabel={t("open")} />
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </Col>
        </Row>
      </div>
    </div>
  );
}
