import type { ScreenMath } from "../../data/calculators";
import { ink, text } from "./drawing";
import { renderEquationEditor } from "./algebra";
import { renderIntegral, renderSolvePrompt } from "./calculus";
import { renderDistributions } from "./classwiz-x-distributions";
import { renderMatrices } from "./classwiz-x-matrices";
export const background = "#dce5dc";
export function renderFamilyScreen(screen: ScreenMath) {
  switch (screen.kind) {
    case "setup-menu":
      return (
        screen.rows
          .map((row, index) => text(row, 43, 122 + index * 21, 18))
          .join("") +
        (screen.scroll
          ? `<rect x="253" y="110" width="3" height="17" rx="1.5" fill="${ink}"/>`
          : "")
      );
    case "equation-menu":
      return (
        text("1:Simul Equation", 43, 123, 18) +
        text("2:Polynomial", 43, 144, 18)
      );
    case "equation-prompt":
      return (
        text(
          screen.equation === "system" ? "Simul Equation" : "Polynomial",
          43,
          123,
          18,
        ) +
        text(
          screen.equation === "system" ? "Number of" : "Degree?",
          43,
          144,
          18,
        ) +
        (screen.equation === "system" ? text("Unknowns?", 99, 165, 18) : "") +
        text("Select 2~4", 43, 186, 18)
      );

    case "polar":
      return (
        text(`Pol(3${screen.separator}4)`, 43, 125, 20) +
        (screen.solved
          ? text(`r=5${screen.separator}θ=53.13010235`, 43, 184, 20, "start")
          : "")
      );
    case "integral":
      return renderIntegral(
        screen,
        "M76 117C76 111 70 111 70 121L70 151C70 163 64 164 63 158",
      );
    case "equation-editor":
      return renderEquationEditor(screen, background, "");
    case "solve-prompt":
      return renderSolvePrompt(screen, background);
  }
  return (
    renderDistributions(screen, background) ??
    renderMatrices(screen, background)
  );
}
