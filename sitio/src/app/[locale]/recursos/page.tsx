import { sanityFetch } from "@/src/sanity/live";
import { localized } from "@/src/sanity/localized";
import { defineQuery, stegaClean, type SanityDocument } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";

// Sorted after projecting, so resources are alphabetical in the active language.
const RECURSOS_QUERY = defineQuery(
  `*[_type == "educationalMaterial" && defined(name[language == "es"][0].value)]{ _id, "name": ${localized("name")}, "description": ${localized("description")}, level, "files": files[]{ _key, "url": asset->url, "filename": asset->originalFilename } } | order(name asc)`
);

const PAGE_QUERY = defineQuery(`*[_id == "resourcesPage"][0]{ "intro": ${localized("intro")} }`);

// Schema level values, in display order; each doubles as its heading key in the RecursosPage messages.
const LEVELS = ["inicial", "primaria", "secundaria"] as const;

type ResourceFile = { _key: string; url: string; filename: string };

// Sanity's CDN sends a download header when ?dl= is present; the download attribute alone is ignored cross-origin.
function DownloadLink({ url, label }: { url: string; label: string }) {
  return (
    <a href={`${url}?dl=`} className="d-inline-flex align-items-center">
      <i className="bi bi-download me-2" aria-hidden="true" />
      {label}
    </a>
  );
}

export default async function RecursosPage() {
  const locale = await getLocale();
  const [t, { data: recursos }, { data: page }] = await Promise.all([
    getTranslations("RecursosPage"),
    sanityFetch({ query: RECURSOS_QUERY, params: { locale } }) as Promise<{ data: SanityDocument[] }>,
    sanityFetch({ query: PAGE_QUERY, params: { locale } }) as Promise<{ data: { intro?: string } | null }>,
  ]);

  return (
    <div className="d-flex flex-column gap-4 px-4 px-md-5 py-3">
      <div>
        <h5>{t("heading")}</h5>
        {page?.intro && <div>{page.intro}</div>}
      </div>
      {LEVELS.map((level) => (
        <div key={level}>
          <h5>{t(level)}</h5>
          <div className="d-flex flex-column gap-3">
            {recursos
              // level carries invisible edit markers in draft mode, so clean it before comparing.
              .filter((recurso) => stegaClean(recurso.level) === level)
              .map((recurso) => {
                const files = (recurso.files ?? []) as ResourceFile[];
                return (
                  <div key={recurso._id}>
                    {files.length === 1 ? (
                      <DownloadLink url={files[0].url} label={recurso.name} />
                    ) : (
                      <>
                        <div>{recurso.name}</div>
                        <div className="d-flex flex-column gap-1 ps-3">
                          {files.map((file) => (
                            <DownloadLink key={file._key} url={file.url} label={file.filename} />
                          ))}
                        </div>
                      </>
                    )}
                    {recurso.description && (
                      <div>{recurso.description}</div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
