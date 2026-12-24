import type { SVGProps } from "react";
import { lettering } from "@/data/lettering";

/** A word or a sign as an outline. What it says has to stand next to it as text, unless it is only decoration. */
export function Piece({ of, ...rest }: { of: keyof typeof lettering } & SVGProps<SVGSVGElement>) {
  const { width, path } = lettering[of];
  return (
    <svg viewBox={`0 0 ${width} 1000`} fill="currentColor" aria-hidden="true" {...rest}>
      <path d={path} />
    </svg>
  );
}
