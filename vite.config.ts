import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import katex from "katex";
import { guides } from "./src/data/content";

const math = Object.fromEntries(
  guides
    .flatMap((guide) => [guide.expression, guide.result])
    .map((expression) => [
      expression,
      katex.renderToString(expression, {
        displayMode: true,
        throwOnError: true,
        trust: false,
        output: "htmlAndMathml",
      }),
    ]),
);

export default defineConfig({
  plugins: [react()],
  base: "./",
  define: { __CALCTEC_MATH__: JSON.stringify(math) },
});
