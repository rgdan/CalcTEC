import type { ScreenMath } from "../../data/calculators";
import { ink, text, result } from "./drawing";

export function renderDistributions(screen: ScreenMath, background: string) {
  switch (screen.kind) {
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
  }
}
