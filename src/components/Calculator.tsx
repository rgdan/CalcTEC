import { useId } from "react";
import esPlus from "../../public/calculators/es-plus.svg?raw";
import classwizX from "../../public/calculators/classwiz-x.svg?raw";
import classwizCW from "../../public/calculators/classwiz-cw.svg?raw";
import { getKeyLabel } from "../data/calculators";

export type CalculatorFamily = "es-plus" | "classwiz-x" | "classwiz-cw";

export type CalculatorProps = {
  family: CalculatorFamily;
  highlighted?: string[];
  screen?: string;
  compact?: boolean;
  solar?: boolean;
  modelLabel?: string;
};

const artwork = {
  "es-plus": esPlus,
  "classwiz-x": classwizX,
  "classwiz-cw": classwizCW,
};
const escapeXml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character]!,
  );

export function calculatorArtwork(
  {
    family,
    highlighted = [],
    screen,
    solar = false,
    modelLabel,
  }: CalculatorProps,
  instance: string,
) {
  const label =
    modelLabel ??
    `fx-${solar ? "991" : "570"}LA ${family === "es-plus" ? "PLUS" : family === "classwiz-x" ? "X" : "CW"}`;
  const active = new Set(
    highlighted.map((key) => (key.startsWith("key-") ? key : `key-${key}`)),
  );
  // Artwork is repository-owned static SVG; only escaped display text enters its markup.
  let svg = artwork[family].replace(
    /<g id="(key-[^"]+)"/g,
    (match, key: string) =>
      `${match}${active.has(key) ? ' class="highlighted-key"' : ""}`,
  );
  svg = svg.replace(
    /(<g id="(key-(?:mode|menu|on|sin|decimal|log))"[\s\S]*?<text class="key-label"[^>]*>)[^<]*(<\/text>)/g,
    (_, before: string, key: string, after: string) =>
      `${before}${escapeXml(getKeyLabel(key, label))}${after}`,
  );
  if (!label.includes("LA")) {
    svg = svg.replace(/>APAG</g, ">OFF<").replace(/>MODO</g, ">MODE<");
    if (family === "classwiz-cw")
      svg = svg
        .replace(/>CONFIG</g, ">SETTINGS<")
        .replace(/>Arc sen</g, ">sin⁻¹<")
        .replace(/>Arc cos</g, ">cos⁻¹<")
        .replace(/>Arc tan</g, ">tan⁻¹<")
        .replace(/>PreAns</g, "><");
  }
  if (screen !== undefined) {
    const lines = screen
      .split("\n")
      .flatMap((line) => line.match(/.{1,28}/g) ?? []);
    svg = svg.replace(
      /<g id="display-content"[\s\S]*?<\/g>/,
      `<g id="display-content" fill="#263e34" font-family="monospace">${lines
        .slice(0, 3)
        .map(
          (line, index) =>
            `<text x="49" y="${134 + index * 22}" font-size="${line.length > 22 ? 11 : 14}" text-anchor="start">${escapeXml(line)}${index === 2 && lines.length > 3 ? "…" : ""}</text>`,
        )
        .join("")}</g>`,
    );
  }
  if (!solar) svg = svg.replace(/<g id="solar-panel">[\s\S]*?<\/g>/, "");
  if (solar && family === "classwiz-cw")
    svg = svg.replace(
      '<rect x="29" y="94"',
      '<g id="solar-panel"><rect x="163" y="29" width="94" height="40" rx="3" fill="#44332e" stroke="#777"/><path d="M186 30V68M210 30V68M234 30V68" stroke="#241f1c"/></g><rect x="29" y="94"',
    );
  svg = svg.replace(/fx-(991LA PLUS|991LA X|570LA CW)/g, () =>
    escapeXml(label),
  );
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
  return (
    <div
      className={`calculator-illustration${compact ? " calculator-illustration--compact" : ""}`}
      role="img"
      aria-label={`${label}${highlighted.length ? `. Teclas resaltadas: ${highlighted.map((key) => getKeyLabel(key, label)).join(", ")}` : ""}${screen ? `. Pantalla: ${screen}` : ""}`}
      dangerouslySetInnerHTML={{ __html: calculatorArtwork(props, instance) }}
    />
  );
}
