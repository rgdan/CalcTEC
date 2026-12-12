import { useId } from "react";
import esPlus from "../../public/calculators/es-plus.svg?raw";
import classwizX from "../../public/calculators/classwiz-x.svg?raw";
import classwizCW from "../../public/calculators/classwiz-cw.svg?raw";
import { getKeyLabel, type ScreenMath } from "../data/calculators";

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
  { family, highlighted = [], screen, screenMath }: CalculatorProps,
  instance: string,
) {
  const active = new Set(
    highlighted.map((key) => (key.startsWith("key-") ? key : `key-${key}`)),
  );
  // Artwork is repository-owned static SVG; only escaped display text enters its markup.
  let svg = artwork[family].replace(
    /<g id="(key-[^"]+)"/g,
    (match, key: string) =>
      `${match}${active.has(key) ? ' class="highlighted-key"' : ""}`,
  );
  if (screen !== undefined) {
    const lines = screen
      .split("\n")
      .flatMap((line) => line.match(/.{1,28}/g) ?? [" "]);
    const numericResult =
      lines.length === 1 && /^[−-]?\d+(?:\.\d+)?$/.test(lines[0]);
    svg = svg.replace(
      /<g id="display-content"[\s\S]*?<\/g>/,
      `<g id="display-content" fill="#263e34" font-family="monospace">${lines
        .slice(0, 5)
        .map(
          (line, index) =>
            `<text x="${numericResult ? 251 : 49}" y="${numericResult ? 176 : 120 + index * 16}" font-size="${numericResult ? 19 : line.length > 22 ? 10 : 14}" text-anchor="${numericResult ? "end" : "start"}">${escapeXml(line)}</text>`,
        )
        .join("")}</g>`,
    );
  }
  if (screenMath) {
    const expression = escapeXml(screenMath.expression);
    const content =
      screenMath.kind === "integral"
        ? `<text x="64" y="167" font-size="48">∫</text><text x="86" y="120" font-size="12">${escapeXml(screenMath.upper)}</text><text x="85" y="184" font-size="12">${escapeXml(screenMath.lower)}</text><text x="105" y="153" font-size="20">${expression} dx</text>`
        : `<text x="54" y="132" font-size="15">d</text><path d="M48 138h28" stroke="#263e34"/><text x="48" y="157" font-size="15">dx</text><text x="83" y="145" font-size="19">(${expression})</text><path d="M182 117v43" stroke="#263e34"/><text x="184" y="173" font-size="12">x=${escapeXml(screenMath.point)}</text>`;
    svg = svg.replace(
      /<g id="display-content"[\s\S]*?<\/g>/,
      `<g id="display-content" fill="#263e34" font-family="monospace">${content}</g>`,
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
