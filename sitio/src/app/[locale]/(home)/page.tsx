import { CAROUSEL_PROJECTION, toCarouselSlides, type SanityCarousel } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type PortableTextBlock } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import HomePageContent from "@/src/components/home-page-content";

// Each fixed text section of the home page (see homePage.ts in the Studio), resolved to the active locale.
const section = (field: string) =>
  `"${field}": ${field}{ "heading": ${localized("heading")}, "body": ${localized("body")} }`;

const HOME_QUERY = defineQuery(
  `*[_id == "homePage"][0]{
    ${CAROUSEL_PROJECTION},
    ${section("welcome")},
    ${section("mission")},
    ${section("vision")},
    ${section("about")}
  }`
);

type HomeSection = { heading?: string; body?: PortableTextBlock[] } | null;

type HomePage = {
  carousel?: SanityCarousel;
  welcome?: HomeSection;
  mission?: HomeSection;
  vision?: HomeSection;
  about?: HomeSection;
};

// Renders nothing for a section the client hasn't filled in yet.
function Section({ section }: { section?: HomeSection }) {
  if (!section?.heading && !section?.body) return null;
  return (
    <>
      {/* inline-block shrinks the wrapper to the heading's width, so the dark rule under it ends where the text does.
          The rule is a filled span rather than a border, matching the other pages' heading rules. */}
      {section.heading && (
        <div className="d-inline-block mb-2">
          <h5 className="mb-1">{section.heading.toLocaleUpperCase()}</h5>
          <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
        </div>
      )}
      {section.body && <PortableText value={section.body} />}
    </>
  );
}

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
              <div>
                <Section section={page?.welcome} />
              </div>
              {/* Mission and vision side by side in white boxes; they stack on small screens. */}
              <Row className="g-4">
                {[page?.mission, page?.vision]
                  .filter((section) => section?.heading || section?.body)
                  .map((section, index) => (
                  <Col key={index} xs={12} md={6}>
                    <div className="bg-white h-100 p-3">
                      <Section section={section} />
                    </div>
                  </Col>
                ))}
              </Row>
              <div>
                <Section section={page?.about} />
              </div>
            </Col>
          </Row>
        </div>
      </HomePageContent>
    </div>
  );
}
