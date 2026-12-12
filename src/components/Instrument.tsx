import { lazy, Suspense } from "react";
import { Calculator } from "./Calculator";
const Calculator3D = lazy(() =>
  import("./Calculator3D").catch(() => ({ default: Calculator })),
);

export function Instrument(props: React.ComponentProps<typeof Calculator>) {
  return (
    <Suspense fallback={<Calculator {...props} />}>
      <Calculator3D {...props} />
    </Suspense>
  );
}
