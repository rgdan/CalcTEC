import { lazy, Suspense } from "react";
import { topics, type Guide } from "../data/content";
const MathContent = lazy(() => import("./MathContent"));
export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      className="arrow"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h15m-6-6 6 6-6 6"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function MathBlock({ expression }: { expression: string }) {
  return (
    <Suspense fallback={<p>Cargando notación matemática…</p>}>
      <MathContent expression={expression} />
    </Suspense>
  );
}

export function GuideLinks({ items }: { items: Guide[] }) {
  return (
    <ul className="guide-links" role="list">
      {items.map((guide) => (
        <li key={guide.id}>
          <a href={`#/guia/${guide.id}`}>
            <span>{guide.title}</span>
            <span className="muted">{topics[guide.topic]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
