const LINE_CLASS = 'fill-none stroke-pitch-line';
const SVG_CLASS = 'pointer-events-none absolute inset-0 h-full w-full';
const LINE_WIDTH = 0.35;

function PitchLines() {
  return (
    <>
      <svg
        aria-hidden="true"
        className={`${SVG_CLASS} md:hidden`}
        viewBox="0 0 68 112"
        preserveAspectRatio="none"
      >
        <g className={LINE_CLASS} strokeWidth={LINE_WIDTH}>
          <path d="M1 1h66v110H1zM1 56h66M14 1v15h40V1M24 1v6h20V1M14 111V96h40v15M24 111v-6h20v6" />
          <circle cx="34" cy="56" r="9" />
        </g>
      </svg>
      <svg
        aria-hidden="true"
        className={`${SVG_CLASS} hidden md:block`}
        viewBox="0 0 120 60"
        preserveAspectRatio="none"
      >
        <g className={LINE_CLASS} strokeWidth={LINE_WIDTH}>
          <path d="M1 1h118v58H1zM60 1v58M1 13h16v34H1M1 22h6v16H1M119 13h-16v34h16M119 22h-6v16h6" />
          <circle cx="60" cy="30" r="8.5" />
        </g>
      </svg>
    </>
  );
}

export { PitchLines };
