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

function complexText(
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

function complexResult(value?: string) {
  return value ? complexText(value, 251, 184, 20, "end") : "";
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
    case "setup-menu":
      return (
        screen.rows
          .map((row, index) => text(row, 43, 122 + index * 21, 18))
          .join("") +
        (screen.scroll
          ? `<rect x="253" y="110" width="3" height="17" rx="1.5" fill="${ink}"/>`
          : "")
      );
    case "polar":
      return (
        text(`Pol(3${screen.separator}4)`, 43, 125, 20) +
        (screen.solved
          ? text(
              `r=5${screen.separator}θ=53.13010235`,
              family === "classwiz-cw" ? 251 : 43,
              184,
              20,
              family === "classwiz-cw" ? "end" : "start",
            )
          : "")
      );
    case "complex-expression":
      return (
        complexText(screen.expression, 43, 125) + complexResult(screen.result)
      );
    case "complex-absolute": {
      const width =
        screen.expression === "□" ? 20 : screen.expression.length * 12;
      return (
        `<path d="M49 108v30M${61 + width} 108v30" fill="none" stroke="${ink}" stroke-width="1.25"/>` +
        (screen.expression === "□"
          ? field("□", 57, 130, 20)
          : complexText(screen.expression, 57, 130)) +
        complexResult(screen.result)
      );
    }
    case "complex-power":
      return (
        complexText("i", 43, 130) +
        text(screen.exponent, 56, 118, 12) +
        complexResult(screen.result)
      );
    case "imaginary-root": {
      const width = screen.radicand === "□" ? 20 : screen.radicand.length * 12;
      return (
        `<path d="M49 124l5-3 5 13 7-26h${width + 6}" fill="none" stroke="${ink}" stroke-width="1.25"/>` +
        field(screen.radicand, 69, 130, 20) +
        (screen.multiplyByI ? complexText("×i", 77 + width, 130) : "") +
        complexResult(screen.result)
      );
    }
    case "base-n":
      return (
        text(`[${screen.base}]`, 49, 125, 20) +
        (screen.expression ? text(screen.expression, 49, 153, 20) : "") +
        result(screen.result)
      );
    case "distribution-menu":
      return (
        screen.rows
          .map((row, index) => text(row, 43, 123 + index * 21, 18))
          .join("") +
        (screen.page
          ? `<rect x="253" y="${screen.page === 1 ? 112 : 154}" width="3" height="31" rx="1.5" fill="${ink}"/>`
          : "")
      );
    case "distribution-editor": {
      const offset = Math.max(0, screen.selected - 2);
      return (
        text(screen.title, 43, 123, 18) +
        screen.fields
          .slice(offset, offset + 3)
          .map(({ label, value }, index) => {
            const y = 144 + index * 21;
            const active = offset + index === screen.selected;
            const fill = active ? background : ink;
            return (
              (active
                ? `<rect x="42" y="${y - 17.5}" width="216" height="22.5" fill="${ink}"/>`
                : "") +
              text(label, 55, y, 16, "start", fill) +
              text(":" + value, 127, y, 16, "start", fill)
            );
          })
          .join("") +
        (screen.fields.length > 3
          ? text(offset ? "▴" : "▾", 253, 123, 10, "end")
          : "")
      );
    }
    case "distribution-result":
      return text(screen.label, 43, 125, 20) + result(screen.value);
    case "equation-menu":
      return (
        text("1:Simul Equation", 43, 123, 18) +
        text("2:Polynomial", 43, 144, 18)
      );
    case "equation-prompt":
      return (
        text(
          screen.equation === "system" ? "Simul Equation" : "Polynomial",
          43,
          123,
          18,
        ) +
        text(
          screen.equation === "system" ? "Number of" : "Degree?",
          43,
          144,
          18,
        ) +
        (screen.equation === "system" ? text("Unknowns?", 99, 165, 18) : "") +
        text("Select 2~4", 43, 186, 18)
      );
    case "equation-editor": {
      const system = screen.equation === "system";
      const columns = system ? [51, 129, 207] : [48, 112, 176];
      const width = system ? 40 : 32;
      const [selectedRow, selectedColumn] = screen.selected;
      return (
        (system
          ? `<path d="M49 115q-5 0-5 7v8q0 4-4 4q4 0 4 4v8q0 7 5 7" fill="none" stroke="${ink}" stroke-width="1.2"/>`
          : "") +
        screen.coefficients
          .map((row, rowIndex) =>
            row
              .map((value, columnIndex) => {
                const x = columns[columnIndex];
                const y = 132 + rowIndex * 18;
                const active =
                  rowIndex === selectedRow && columnIndex === selectedColumn;
                const suffix = system
                  ? ["x +", "y =", ""][columnIndex]
                  : ["x²+", "x +", family === "classwiz-cw" ? "=0" : ""][
                      columnIndex
                    ];
                const size = system ? 12 : 13;
                return (
                  (active
                    ? `<rect x="${x}" y="${y - (system ? 13 : 14.5)}" width="${width}" height="${system ? 17 : 20}" fill="${ink}"/>`
                    : "") +
                  text(
                    value,
                    x + width - 2,
                    y,
                    size,
                    "end",
                    active ? background : ink,
                  ) +
                  (suffix ? text(suffix, x + width + 1, y, size) : "")
                );
              })
              .join(""),
          )
          .join("") +
        result(screen.coefficients[selectedRow][selectedColumn])
      );
    }
    case "equation-result":
      return text(screen.label, 43, 125, 20) + result(screen.value);
    case "matrix-menu":
      return (
        (screen.title ? text(screen.title, 43, 123, 18) : "") +
        screen.rows
          .map((row, index) =>
            row
              .map((label, column) =>
                text(
                  label,
                  43 + column * 112,
                  (screen.title ? 144 : 123) + index * 21,
                  18,
                ),
              )
              .join(""),
          )
          .join("") +
        (screen.page
          ? `<rect x="253" y="${110 + (screen.page - 1) * 22}" width="3" height="27" rx="1.5" fill="${ink}"/>`
          : "")
      );
    case "matrix-dimensions":
      return (
        text(screen.name, 43, 123, 18) +
        text(
          screen.dimension === "rows" ? "Number of Rows?" : "Number of",
          43,
          144,
          18,
        ) +
        (screen.dimension === "columns" ? text("Columns?", 99, 165, 18) : "") +
        text("Select 1~4", 43, 186, 18)
      );
    case "matrix-expression":
      return (
        text(screen.expression, 43, 125, 18) +
        (screen.result ? text(screen.result, 251, 147, 18, "end") : "")
      );
    case "matrix-editor": {
      const [selectedRow, selectedColumn] = screen.selected;
      return (
        text(screen.name + "=", 43, 122, 13) +
        `<path d="M72 128h-5v40h5M192 128h5v40h-5" fill="none" stroke="${ink}" stroke-width="1.5"/>` +
        screen.values
          .map((row, rowIndex) =>
            row
              .map((value, columnIndex) => {
                const active =
                  rowIndex === selectedRow && columnIndex === selectedColumn;
                const x = 74 + columnIndex * 58;
                const y = 143 + rowIndex * 20;
                return (
                  (active
                    ? `<rect x="${x}" y="${y - 15.5}" width="58" height="20.5" fill="${ink}"/>`
                    : "") +
                  text(value, x + 54, y, 14, "end", active ? background : ink)
                );
              })
              .join(""),
          )
          .join("") +
        text(screen.values[selectedRow][selectedColumn], 251, 184, 18, "end")
      );
    }
    case "integral": {
      const expressionWidth =
        screen.expression === "□" ? 20 : screen.expression.length * 11;
      return (
        `<path d="${family === "classwiz-x" ? "M76 117C76 111 70 111 70 121L70 151C70 163 64 164 63 158" : "M80 119C74 114 71 117 70 125L65 150C64 158 60 161 56 156"}" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>` +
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
