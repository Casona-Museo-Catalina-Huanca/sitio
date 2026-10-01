import { client } from "@/src/sanity/client";
import { defineQuery, type SanityDocument } from "next-sanity";
import { getTranslations } from "next-intl/server";

const RECURSOS_QUERY = defineQuery(
  `*[_type == "educationalMaterial" && defined(name)] | order(name asc){ _id, name, description, level, "files": files[]{ _key, "url": asset->url, "filename": asset->originalFilename } }`
);

const options = { next: { revalidate: 30 } };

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
  const t = await getTranslations("RecursosPage");
  const recursos = await client.fetch<SanityDocument[]>(RECURSOS_QUERY, {}, options);

  return (
    <div className="d-flex flex-column gap-4 p-3">
      <div>
        <h5>{t("heading")}</h5>
        <div>{t("description")}</div>
      </div>
      {LEVELS.map((level) => (
        <div key={level}>
          <h5>{t(level)}</h5>
          <div className="d-flex flex-column gap-3">
            {recursos
              .filter((recurso) => recurso.level === level)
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
