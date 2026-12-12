import { useEffect, useId, useRef, useState } from "react";
import { Calculator, type CalculatorProps } from "./Calculator";
import { mountCalculatorScene } from "./calculator3d/scene";

export default function Calculator3D(props: CalculatorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const { family, modelLabel, screen, highlighted = [] } = props;
  const mathSignature = JSON.stringify(props.screenMath);
  const keySignature = highlighted.join("|");

  useEffect(() => {
    if (!hostRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const fallback = fallbackRef.current;
    if (!host || !fallback || reduced || !activated) return;
    return mountCalculatorScene(host, fallback, props, id);
  }, [
    family,
    modelLabel,
    screen,
    mathSignature,
    keySignature,
    props.view,
    reduced,
    activated,
  ]);

  return (
    <div
      ref={hostRef}
      className="calculator-3d"
      role="img"
      aria-label={`${modelLabel ?? family}${screen ? `. Pantalla: ${screen}` : ""}`}
    >
      <div
        ref={fallbackRef}
        className="calculator-3d-fallback"
        aria-hidden="true"
      >
        <Calculator {...props} />
      </div>
    </div>
  );
}
