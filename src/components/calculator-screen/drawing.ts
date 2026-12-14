import type { ScreenResult } from "../../data/calculators";
export const ink = "#263e34";

const escapeXml = (value: string) =>
  value.replace(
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

export function text(
  value: string,
  x: number,
  y: number,
  size = 17,
  anchor = "start",
  fill = ink,
) {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${escapeXml(value)}</text>`;
}

export function field(value: string, x: number, y: number, size: number) {
  return value === "□"
    ? `<rect x="${x}" y="${y - size}" width="${size}" height="${size}" fill="none" stroke="${ink}" stroke-width="1"/>`
    : text(value, x, y, size);
}

export function complexText(
  value: string,
  x: number,
  y: number,
  size = 20,
  anchor = "start",
) {
  const content = value
    .split("i")
    .map(escapeXml)
    .join('<tspan font-family="Georgia, serif" font-style="italic">i</tspan>');
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${ink}">${content}</text>`;
}

export function complexResult(value?: string) {
  return value ? complexText(value, 251, 184, 20, "end") : "";
}

export function result(value?: ScreenResult) {
  if (!value) return "";
  if (typeof value === "string") return text(value, 251, 184, 18, "end");
  const width =
    Math.max(value.numerator.length, value.denominator.length) * 9 + 6;
  const center = 251 - width / 2;
  return (
    text(value.numerator, center, 166, 13, "middle") +
    `<path d="M${251 - width} 171h${width}" stroke="${ink}" stroke-width="1"/>` +
    text(value.denominator, center, 186, 13, "middle")
  );
}
