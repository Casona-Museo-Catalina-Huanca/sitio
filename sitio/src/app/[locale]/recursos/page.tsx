import { CAROUSEL_PROJECTION, toCarouselSlides } from "@/src/sanity/carousel";
import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import { Col, Row } from "react-bootstrap";
import PhotoCarousel from "@/src/components/photo-carousel";
import FileLinks from "@/src/components/file-links";
import WorkshopBox from "@/src/components/workshop-box";

const PAGE_QUERY = defineQuery(
  `*[_id == "resourcesPage"][0]{ ${CAROUSEL_PROJECTION}, "workshopsIntro": ${localized("workshopsIntro")}, floriachaVideo, "floriachaDescription": ${localized("floriachaDescription")}, "intro": ${localized("intro")} }`
);
const LEVELS = ["inicial", "primaria", "secundaria"] as const;

// Fetch educational materials filtered by level and locale, ordered by name.
const RECURSOS_QUERY = defineQuery(
  `*[_type == "educationalMaterial" && defined(name[language == "es"][0].value) && level in $levels]{ _id, "name": ${localized("name")}, "description": ${localized("description")}, level, "files": files[]{ _key, "url": asset->url, "filename": asset->originalFilename } } | order(name asc)`
);
// Workshop documents, oldest first, which is their order within each category group. Workshops with no Spanish name are left out.
const WORKSHOPS_QUERY = defineQuery(
  `*[_type == "workshop" && defined(title[language == "es"][0].value)] | order(_createdAt asc){ _id, "title": ${localized("title")}, category, duration, "audience": ${localized("audience")}, "mediation": ${localized("mediation")}, "activity": ${localized("activity")}, "result": ${localized("result")} }`
);
// The workshop category values set in the Studio, each with its tag's theme color (from globals.scss).
// Each value doubles as its tag label key in the RecursosPage messages, and this order is the order the groups show in.
const WORKSHOP_CATEGORY_COLORS = {
  arte: "danger",
  plantas: "success",
  vestimenta: "primary2",
  arquitectura: "warning",
  objetos: "info",
} as const;
type WorkshopCategory = keyof typeof WORKSHOP_CATEGORY_COLORS;
// Each section's anchor id, and the jump-to box's links in page order, each labeled with its message key under
// jumpLinks (not capitalized like the headings). Add a section here when it gets its own heading on the page.
const WORKSHOPS_SECTION_ID = "talleres";
const FLORIACHA_SECTION_ID = "floriacha-y-santucha";
const MATERIALS_SECTION_ID = "recursos-descargables";
const JUMP_SECTIONS = [
  { id: WORKSHOPS_SECTION_ID, labelKey: "jumpLinks.workshops" },
  { id: FLORIACHA_SECTION_ID, labelKey: "jumpLinks.floriacha" },
  { id: MATERIALS_SECTION_ID, labelKey: "jumpLinks.materials" },
] as const;

const WORKSHOP_CATEGORIES = Object.keys(WORKSHOP_CATEGORY_COLORS) as WorkshopCategory[];

// The video id from a YouTube link (youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/… or /embed/…), or undefined.
function youtubeVideoId(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^(www\.|m\.)/, "");
    if (host === "youtu.be") return parsed.pathname.slice(1) || undefined;
    if (host !== "youtube.com") return undefined;
    return parsed.searchParams.get("v") ?? parsed.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  } catch {
    return undefined;
  }
}

// A workshop's category, or undefined if it has none or one this page doesn't know.
// category carries invisible edit markers in draft mode, so clean it before looking it up.
function workshopCategory(workshop: Workshop): WorkshopCategory | undefined {
  const cleanCategory = stegaClean(workshop.category);
  return cleanCategory && cleanCategory in WORKSHOP_CATEGORY_COLORS ? (cleanCategory as WorkshopCategory) : undefined;
}

// Groups the workshops by category, in WORKSHOP_CATEGORIES order, keeping them oldest first within each group.
// Workshops without a known category go last.
function groupWorkshops(workshops: Workshop[]): Workshop[] {
  const rank = (workshop: Workshop) => {
    const category = workshopCategory(workshop);
    return category ? WORKSHOP_CATEGORIES.indexOf(category) : WORKSHOP_CATEGORIES.length;
  };
  // sort is stable, so the query's oldest-first order holds within each category.
  return [...workshops].sort((a, b) => rank(a) - rank(b));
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
  // The link carries invisible edit markers in draft mode, so clean it before reading the video id.
  const floriachaVideoId = youtubeVideoId(stegaClean(page?.floriachaVideo));
  // The Floriacha y Santucha section, and its jump-to link, only show once it has a video or a description.
  const showFloriacha = Boolean(floriachaVideoId || page?.floriachaDescription);
  const jumpSections = JUMP_SECTIONS.filter((section) => section.id !== FLORIACHA_SECTION_ID || showFloriacha);

  return (
    <div className="text-dark mt-2">
      {/* Full-width carousel above the content column, as on the home page. */}
      {slides.length > 0 && <PhotoCarousel slides={slides} alt={t("imageAlt")} />}
      {/* position-relative anchors the jump-to box to this area's top right corner. */}
      <div className="px-4 px-md-5 py-3 position-relative">
        {/* Jump-to box, on extra-wide screens only, where there's room beside the main column.
            The outer layer runs this area's full height, so the sticky box inside stays in view while scrolling. */}
        <nav className="d-none d-xl-block position-absolute top-0 end-0 h-100 pt-3 pe-5" aria-label={t("jumpTo")}>
          <div className="position-sticky bg-white text-dark px-3 py-2" style={{ top: 16, width: 200 }}>
            {/* Same heading with a dark rule underneath as the section headings. */}
            <div className="d-inline-block mb-2">
              <h5 className="mb-2">{t("jumpTo")}</h5>
              <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
            </div>
            <div className="d-flex flex-column gap-1">
              {jumpSections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="link-dark text-decoration-none">
                  {t(section.labelKey)}
                </a>
              ))}
            </div>
          </div>
        </nav>
        {/* Same centered column as the noticias page, so the boxes don't stretch across wide screens. */}
        <Row className="justify-content-center">
          <Col lg={9} xl={7} className="d-flex flex-column gap-4 mb-4">
            {/* Same heading with a dark rule underneath as the grade levels below. */}
            <div id={WORKSHOPS_SECTION_ID} className="d-inline-block align-self-start">
              <h5 className="mb-2">{t("workshopsHeading")}</h5>
              <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
            </div>
            {page?.workshopsIntro && <div>{page.workshopsIntro}</div>}
            <ol className="list-unstyled d-flex flex-column gap-3 mb-0">
              {groupWorkshops(workshops ?? []).map((workshop, index) => {
                // Subsections in display order, each with its label; empty ones are left out.
                const sections = [
                  // Stored as a number of minutes; the message adds the word "minutos" in each language.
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
                // Numbered in display order. The first taller starts open, so visitors see that the boxes open.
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
              {/* Same heading with a dark rule underneath as Talleres above. */}
              <div id={FLORIACHA_SECTION_ID} className="d-inline-block align-self-start">
                <h5 className="mb-2">{t("floriachaHeading")}</h5>
                <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
              </div>
              {/* The video fills the column at 16:9 and waits for a click to play (no autoplay).
                  It uses youtube.com rather than youtube-nocookie.com, whose player stayed black in some browsers.
                  rel=0 keeps the suggestions shown after the video to the museum's own channel. */}
              {floriachaVideoId && (
                <div className="ratio ratio-16x9">
                  <iframe
                    src={`https://www.youtube.com/embed/${encodeURIComponent(floriachaVideoId)}?rel=0`}
                    title={t("jumpLinks.floriacha")}
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              )}
              {page?.floriachaDescription && <div>{page.floriachaDescription}</div>}
            </Col>
          </Row>
        )}
        <Row className="justify-content-center">
          <Col lg={9} xl={7} className="d-flex flex-column gap-4">
            {/* Same heading with a dark rule underneath as Talleres above. */}
            <div id={MATERIALS_SECTION_ID} className="d-inline-block align-self-start">
              <h5 className="mb-2">{t("materialsHeading")}</h5>
              <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
            </div>
            {page?.intro && <div>{page.intro}</div>}
            {LEVELS.map((level) => (
              <div key={level}>
                <div className="d-inline-block mb-3">
                  <h5 className="mb-2 p-2 bg-dark text-light">{t(level)}</h5>
                </div>
                <div className="d-flex flex-column gap-3">
                  {(recursos ?? [])
                    // level carries invisible edit markers in draft mode, so clean it before comparing.
                    .filter((recurso) => stegaClean(recurso.level) === level)
                    .map((recurso) => {
                      const files = recurso.files ?? [];
                      return (
                        // Text on the left; with a single file, its links sit on the right, at the top when there's a
                        // description so they stay beside the name, otherwise centered on the box's height.
                        <div
                          key={recurso._id}
                          className={`bg-white text-dark px-3 py-2 d-flex gap-3 ${recurso.description ? "align-items-start" : "align-items-center"}`}
                        >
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
