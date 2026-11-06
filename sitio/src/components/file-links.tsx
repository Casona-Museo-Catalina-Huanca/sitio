// Icon-only download/open links for a Sanity file. title shows the label in the browser's own tooltip
// after hovering a moment, and aria-label gives screen readers the same label, since the links have no visible text.
// Sanity's CDN sends a download header when ?dl= is present; the download attribute alone is ignored cross-origin.
export default function FileLinks({ url, downloadLabel, openLabel }: FileLinksProps) {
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
