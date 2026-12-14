import artwork from "../../../public/calculators/classwiz-cw.svg?raw";
import type { CalculatorModel } from "./types";

export const classwizCWModel = {
  artwork,
  body: { color: "#25272e", depth: 0.3, bevel: 0.055 },
  keys: { gradientColor: "#a5aaa5", depth: 0.055, navigationDepth: 0.025 },
  rotation: { x: -0.1, y: 0.3, z: 0.1 },
  display: { centerY: 1.715, width: 2.28, height: 0.94 },
} satisfies CalculatorModel;
