import { CAROUSEL_PROJECTION, toCarouselSlides } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, PortableText } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import HomePageContent from "@/src/components/home-page-content";
import FileLinks from "@/src/components/file-links";
import { SectionHeading } from "@/src/components/headings";
import YoutubeVideo from "@/src/components/youtube-video";
import { shareMetadata } from "@/src/sanity/share";
import { youtubeVideoId } from "@/src/sanity/youtube";

const section = (field: string) =>
  `"${field}": ${field}{ "heading": ${localized("heading")}, "body": ${localized("body")} }`;

const HOME_QUERY = defineQuery(
  `*[_id == "homePage"][0]{
    ${CAROUSEL_PROJECTION},
    ${section("welcome")},
    ${section("mission")},
    ${section("vision")},
    ${section("about")},
    "legendUrl": legend.asset->url,
    "video": video{ "heading": ${localized("heading")}, "body": ${localized("body")}, url }
  }`
);

export function generateMetadata() {
  return shareMetadata({ page: "home" });
}

export default async function Home() {
  const locale = await getLocale();
  const [t, { data: page }] = await Promise.all([
    getTranslations("HomePage"),
    sanityFetch({ query: HOME_QUERY, params: { locale } }) as Promise<{ data: HomePage | null }>,
  ]);

  const slides = toCarouselSlides(page?.carousel);
  const video = page?.video;
  const videoId = youtubeVideoId(video?.url);

  return (
    <div className="text-dark mt-2">
      <HomePageContent slides={slides} alt={t("imageAlt")}>
        <div className="px-4 px-md-5 py-3">
          <Row className="justify-content-center">
            <Col lg={9} xl={7} className="d-flex flex-column gap-4">
              {/* Each section is hidden until the client fills it in. */}
              {(page?.welcome?.heading || page?.welcome?.body) && (
                <div>
                  {page.welcome.heading && <SectionHeading>{page.welcome.heading}</SectionHeading>}
                  {page.welcome.body && <PortableText value={page.welcome.body} />}
                </div>
              )}
              <Row className="g-4">
                {[page?.mission, page?.vision]
                  .filter((section) => section?.heading || section?.body)
                  .map((section, index) => (
                    <Col key={index} xs={12} md={6}>
                      <div className="bg-white h-100 p-3">
                        {section?.heading && <SectionHeading>{section.heading}</SectionHeading>}
                        {section?.body && <PortableText value={section.body} />}
                      </div>
                    </Col>
                  ))}
              </Row>
              {(page?.about?.heading || page?.about?.body || page?.legendUrl) && (
                <div>
                  {page.about?.heading && <SectionHeading>{page.about.heading}</SectionHeading>}
                  {page.about?.body && <PortableText value={page.about.body} />}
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
              {(video?.heading || video?.body || videoId) && (
                <div>
                  {video?.heading && <SectionHeading>{video.heading}</SectionHeading>}
                  {video?.body && <PortableText value={video.body} />}
                  {videoId && (
                    <div className="mt-3">
                      <YoutubeVideo videoId={videoId} title={video?.heading ?? t("video")} />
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
