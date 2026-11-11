"use client";

import { useId, useState } from "react";
import { Badge, Collapse } from "react-bootstrap";

// A taller box that opens and closes from its header: the number and title on a bar that is
// white with dark text while closed and dark with light text while open, with the subsections
// on the box's white background below while open.
export default function WorkshopBox({ number, title, tag, sections, defaultOpen = false }: WorkshopBoxProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <li className="bg-white text-dark">
      <button
        type="button"
        className={`w-100 border-0 p-0 d-flex align-items-center text-start ${open ? "bg-dark text-light" : "bg-white text-dark"}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={contentId}
      >
        {/* The number takes the header's colors. */}
        <div
          className="fs-5 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 44, height: 44 }}
          aria-hidden="true"
        >
          {number}
        </div>
        {/* Below md the tag always sits on its own line under the title. From md up it always stays beside the title,
            and a long title wraps instead, so every box looks the same at a given screen size. */}
        <div
          className="px-3 py-2 flex-grow-1 d-flex flex-column flex-md-row align-items-start align-items-md-center column-gap-3 row-gap-1"
          style={{ minWidth: 0 }}
        >
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            {title.toLocaleUpperCase()}
          </div>
          {/* The tag sits at the right, just before the chevron, styled like the noticias tags.
              text-bg-* picks dark or light text to contrast with each theme color. */}
          {tag && (
            <Badge bg="" className={`rounded-0 fw-normal flex-shrink-0 text-bg-${tag.color}`}>
              {tag.label}
            </Badge>
          )}
        </div>
        {/* Same size as the file icons on this page: up while closed, down while open. */}
        <i className={`bi ${open ? "bi-chevron-up" : "bi-chevron-down"} fs-5 px-3`} aria-hidden="true" />
      </button>
      <Collapse in={open}>
        {/* Collapse animates its single child, so the padding lives on an inner div to keep the animation smooth. */}
        <div id={contentId}>
          {/* Subsections run the box's full width below the number; pre-line keeps the line breaks typed in the Studio. */}
          <div className="px-3 py-2 d-flex flex-column gap-1">
            {sections.map((section) => (
              <div key={section.label} style={{ whiteSpace: "pre-line" }}>
                <b>{section.label}:</b> {section.text}
              </div>
            ))}
          </div>
        </div>
      </Collapse>
    </li>
  );
}
