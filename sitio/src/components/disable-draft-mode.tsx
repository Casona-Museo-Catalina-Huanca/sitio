"use client";

import { useIsPresentationTool } from "next-sanity/hooks";
import { useTranslations } from "next-intl";

// Shown when draft mode is on outside the Studio (e.g. a preview link opened in its own tab),
// so editors can get back to the published site. Hidden inside the Presentation tool.
export default function DisableDraftMode() {
  const t = useTranslations("DraftMode");
  const isPresentationTool = useIsPresentationTool();
  if (isPresentationTool !== false) return null;

  // A plain <a>, not Link: this is an API route, not a page, and a prefetching Link could
  // switch off draft mode just by being on screen.
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/api/draft-mode/disable" className="btn btn-dark rounded-0 position-fixed bottom-0 end-0 m-3">
      {t("exit")}
    </a>
  );
}
