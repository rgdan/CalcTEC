import artwork from "../../../public/calculators/es-plus.svg?raw";
import type { CalculatorModel } from "./types";

export const esPlusModel = {
  artwork,
  body: { color: "#4a4569", depth: 0.3, bevel: 0.055 },
  keys: { gradientColor: "#8b85a6", depth: 0.055, navigationDepth: 0.025 },
  rotation: { x: -0.1, y: -0.3, z: -0.1 },
  display: { centerY: 1.715, width: 2.28, height: 0.94 },
} satisfies CalculatorModel;
