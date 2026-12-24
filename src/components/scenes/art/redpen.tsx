import type { ReactNode } from "react";
import { Live } from "../live";
import { Piece } from "./piece";

/** One line of a résumé on a large sheet. The weak words can be pressed, and a red pencil marks them. */
export function RedpenArt() {
  return (
    <Live act="redpen" className="desk">
      <div className="sheet">
        <div>
          <p className="sheet-job">Web intern, student projects</p>
          <p className="sheet-line">
            <span>
              <Weak note="built" why="Start with what you did.">
                Responsible for making
              </Weak>
            </span>
            <span>
              a{" "}
              <Weak note="delete" why="Everybody says nice. This word can go.">
                nice
              </Weak>{" "}
              website used by
            </span>
            <span>
              <Weak note="howMany" why="A number is easier to believe.">
                many students
              </Weak>
              .
            </span>
          </p>
          <p className="sheet-why" role="status" data-why data-better="Better: Built a website used by [number] students.">
            Press a weak word. The pencil says why it is weak.
          </p>
        </div>
        <Pencil />
      </div>
    </Live>
  );
}

/** What the pencil draws, in hundredths of the size of the letters. */
const strokes = {
  built: { width: 1040, path: "M-10 68C210 54 470 76 640 62S930 52 1052 64S1070 84 1010 80C740 70 330 92 24 80" },
  delete: { width: 181, path: "M-8 84C10 60 22 44 34 38S34 78 46 86S74 46 86 36S88 78 98 88S126 50 140 38S140 72 150 82S178 58 192 40" },
  howMany: { width: 647, path: "M52 34C-24 58-22 108 210 114S662 108 656 58S420-2 214 2S-26 24-14 72" },
};

function Weak({ note, why, children }: { note: keyof typeof strokes; why: string; children: ReactNode }) {
  const { width, path } = strokes[note];
  return (
    <button type="button" className="weak" data-weak={why} aria-pressed="false">
      {children}
      <svg className="weak-stroke" viewBox={`0 0 ${width} 120`} preserveAspectRatio="none" aria-hidden="true">
        <path d={path} pathLength={1} />
      </svg>
      <Piece of={note} className={`weak-note is-${note}`} data-note />
    </button>
  );
}

const Pencil = () => (
  <span className="pencil" data-pencil aria-hidden="true">
    <svg viewBox="0 0 560 44">
      <path className="pencil-wood" d="M20 22 96 2v40Z" />
      <path className="pencil-lead" d="M0 22 32 13.500v17Z" />
      <path className="pencil-lit" d="M96 2H520V14H92C84 12 84 4 96 2Z" />
      <path className="pencil-lead" d="M92 14H520V31H92C80 27 80 18 92 14Z" />
      <path className="pencil-dim" d="M92 31H520V42H96C84 41 84 33 92 31Z" />
      <path className="pencil-end" d="M520 2h26q12 0 12 20t-12 20h-26Z" />
    </svg>
  </span>
);
