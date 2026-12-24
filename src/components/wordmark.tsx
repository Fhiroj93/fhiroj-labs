import type { SVGProps } from "react";
import { wordmarks } from "@/data/wordmarks";

type Repo = keyof typeof wordmarks;

/** All ten names once. The fan and the scenes point at them, so no outline is sent twice. */
export function WordmarkSprite() {
  return (
    <svg className="sprite" width="0" height="0" aria-hidden="true">
      {Object.entries(wordmarks).map(([repo, { width, path }]) => (
        <symbol key={repo} id={`name-${repo}`} viewBox={`0 0 ${width} 1000`}>
          <path d={path} />
        </symbol>
      ))}
    </svg>
  );
}

/** The name of a tool in the typeface of that tool. The word itself has to stand next to it as text. */
export function Wordmark({ repo, ...rest }: { repo: Repo } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={`0 0 ${wordmarks[repo].width} 1000`} fill="currentColor" aria-hidden="true" {...rest}>
      <use href={`#name-${repo}`} />
    </svg>
  );
}
