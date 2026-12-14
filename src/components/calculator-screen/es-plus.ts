import type { ScreenMath } from "../../data/calculators";
import { text } from "./drawing";
import { renderEquationEditor } from "./algebra";
import { renderIntegral, renderSolvePrompt } from "./calculus";
export const background = "#dbe3e4";
export function renderFamilyScreen(screen: ScreenMath) {
  switch (screen.kind) {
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
        "M80 119C74 114 71 117 70 125L65 150C64 158 60 161 56 156",
      );
    case "equation-editor":
      return renderEquationEditor(screen, background, "");
    case "solve-prompt":
      return renderSolvePrompt(screen, background);
  }
}
