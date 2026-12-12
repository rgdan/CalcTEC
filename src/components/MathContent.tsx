import katex from 'katex';

export default function MathContent({ expression }: { expression: string }) {
  return <div className="math" dangerouslySetInnerHTML={{ __html: katex.renderToString(expression, {
    displayMode: true, throwOnError: false, trust: false, output: 'htmlAndMathml',
  }) }} />;
}
