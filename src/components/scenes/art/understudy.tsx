import type { CSSProperties } from "react";
import { Live } from "../live";
import { Piece } from "./piece";

const FOLDS = 8;
const folds = Array.from({ length: FOLDS }, (_, i) => i);

/** Thirty bulbs, one for each second: five up the left side, twenty along the arch, five down the right side. */
const bulbs = Array.from({ length: 30 }, (_, i): CSSProperties => {
  const edge = "var(--frame) / 2";
  const side = i < 5 ? i : i > 24 ? 29 - i : -1;
  if (side >= 0) return { left: i < 5 ? `calc(0% - ${edge})` : `calc(100% + ${edge})`, top: `${94 - side * 9.6}%` };
  const angle = Math.PI * (1 - (i - 5) / 19);
  const [cos, sin] = [Math.cos(angle).toFixed(4), Math.sin(angle).toFixed(4)];
  return { left: `calc(50% + ${cos} * (50% + ${edge}))`, top: `calc(46% - ${sin} * (46% + ${edge}))` };
});

/** A small theatre. Pull the curtain, read the question, and answer it out loud while the bulbs go out. */
export function UnderstudyArt() {
  return (
    <Live act="understudy" className="theatre">
      <div className="arch">
        <div className="opening" data-opening>
          <div className="set">
            <p className="sr-only">Tell me about yourself.</p>
            <Piece of="question" className="question" />
          </div>
          {["left", "right"].map((side) => (
            <div key={side} className="curtain" data-curtain={side} aria-hidden="true">
              {folds.map((fold) => (
                <i key={fold} className="fold" data-fold style={{ "--j": fold } as CSSProperties} />
              ))}
            </div>
          ))}
        </div>
        {bulbs.map((place, i) => (
          <i key={i} className="bulb" data-bulb style={place} aria-hidden="true" />
        ))}
      </div>
      <div className="apron">
        <button type="button" className="key" data-go>
          <span data-label>Start 30 seconds</span>
        </button>
        <p role="status" data-cue>
          Answer out loud. One bulb is one second.
        </p>
      </div>
    </Live>
  );
}
