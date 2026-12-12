import type { ScreenMath, ScreenResult } from "../data/calculators";

const ink = "#263e34";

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

function text(
  value: string,
  x: number,
  y: number,
  size = 17,
  anchor = "start",
  fill = ink,
) {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${escapeXml(value)}</text>`;
}

function field(value: string, x: number, y: number, size: number) {
  return value === "□"
    ? `<rect x="${x}" y="${y - size}" width="${size}" height="${size}" fill="none" stroke="${ink}" stroke-width="1"/>`
    : text(value, x, y, size);
}

function result(value?: ScreenResult) {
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

function mathContent(screen: ScreenMath, background: string, family: string) {
  switch (screen.kind) {
    case "blank":
      return "";
    case "expression":
      return text(screen.expression, 49, 130, 20) + result(screen.result);
    case "integral": {
      const expressionWidth =
        screen.expression === "□" ? 20 : screen.expression.length * 11;
      return (
        `<path d="M80 119C74 114 71 117 70 125L65 150C64 158 60 161 56 156" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>` +
        field(screen.upper, 82, 121, 10) +
        field(screen.lower, 82, 164, 10) +
        field(screen.expression, 98, 145, 20) +
        text("dx", 98 + expressionWidth + 5, 145, 20) +
        result(screen.result)
      );
    }
    case "derivative": {
      const expressionWidth =
        screen.expression === "□" ? 18 : screen.expression.length * 10.8;
      const close = 90 + expressionWidth + 1;
      const bar = close + 15;
      return (
        text("d", 60, 126, 13, "middle") +
        `<path d="M51 131h18" stroke="${ink}" stroke-width="1"/>` +
        text("dx", 60, 146, 13, "middle") +
        text("(", 76, 140, 23) +
        field(screen.expression, 90, 140, 18) +
        text(")", close, 140, 23) +
        `<path d="M${bar} 117v33" stroke="${ink}" stroke-width="1"/>` +
        text("x=", bar + 2, 161, 10) +
        field(screen.point, bar + 15, 161, 10) +
        result(screen.result)
      );
    }
    case "solve-prompt":
      if (family === "classwiz-cw") {
        return (
          text("Ingresar Valor", 42, 122, 14) +
          text("Inicial", 42, 139, 14) +
          (screen.confirmed
            ? ""
            : `<rect x="40" y="145" width="219" height="20" fill="${ink}"/>`) +
          text(
            `x =${screen.value}`,
            43,
            160,
            15,
            "start",
            screen.confirmed ? ink : background,
          ) +
          (screen.confirmed
            ? `<rect x="40" y="170" width="219" height="20" fill="${ink}"/>`
            : "") +
          text(
            "▸Ejecutar",
            42,
            185,
            15,
            "start",
            screen.confirmed ? background : ink,
          )
        );
      }
      return (
        text(screen.expression, 49, 130, 20) +
        `<rect x="45" y="157" width="210" height="28" rx="1" fill="${ink}"/>` +
        text("x =", 51, 177, 17, "start", background) +
        text(screen.value, 251, 177, 17, "end", background)
      );
    case "solve-result":
      return (
        text(screen.expression, 49, 130, 20) +
        text("x =", 49, 165) +
        text(screen.value, 251, 165, 17, "end") +
        text("L−R =", 49, 186) +
        text(screen.residual, 251, 186, 17, "end")
      );
  }
}

export function screenMarkup(
  screen: string | undefined,
  math: ScreenMath | undefined,
  family: string,
) {
  const background =
    family === "es-plus"
      ? "#dbe3e4"
      : family === "classwiz-x"
        ? "#dce5dc"
        : "#d5e1cf";
  let content: string;
  if (math) content = mathContent(math, background, family);
  else {
    const lines = (screen ?? "")
      .split("\n")
      .flatMap((line) => line.match(/.{1,28}/g) ?? [" "]);
    const numeric = lines.length === 1 && /^[−-]?\d+(?:\.\d+)?$/.test(lines[0]);
    content = lines
      .slice(0, 5)
      .map((line, index) =>
        numeric
          ? text(line, 251, 184, 18, "end")
          : text(line, 49, 120 + index * 16, line.length > 22 ? 10 : 14),
      )
      .join("");
  }
  return `<g id="display-content" fill="${ink}" font-family="monospace">${content}</g>`;
}
