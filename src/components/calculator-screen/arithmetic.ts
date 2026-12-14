import type { ScreenMath } from "../../data/calculators";
import {
  ink,
  text,
  field,
  result,
  complexText,
  complexResult,
} from "./drawing";

export function renderArithmetic(screen: ScreenMath) {
  switch (screen.kind) {
    case "blank":
      return "";
    case "expression":
      return text(screen.expression, 49, 130, 20) + result(screen.result);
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
  }
}
