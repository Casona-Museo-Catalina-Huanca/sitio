// The rule is a filled span rather than a border; inline-block makes it end where the heading text does.
export function SectionHeading({ id, className = "", children }: SectionHeadingProps) {
  return (
    <div id={id} className="d-inline-block align-self-start mb-2">
      <h5 className={`text-uppercase mb-2 ${className}`}>{children}</h5>
      <span className="d-block bg-dark" style={{ height: 2 }} aria-hidden="true" />
    </div>
  );
}

export function SubsectionHeading({ children }: SubsectionHeadingProps) {
  return (
    <div className="d-inline-block mb-3">
      <h5 className="text-uppercase mb-2 p-2 bg-dark text-light">{children}</h5>
    </div>
  );
}
