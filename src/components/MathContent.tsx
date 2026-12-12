export default function MathContent({ expression }: { expression: string }) {
  return (
    <div
      className="math"
      dangerouslySetInnerHTML={{ __html: __CALCTEC_MATH__[expression] }}
    />
  );
}
