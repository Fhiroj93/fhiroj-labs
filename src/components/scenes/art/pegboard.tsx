import type { CSSProperties } from "react";
import { lettering } from "@/data/lettering";
import { plates, type PlateId } from "@/lib/guess";
import { Live } from "../live";

/** Where a plate hangs: the hole of its nail (column, row) and its height, all counted in holes. */
type Place = readonly [column: number, row: number, high: number];

/** `nail` is where the nail goes through the plate, as a part of its width and height. */
const board: Record<PlateId, { wide: Place; tall: Place; nail: readonly [number, number] }> = {
  braces: { wide: [2, 1, 4.9], tall: [1, 0, 3.4], nail: [0.5, 0.045] },
  jwt: { wide: [9, 1, 4.9], tall: [7, 0, 3.4], nail: [0.5, 0.06] },
  hash: { wide: [17, 1, 4.9], tall: [1, 4, 3.1], nail: [0.469, 0.052] },
  sixtyFour: { wide: [23, 1, 4.9], tall: [5, 4, 3.1], nail: [0.394, 0.12] },
  percent: { wide: [6, 7, 4.9], tall: [4, 8, 3.1], nail: [0.544, 0.052] },
  sql: { wide: [15, 7, 4.9], tall: [9, 8, 3.1], nail: [0.462, 0.064] },
  cases: { wide: [22, 7, 4.9], tall: [9, 4, 3.1], nail: [0.36, 0.052] },
};

const first: PlateId = "braces";
/** The wall of a plate is the same outline a few more times, each a little lower. */
const wall = [10, 20, 30, 40];

/** Seven of the more than thirty tools. Type something and the right one steps forward, or press one for an example. */
export function PegboardArt() {
  return (
    <Live act="pegboard" className="board">
      <ul className="board-holes">
        {plates.map(({ id, name, sample }) => {
          const { width, path } = lettering[id];
          const { wide, tall, nail } = board[id];
          const style = { "--c": wide[0], "--r": wide[1], "--h": wide[2], "--tc": tall[0], "--tr": tall[1], "--th": tall[2], "--w": width / 1000, "--nx": nail[0], "--ny": nail[1] } as CSSProperties;
          return (
            <li key={id} className="hung" style={style}>
              <svg viewBox={`0 0 ${width} 1000`} aria-hidden="true">
                <defs>
                  <path id={`plate-${id}`} d={path} />
                </defs>
                <use href={`#plate-${id}`} className="hung-outline" />
              </svg>
              <button type="button" className="plate" data-plate={id} data-sample={sample} aria-pressed={id === first}>
                <span className="sr-only">{name}</span>
                <svg viewBox={`0 0 ${width} 1000`} aria-hidden="true">
                  <use href={`#plate-${id}`} className="plate-cast" x="34" y="66" />
                  {wall.map((down) => (
                    <use key={down} href={`#plate-${id}`} className="plate-wall" x={down * 0.35} y={down} />
                  ))}
                  <use href={`#plate-${id}`} className="plate-face" />
                </svg>
              </button>
              <i className="nail" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
      <div className="slip">
        <label htmlFor="paste">Paste or type something</label>
        <input id="paste" type="text" data-paste defaultValue={plates[0].sample} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <p role="status" data-verdict>
          {plates[0].verdict}
        </p>
      </div>
    </Live>
  );
}
