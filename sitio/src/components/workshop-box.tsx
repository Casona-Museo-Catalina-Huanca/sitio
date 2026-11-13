"use client";

import { Fragment, useId, useState } from "react";
import { Badge, Collapse } from "react-bootstrap";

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
        <div
          className="fs-5 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 44, height: 44 }}
          aria-hidden="true"
        >
          {number}
        </div>
        {/* Below md the tag sits on its own line under the title; from md up it stays beside the title and a long
            title wraps instead, so every box looks the same at a given screen size. */}
        <div
          className="px-3 py-2 flex-grow-1 d-flex flex-column flex-md-row align-items-start align-items-md-center column-gap-3 row-gap-1"
          style={{ minWidth: 0 }}
        >
          <div className="text-uppercase flex-grow-1" style={{ minWidth: 0 }}>
            {title}
          </div>
          {/* text-bg-* picks dark or light text to contrast with each theme color. */}
          {tag && (
            <Badge bg="" className={`rounded-0 fw-normal flex-shrink-0 text-bg-${tag.color}`}>
              {tag.label}
            </Badge>
          )}
        </div>
        <i className={`bi ${open ? "bi-chevron-up" : "bi-chevron-down"} fs-5 px-3`} aria-hidden="true" />
      </button>
      <Collapse in={open}>
        {/* Collapse animates its single child, so the padding lives on an inner div to keep the animation smooth. */}
        <div id={contentId}>
          {/* Two columns: the widest label sets the first column, so every text starts at the same point. */}
          <div className="px-3 py-2 d-grid column-gap-3 row-gap-1" style={{ gridTemplateColumns: "auto minmax(0, 1fr)" }}>
            {sections.map((section) => (
              <Fragment key={section.label}>
                <div>{section.label}:</div>
                <div style={{ whiteSpace: "pre-line" }}>{section.text}</div>
              </Fragment>
            ))}
          </div>
        </div>
      </Collapse>
    </li>
  );
}
