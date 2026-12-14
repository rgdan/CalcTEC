import type { ScreenMath } from "../../data/calculators";
import { ink, text } from "./drawing";
export function renderMatrices(screen: ScreenMath, background: string) {
  switch (screen.kind) {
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
  }
}
