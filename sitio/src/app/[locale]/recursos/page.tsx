import { CAROUSEL_PROJECTION, toCarouselSlides } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import PhotoCarousel from "@/src/components/photo-carousel";
import FileLinks from "@/src/components/file-links";
import SectionHeading from "@/src/components/section-heading";
import WorkshopBox from "@/src/components/workshop-box";

const PAGE_QUERY = defineQuery(
  `*[_id == "resourcesPage"][0]{ ${CAROUSEL_PROJECTION}, "workshopsIntro": ${localized("workshopsIntro")}, floriachaVideo, "floriachaDescription": ${localized("floriachaDescription")}, "intro": ${localized("intro")} }`
);
const LEVELS = ["inicial", "primaria", "secundaria"] as const;

const RECURSOS_QUERY = defineQuery(
  `*[_type == "educationalMaterial" && defined(name[language == "es"][0].value) && level in $levels]{ _id, "name": ${localized("name")}, "description": ${localized("description")}, level, "files": files[]{ _key, "url": asset->url, "filename": asset->originalFilename } } | order(name asc)`
);
// Oldest first, which is their order within each category group.
const WORKSHOPS_QUERY = defineQuery(
  `*[_type == "workshop" && defined(title[language == "es"][0].value)] | order(_createdAt asc){ _id, "title": ${localized("title")}, category, duration, "audience": ${localized("audience")}, "mediation": ${localized("mediation")}, "activity": ${localized("activity")}, "result": ${localized("result")} }`
);
// The Studio's category values with their tag's theme color. Each value is also its label key under
// workshop.categories, and this order is the order the groups show in.
const WORKSHOP_CATEGORY_COLORS = {
  arte: "danger",
  plantas: "success",
  vestimenta: "primary2",
  arquitectura: "warning",
  objetos: "info",
} as const;
type WorkshopCategory = keyof typeof WORKSHOP_CATEGORY_COLORS;
const WORKSHOP_CATEGORIES = Object.keys(WORKSHOP_CATEGORY_COLORS) as WorkshopCategory[];

const WORKSHOPS_SECTION_ID = "talleres";
const FLORIACHA_SECTION_ID = "floriacha-y-santucha";
const MATERIALS_SECTION_ID = "recursos-descargables";
const JUMP_SECTIONS = [
  { id: WORKSHOPS_SECTION_ID, labelKey: "jumpLinks.workshops" },
  { id: FLORIACHA_SECTION_ID, labelKey: "jumpLinks.floriacha" },
  { id: MATERIALS_SECTION_ID, labelKey: "jumpLinks.materials" },
] as const;

// undefined for a missing or unknown category. stegaClean: category carries edit markers in draft mode.
function workshopCategory(workshop: Workshop): WorkshopCategory | undefined {
  const category = stegaClean(workshop.category);
  return category && category in WORKSHOP_CATEGORY_COLORS ? (category as WorkshopCategory) : undefined;
}

export default async function RecursosPage() {
  const locale = await getLocale();
  const [t, { data: page }, { data: workshops }, { data: recursos }] = await Promise.all([
    getTranslations("RecursosPage"),
    sanityFetch({ query: PAGE_QUERY, params: { locale } }) as Promise<{ data: ResourcesPage | null }>,
    sanityFetch({ query: WORKSHOPS_QUERY, params: { locale } }) as Promise<{ data: Workshop[] | null }>,
    sanityFetch({ query: RECURSOS_QUERY, params: { locale, levels: LEVELS } }) as Promise<{ data: EducationalMaterial[] | null }>,
  ]);
  const slides = toCarouselSlides(page?.carousel);

  // Accepts youtube.com/watch?v=…, youtu.be/…, and youtube.com/shorts/…, /embed/… or /live/… links.
  let floriachaVideoId: string | undefined;
  const floriachaVideo = stegaClean(page?.floriachaVideo);
  if (floriachaVideo) {
    try {
      const url = new URL(floriachaVideo);
      const host = url.hostname.replace(/^(www\.|m\.)/, "");
      if (host === "youtu.be") {
        floriachaVideoId = url.pathname.slice(1) || undefined;
      } else if (host === "youtube.com") {
        floriachaVideoId = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
      }
    } catch {
      // Not a valid URL: the section shows without a video.
    }
  }
  const showFloriacha = Boolean(floriachaVideoId || page?.floriachaDescription);
  const jumpSections = JUMP_SECTIONS.filter((section) => section.id !== FLORIACHA_SECTION_ID || showFloriacha);

  const categoryRank = (workshop: Workshop) => {
    const category = workshopCategory(workshop);
    return category ? WORKSHOP_CATEGORIES.indexOf(category) : WORKSHOP_CATEGORIES.length;
  };
  // sort is stable, so the query's oldest-first order holds within each category.
  const sortedWorkshops = [...(workshops ?? [])].sort((a, b) => categoryRank(a) - categoryRank(b));

  return (
    <div className="text-dark mt-2">
      {slides.length > 0 && <PhotoCarousel slides={slides} alt={t("imageAlt")} />}
      <div className="px-4 px-md-5 py-3 position-relative">
        {/* The outer layer runs this area's full height, so the sticky box inside stays in view while scrolling. */}
        <nav className="d-none d-xl-block position-absolute top-0 end-0 h-100 pt-3 pe-5" aria-label={t("jumpTo")}>
          <div className="position-sticky bg-white text-dark px-3 py-2" style={{ top: 16, width: 200 }}>
            <SectionHeading>{t("jumpTo")}</SectionHeading>
            <div className="d-flex flex-column gap-1">
              {jumpSections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="link-dark text-decoration-none">
                  {t(section.labelKey)}
                </a>
              ))}
            </div>
          </div>
        </nav>
        <Row className="justify-content-center">
          <Col lg={9} xl={7} className="d-flex flex-column gap-4 mb-4">
            <SectionHeading id={WORKSHOPS_SECTION_ID}>{t("workshopsHeading")}</SectionHeading>
            {page?.workshopsIntro && <div>{page.workshopsIntro}</div>}
            <ol className="list-unstyled d-flex flex-column gap-3 mb-0">
              {sortedWorkshops.map((workshop, index) => {
                const sections = [
                  {
                    label: t("workshop.duration"),
                    text: workshop.duration ? t("workshop.minutes", { count: workshop.duration }) : undefined,
                  },
                  { label: t("workshop.audience"), text: workshop.audience },
                  { label: t("workshop.mediation"), text: workshop.mediation },
                  { label: t("workshop.activity"), text: workshop.activity },
                  { label: t("workshop.result"), text: workshop.result },
                ].filter((section): section is { label: string; text: string } => Boolean(section.text));
                const category = workshopCategory(workshop);
                // The first starts open, so visitors see that the boxes open.
                return (
                  <WorkshopBox
                    key={workshop._id}
                    number={index + 1}
                    title={workshop.title}
                    tag={category && { label: t(`workshop.categories.${category}`), color: WORKSHOP_CATEGORY_COLORS[category] }}
                    sections={sections}
                    defaultOpen={index === 0}
                  />
                );
              })}
            </ol>
          </Col>
        </Row>
        {showFloriacha && (
          <Row className="justify-content-center">
            <Col lg={9} xl={7} className="d-flex flex-column gap-4 mb-4">
              <SectionHeading id={FLORIACHA_SECTION_ID}>{t("floriachaHeading")}</SectionHeading>
              {/* youtube.com rather than youtube-nocookie.com, whose player stayed black in some browsers.
                  rel=0 keeps the suggestions after the video to the museum's own channel. */}
              {floriachaVideoId && (
                <div className="ratio ratio-16x9">
                  <iframe
                    src={`https://www.youtube.com/embed/${encodeURIComponent(floriachaVideoId)}?rel=0`}
                    title={t("jumpLinks.floriacha")}
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="border-0"
                  />
                </div>
              )}
              {page?.floriachaDescription && <div>{page.floriachaDescription}</div>}
            </Col>
          </Row>
        )}
        <Row className="justify-content-center">
          <Col lg={9} xl={7} className="d-flex flex-column gap-4">
            <SectionHeading id={MATERIALS_SECTION_ID}>{t("materialsHeading")}</SectionHeading>
            {page?.intro && <div>{page.intro}</div>}
            {LEVELS.map((level) => (
              <div key={level}>
                <div className="d-inline-block mb-3">
                  <h5 className="text-uppercase mb-2 p-2 bg-dark text-light">{t(level)}</h5>
                </div>
                <div className="d-flex flex-column gap-3">
                  {(recursos ?? [])
                    // stegaClean: level carries edit markers in draft mode.
                    .filter((recurso) => stegaClean(recurso.level) === level)
                    .map((recurso) => {
                      const files = recurso.files ?? [];
                      return (
                        // A single file's links sit on the right: at the top beside the name when there's a
                        // description, otherwise centered on the box's height.
                        <div
                          key={recurso._id}
                          className={`bg-white text-dark px-3 py-2 d-flex gap-3 ${recurso.description ? "align-items-start" : "align-items-center"}`}
                        >
                          <div className="flex-grow-1" style={{ minWidth: 0 }}>
                            <div className="fs-5 d-flex align-items-center">
                              <i className="bi bi-file-earmark-text me-2" aria-hidden="true" />
                              {recurso.name}
                            </div>
                            {recurso.description && <div className="mt-1">{recurso.description}</div>}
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
