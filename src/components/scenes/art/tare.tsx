import { weighed } from "@/data/tokens";
import { Live } from "../live";

/** The dial goes round by 270 degrees for 30 tokens. */
const marks = Array.from({ length: 31 }, (_, i) => i);
const turnOf = (tokens: number) => -135 + tokens * 9;
const placeOf = (tokens: number, radius: number) => {
  const angle = (turnOf(tokens) * Math.PI) / 180;
  return { x: (Math.sin(angle) * radius).toFixed(1), y: (-Math.cos(angle) * radius).toFixed(1) };
};

/** A counter scale. A word falls apart into its real tokens, and the needle counts them. */
export function TareArt() {
  return (
    <Live act="tare" className="counter">
      <div className="chips">
        {weighed.map(({ word, tokens, lang }) => (
          <button key={word} type="button" className="chip" data-tokens={tokens.join("|")} lang={lang}>
            {word}
          </button>
        ))}
        <button type="button" className="plain" data-empty>
          Empty the pan
        </button>
      </div>
      <p className="weighs" role="status" data-weighs>
        Press a word to weigh it. GPT-4o cuts these words in just this way.
      </p>
      <div className="scale" aria-hidden="true">
        <div className="pan" data-pan>
          <div className="tiles" data-tiles />
        </div>
        <svg className="scale-body" viewBox="0 0 640 400">
          <path d="M92 44Q98 8 134 8H506Q542 8 548 44L618 400H22Z" fill="var(--ink)" />
          <g transform="translate(320 192) scale(0.95)">
            <circle r="158" fill="#ffffff" />
            <g stroke="#3b2015">
              {marks.map((mark) => {
                const [outer, inner] = [placeOf(mark, 146), placeOf(mark, mark % 5 ? 133 : 121)];
                return <line key={mark} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} strokeWidth={mark % 5 ? 3 : 6} />;
              })}
            </g>
            <g className="dial-numbers">
              {marks
                .filter((mark) => mark % 5 === 0)
                .map((mark) => (
                  <text key={mark} {...placeOf(mark, 97)} dy="9">
                    {mark}
                  </text>
                ))}
            </g>
            <text className="dial-count" y="126" data-count>
              0 tokens
            </text>
            <g data-needle transform={`rotate(${turnOf(0)})`} fill="#3b2015">
              <path d="M-8 30L-2.5 -128H2.5L8 30Z" />
              <circle r="17" />
            </g>
          </g>
        </svg>
      </div>
    </Live>
  );
}
