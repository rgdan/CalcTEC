import { useId } from "react";
import { calculatorModels } from "./calculator-models";
import { getKeyLabel, type ScreenMath } from "../data/calculators";
import { screenMarkup } from "./calculator-screen";

export type CalculatorFamily = "es-plus" | "classwiz-x" | "classwiz-cw";

export type CalculatorProps = {
  family: CalculatorFamily;
  highlighted?: string[];
  screen?: string;
  screenMath?: ScreenMath;
  compact?: boolean;
  view?: "screen";
  modelLabel?: string;
};

export function calculatorArtwork(
  { family, highlighted = [], screen, screenMath }: CalculatorProps,
  instance: string,
) {
  const active = new Set(
    highlighted.map((key) => (key.startsWith("key-") ? key : `key-${key}`)),
  );
  // Artwork is repository-owned static SVG; only escaped display text enters its markup.
  let svg = calculatorModels[family].artwork.replace(
    /<g id="(key-[^"]+)"/g,
    (match, key: string) =>
      `${match}${active.has(key) ? ' class="highlighted-key"' : ""}`,
  );
  if (screen !== undefined || screenMath) {
    svg = svg.replace(
      /<g id="display-content"[\s\S]*?<\/g>/,
      screenMarkup(screen, screenMath, family),
    );
  }

  svg = svg
    .replace(/id="([^"]+)"/g, (_, id: string) => `id="${instance}-${id}"`)
    .replace(/url\(#([^)]*)\)/g, (_, id: string) => `url(#${instance}-${id})`);
  svg = svg.replace(
    "<svg ",
    `<svg id="${instance}-calculator" aria-hidden="true" focusable="false" `,
  );
  svg = svg.replace(
    "</defs>",
    `</defs><style>#${instance}-calculator .highlighted-key .key-cap{fill:#f2c14b;stroke:#9a4d00;stroke-width:3}#${instance}-calculator .highlighted-key .key-label{fill:#171c22;font-weight:700}</style>`,
  );
  return svg;
}

export function Calculator(props: CalculatorProps) {
  const instance = useId().replace(/:/g, "");
  const { modelLabel, family, highlighted = [], screen, compact } = props;
  const label = modelLabel ?? family;
  const markup = calculatorArtwork(props, instance).replace(
    /viewBox="0 0 300 640"/,
    props.view === "screen"
      ? 'viewBox="7.5 80 285 136"'
      : 'viewBox="0 0 300 640"',
  );
  return (
    <div
      className={`calculator-illustration${compact ? " calculator-illustration--compact" : ""}`}
      role="img"
      aria-label={`${label}${highlighted.length ? `. Teclas resaltadas: ${highlighted.map((key) => getKeyLabel(key, label)).join(", ")}` : ""}${screen ? `. Pantalla: ${screen}` : ""}`}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
