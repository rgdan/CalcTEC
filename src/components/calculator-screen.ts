import type { ScreenMath } from "../data/calculators";
import type { CalculatorFamily } from "./Calculator";
import * as esPlus from "./calculator-screen/es-plus";
import * as classwizX from "./calculator-screen/classwiz-x";
import * as classwizCW from "./calculator-screen/classwiz-cw";
import { ink, text } from "./calculator-screen/drawing";
import { renderArithmetic } from "./calculator-screen/arithmetic";
import { renderAlgebra } from "./calculator-screen/algebra";
import { renderCalculus } from "./calculator-screen/calculus";
const screens = {
  "es-plus": esPlus,
  "classwiz-x": classwizX,
  "classwiz-cw": classwizCW,
};

export function screenMarkup(
  screen: string | undefined,
  math: ScreenMath | undefined,
  family: CalculatorFamily,
) {
  const { renderFamilyScreen } = screens[family];
  let content: string;
  if (math) {
    const rendered =
      renderFamilyScreen(math) ??
      renderArithmetic(math) ??
      renderAlgebra(math) ??
      renderCalculus(math);
    if (rendered === undefined)
      throw new Error(`Unsupported calculator screen: ${math.kind} for ${family}`);
    content = rendered;
  } else {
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
