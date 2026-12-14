import type { CalculatorFamily } from "../components/Calculator";

export const families: {
  id: CalculatorFamily;
  name: string;
  generation: string;
  representative: string;
  models: string[];
}[] = [
  {
    id: "es-plus",
    name: "Azulita",
    generation: "Casio ES PLUS · primera edición",
    representative: "fx-991ES PLUS",
    models: [
      "fx-570LA PLUS",
      "fx-991LA PLUS",
      "fx-570ES PLUS",
      "fx-991ES PLUS",
    ],
  },
  {
    id: "classwiz-x",
    name: "Blanquita",
    generation: "Casio ClassWiz X / EX",
    representative: "fx-570EX",
    models: ["fx-570LA X", "fx-991LA X", "fx-570EX", "fx-991EX"],
  },
  {
    id: "classwiz-cw",
    name: "Negrita",
    generation: "Casio ClassWiz CW",
    representative: "fx-570LA CW",
    models: ["fx-570LA CW", "fx-991LA CW", "fx-570CW", "fx-991CW"],
  },
];

export const keyLabels: Record<string, string> = {
  "key-shift": "SHIFT",
  "key-alpha": "ALPHA",
  "key-mode": "MODO",
  "key-menu": "MENÚ",
  "key-on": "ON",
  "key-up": "▲",
  "key-down": "▼",
  "key-left": "◀",
  "key-right": "▶",
  "key-page-up": "▲▲",
  "key-page-down": "▼▼",
  "key-ok": "OK",
  "key-back": "↶",
  "key-home": "HOME",
  "key-config": "CONFIG",
  "key-variable": "VARIABLE",
  "key-function": "f(x)",
  "key-catalog": "CATALOG",
  "key-tools": "TOOLS",
  "key-optn": "OPTN",
  "key-calc": "CALC",
  "key-integral": "∫",
  "key-reciprocal": "x⁻¹",
  "key-log-base": "logₐ□",
  "key-fraction": "▱/▱",
  "key-sqrt": "√",
  "key-square": "x²",
  "key-power": "xⁿ",
  "key-log": "log",
  "key-ln": "ln",
  "key-negative": "(−)",
  "key-dms": "° ′ ″",
  "key-hyp": "hyp",
  "key-sin": "sin",
  "key-cos": "cos",
  "key-tan": "tan",
  "key-rcl": "RCL",
  "key-sto": "STO",
  "key-eng": "ENG (i)",
  "key-left-paren": "(",
  "key-right-paren": ")",
  "key-sd": "S⇔D",
  "key-m-plus": "M+",
  "key-x": "x",
  "key-del": "DEL",
  "key-ac": "AC",
  "key-multiply": "×",
  "key-divide": "÷",
  "key-add": "+",
  "key-subtract": "−",
  "key-decimal": ",",
  "key-exp": "×10ˣ",
  "key-ans": "Ans",
  "key-equals": "=",
  "key-exe": "EXE",
  "key-format": "FORMAT",
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, value) => [`key-${value}`, String(value)]),
  ),
};

export function getKeyLabel(key: string, modelId: string): string {
  const id = key.startsWith("key-") ? key : `key-${key}`;
  const latin = modelId.includes("LA");
  const cw = modelId.includes("CW");
  const es = modelId.includes("PLUS");
  const regional: Record<string, string> = {
    "key-mode": latin ? "MODO" : "MODE",
    "key-menu": "MENU",
    "key-on": es && latin ? "ENC" : "ON",
    "key-config": latin ? "CONFIG" : "SETTINGS",
    "key-sin": cw && latin ? "sen" : "sin",
    "key-decimal": cw || (latin && !es) ? "," : ".",
    "key-del": cw ? "⌫" : "DEL",
    "key-log": !es ? "logₐ□" : "log",
  };
  return regional[id] ?? keyLabels[id] ?? key;
}

export type ScreenResult = string | { numerator: string; denominator: string };

export type ScreenMath =
  | { kind: "blank" }
  | { kind: "expression"; expression: string; result?: ScreenResult }
  | { kind: "setup-menu"; rows: string[]; scroll?: boolean }
  | { kind: "polar"; separator: "," | ";"; solved?: boolean }
  | { kind: "complex-expression"; expression: string; result?: string }
  | { kind: "complex-absolute"; expression: string; result?: string }
  | { kind: "complex-power"; exponent: string; result?: string }
  | {
      kind: "imaginary-root";
      radicand: string;
      multiplyByI?: boolean;
      result?: string;
    }
  | { kind: "base-n"; base: "DEC"; expression?: string; result?: ScreenResult }
  | { kind: "distribution-menu"; rows: string[]; page?: 1 | 2 }
  | {
      kind: "distribution-editor";
      title: string;
      fields: { label: string; value: string }[];
      selected: number;
    }
  | { kind: "distribution-result"; label: "P=" | "XInv="; value: string }
  | { kind: "equation-menu" }
  | { kind: "equation-prompt"; equation: "system" | "polynomial" }
  | {
      kind: "equation-editor";
      equation: "system" | "quadratic";
      coefficients: string[][];
      selected: [number, number];
    }
  | { kind: "equation-result"; label: string; value: string }
  | { kind: "matrix-menu"; title?: string; rows: string[][]; page?: 1 | 2 | 3 }
  | { kind: "matrix-dimensions"; name: string; dimension: "rows" | "columns" }
  | { kind: "matrix-expression"; expression: string; result?: string }
  | {
      kind: "matrix-editor";
      name: string;
      values: string[][];
      selected: [number, number];
    }
  | {
      kind: "integral";
      expression: string;
      lower: string;
      upper: string;
      result?: ScreenResult;
    }
  | {
      kind: "derivative";
      expression: string;
      point: string;
      result?: ScreenResult;
    }
  | {
      kind: "solve-prompt";
      expression: string;
      value: string;
      confirmed?: boolean;
    }
  | {
      kind: "solve-result";
      expression: string;
      value: string;
      residual: string;
    };
