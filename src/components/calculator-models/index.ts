import { esPlusModel } from "./es-plus";
import { classwizXModel } from "./classwiz-x";
import { classwizCWModel } from "./classwiz-cw";
import type { CalculatorFamily } from "../Calculator";
import type { CalculatorModel } from "./types";

export const calculatorModels = {
  "es-plus": esPlusModel,
  "classwiz-x": classwizXModel,
  "classwiz-cw": classwizCWModel,
} satisfies Record<CalculatorFamily, CalculatorModel>;
