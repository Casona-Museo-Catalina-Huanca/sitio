import { CAROUSEL_PROJECTION, toCarouselSlides } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import HomePageContent from "@/src/components/home-page-content";
import FileLinks from "@/src/components/file-links";

// Each fixed text section of the home page (see homePage.ts in the Studio), resolved to the active locale.
const section = (field: string) =>
  `"${field}": ${field}{ "heading": ${localized("heading")}, "body": ${localized("body")} }`;

const HOME_QUERY = defineQuery(
  `*[_id == "homePage"][0]{
    ${CAROUSEL_PROJECTION},
    ${section("welcome")},
    ${section("mission")},
    ${section("vision")},
    ${section("about")},
    "legendUrl": legend.asset->url
  }`
);

export default async function Home() {
  const locale = await getLocale();
  const [t, { data: page }] = await Promise.all([
    getTranslations("HomePage"),
    sanityFetch({ query: HOME_QUERY, params: { locale } }) as Promise<{ data: HomePage | null }>,
  ]);

  const slides = toCarouselSlides(page?.carousel);

  return (
    <div className="text-dark mt-2">
      <HomePageContent slides={slides} alt={t("imageAlt")}>
        <div className="px-4 px-md-5 py-3">
          {/* Same centered column as the other pages; the carousel above stays full width. */}
          <Row className="justify-content-center">
            <Col lg={9} xl={7} className="d-flex flex-column gap-4">
              {/* Each section's heading and text are hidden until the client fills them in.
                  inline-block shrinks a heading's wrapper to its width, so the dark rule under it ends where the
                  text does. The rule is a filled span rather than a border, matching the other pages' heading rules. */}
              {(page?.welcome?.heading || page?.welcome?.body) && (
                <div>
                  {page.welcome.heading && (
                    <div className="d-inline-block mb-2">
                      <h5 className="mb-1">{page.welcome.heading.toLocaleUpperCase()}</h5>
                      <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
                    </div>
                  )}
                  {page.welcome.body && <PortableText value={page.welcome.body} />}
                </div>
              )}
              {/* Mission and vision side by side in white boxes; they stack on small screens. */}
              <Row className="g-4">
                {[page?.mission, page?.vision]
                  .filter((section) => section?.heading || section?.body)
                  .map((section, index) => (
                  <Col key={index} xs={12} md={6}>
                    <div className="bg-white h-100 p-3">
                      {section?.heading && (
                        <div className="d-inline-block mb-2">
                          <h5 className="mb-1">{section.heading.toLocaleUpperCase()}</h5>
                          <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
                        </div>
                      )}
                      {section?.body && <PortableText value={section.body} />}
                    </div>
                  </Col>
                ))}
              </Row>
              {(page?.about?.heading || page?.about?.body || page?.legendUrl) && (
                <div>
                  {page.about?.heading && (
                    <div className="d-inline-block mb-2">
                      <h5 className="mb-1">{page.about.heading.toLocaleUpperCase()}</h5>
                      <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
                    </div>
                  )}
                  {page.about?.body && <PortableText value={page.about.body} />}
                  {/* The legend PDF in a white box under the text, styled like the recursos files: name on the left,
                      download/open links on the right. Hidden until the client uploads the file. */}
                  {page.legendUrl && (
                    <div className="bg-white px-3 py-2 mt-3 d-flex align-items-center gap-3">
                      <div className="fs-5 d-flex align-items-center flex-grow-1" style={{ minWidth: 0 }}>
                        <i className="bi bi-file-earmark-text me-2" aria-hidden="true" />
                        {t("legend")}
                      </div>
                      <FileLinks url={page.legendUrl} downloadLabel={t("download")} openLabel={t("open")} />
                    </div>
                  )}
                </div>
              )}
            </Col>
          </Row>
        </div>
      </HomePageContent>
    </div>
  );
}
