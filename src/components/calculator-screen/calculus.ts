import type { ScreenMath } from "../../data/calculators";
import { ink, text, field, result } from "./drawing";

export function renderCalculus(screen: ScreenMath) {
  switch (screen.kind) {
    case "derivative": {
      const expressionWidth =
        screen.expression === "□" ? 18 : screen.expression.length * 10.8;
      const close = 90 + expressionWidth + 1;
      const bar = close + 15;
      return (
        text("d", 60, 126, 13, "middle") +
        `<path d="M51 131h18" stroke="${ink}" stroke-width="1"/>` +
        text("dx", 60, 146, 13, "middle") +
        text("(", 76, 140, 23) +
        field(screen.expression, 90, 140, 18) +
        text(")", close, 140, 23) +
        `<path d="M${bar} 117v33" stroke="${ink}" stroke-width="1"/>` +
        text("x=", bar + 2, 161, 10) +
        field(screen.point, bar + 15, 161, 10) +
        result(screen.result)
      );
    }
    case "solve-result":
      return (
        text(screen.expression, 49, 130, 20) +
        text("x =", 49, 165) +
        text(screen.value, 251, 165, 17, "end") +
        text("L−R =", 49, 186) +
        text(screen.residual, 251, 186, 17, "end")
      );
  }
}

export function renderIntegral(
  screen: Extract<ScreenMath, { kind: "integral" }>,
  integralPath: string,
) {
  const expressionWidth =
    screen.expression === "□" ? 20 : screen.expression.length * 11;
  return (
    `<path d="${integralPath}" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>` +
    field(screen.upper, 82, 121, 10) +
    field(screen.lower, 82, 164, 10) +
    field(screen.expression, 98, 145, 20) +
    text("dx", 98 + expressionWidth + 5, 145, 20) +
    result(screen.result)
  );
}

export function renderSolvePrompt(
  screen: Extract<ScreenMath, { kind: "solve-prompt" }>,
  background: string,
) {
  return (
    text(screen.expression, 49, 130, 20) +
    `<rect x="45" y="157" width="210" height="28" rx="1" fill="${ink}"/>` +
    text("x =", 51, 177, 17, "start", background) +
    text(screen.value, 251, 177, 17, "end", background)
  );
}
