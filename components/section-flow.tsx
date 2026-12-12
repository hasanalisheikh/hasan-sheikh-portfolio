import type { ReactNode } from "react";

type SectionFlowProps = {
  href: string;
  label: string;
  children: ReactNode;
};

/** The grid keeps the shortcut pinned only while this section is on screen. */
export function SectionFlow({ href, label, children }: SectionFlowProps) {
  return (
    <div className="section-flow">
      <a href={href} className="section-skip" aria-label={label}>
        <svg aria-hidden="true" viewBox="0 0 24 40" fill="currentColor" shapeRendering="crispEdges">
          <path opacity=".25" d="M10 0h4v3h-4z" />
          <path opacity=".55" d="M10 6h4v5h-4z" />
          <path d="M10 14h4v18h3v-4h4v-4h3v6h-4v4h-4v4h-2v2h-4v-2H8v-4H4v-4H0v-6h3v4h4v4h3z" />
        </svg>
      </a>
      {children}
    </div>
  );
}
