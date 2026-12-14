export interface CalculatorModel {
  artwork: string;
  body: { color: string; depth: number; bevel: number };
  keys: { gradientColor: string; depth: number; navigationDepth: number };
  rotation: { x: number; y: number; z: number };
  display: { centerY: number; width: number; height: number };
}
