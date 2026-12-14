import type { ScreenMath } from "../../data/calculators";
import { ink, text, result } from "./drawing";

export function renderAlgebra(screen: ScreenMath) {
  switch (screen.kind) {
    case "equation-result":
      return text(screen.label, 43, 125, 20) + result(screen.value);
  }
}

export function renderEquationEditor(
  screen: Extract<ScreenMath, { kind: "equation-editor" }>,
  background: string,
  constantSuffix: string,
) {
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
              : ["x²+", "x +", constantSuffix][columnIndex];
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
