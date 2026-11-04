import { CAROUSEL_PROJECTION, toCarouselSlides, type SanityCarousel } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText, type PortableTextBlock } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import HomePageContent from "@/src/components/home-page-content";

const HOME_QUERY = defineQuery(
  `*[_id == "homePage"][0]{
    ${CAROUSEL_PROJECTION},
    "sections": sections[]{ _key, "heading": ${localized("heading")}, "body": ${localized("body")} }
  }`
);

type HomePage = {
  carousel?: SanityCarousel;
  sections?: { _key: string; heading: string; body: PortableTextBlock[] }[];
};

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
              {page?.sections?.map((section) => (
                <div key={section._key}>
                  <h5>{section.heading.toLocaleUpperCase()}</h5>
                  <PortableText value={section.body} />
                </div>
              ))}
            </Col>
          </Row>
        </div>
      </HomePageContent>
    </div>
  );
}
