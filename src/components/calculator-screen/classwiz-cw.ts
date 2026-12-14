import type { ScreenMath } from "../../data/calculators";
import { ink, text } from "./drawing";
import { renderEquationEditor } from "./algebra";
import { renderIntegral } from "./calculus";
export const background = "#d5e1cf";
export function renderFamilyScreen(screen: ScreenMath) {
  switch (screen.kind) {
    case "polar":
      return (
        text(`Pol(3${screen.separator}4)`, 43, 125, 20) +
        (screen.solved
          ? text(`r=5${screen.separator}θ=53.13010235`, 251, 184, 20, "end")
          : "")
      );
    case "integral":
      return renderIntegral(
        screen,
        "M80 119C74 114 71 117 70 125L65 150C64 158 60 161 56 156",
      );
    case "equation-editor":
      return renderEquationEditor(screen, background, "=0");
    case "solve-prompt":
      return (
        text("Ingresar Valor", 42, 122, 14) +
        text("Inicial", 42, 139, 14) +
        (screen.confirmed
          ? ""
          : `<rect x="40" y="145" width="219" height="20" fill="${ink}"/>`) +
        text(
          `x =${screen.value}`,
          43,
          160,
          15,
          "start",
          screen.confirmed ? ink : background,
        ) +
        (screen.confirmed
          ? `<rect x="40" y="170" width="219" height="20" fill="${ink}"/>`
          : "") +
        text(
          "▸Ejecutar",
          42,
          185,
          15,
          "start",
          screen.confirmed ? background : ink,
        )
      );
  }
}
