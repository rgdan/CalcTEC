import artwork from "../../../public/calculators/classwiz-x.svg?raw";
import type { CalculatorModel } from "./types";

export const classwizXModel = {
  artwork,
  body: { color: "#c6c8c9", depth: 0.3, bevel: 0.055 },
  keys: { gradientColor: "#a5aaa5", depth: 0.055, navigationDepth: 0.025 },
  rotation: { x: -0.1, y: -0.08, z: 0.025 },
  display: { centerY: 1.715, width: 2.28, height: 0.94 },
} satisfies CalculatorModel;
