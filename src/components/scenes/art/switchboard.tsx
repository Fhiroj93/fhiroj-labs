import { lettering } from "@/data/lettering";
import { Live } from "../live";

const lines = [
  { code: "200", name: "Books", means: "It worked. Here are the books." },
  { code: "401", name: "Members only", means: "The server does not know who you are. Sign in first." },
  { code: "404", name: "Wrong number", means: "Nothing lives at that address." },
  { code: "429", name: "Busy line", means: "Too many calls. Wait a moment and try again." },
];
const digits = ["0", "1", "2", "4", "9"] as const;

/** Four lines to call. The flaps show the status code of the answer, the sentence below says what it means. */
export function SwitchboardArt() {
  return (
    <Live act="switchboard" className="exchange">
      <svg className="sprite" width="0" height="0" aria-hidden="true">
        {digits.map((digit) => (
          <symbol key={digit} id={`flap-${digit}`} viewBox={`0 0 ${lettering[`flap${digit}`].width} 1000`}>
            <path d={lettering[`flap${digit}`].path} />
          </symbol>
        ))}
      </svg>
      <div>
        <div className="flaps" aria-hidden="true">
          {[...lines[0].code].map((digit, i) => (
            <span key={i} className="flap" data-flap={digit}>
              {["is-top", "is-bottom", "is-top is-leaf", "is-bottom is-leaf"].map((half) => (
                <i key={half} className={`flap-half ${half}`}>
                  <svg>
                    <use href={`#flap-${digit}`} y="17.5%" width="100%" height="65%" />
                  </svg>
                </i>
              ))}
            </span>
          ))}
        </div>
        <p className="means" role="status" data-means>
          {lines[0].means}
        </p>
      </div>
      <ul className="jacks">
        {lines.map(({ code, name, means }, i) => (
          <li key={code}>
            <button type="button" className="jack" data-jack={code} data-said={means} aria-pressed={i === 0}>
              {name}
              <i className="socket" data-socket aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <i className="outlet" data-outlet aria-hidden="true" />
      <svg className="cord" aria-hidden="true">
        {["shade", "edge", "body", "ribs", "shine"].map((part) => (
          <path key={part} data-cord className={`cord-${part}`} />
        ))}
        <path data-cord data-pulse className="cord-pulse" pathLength={100} />
      </svg>
      <span className="plug" data-plug aria-hidden="true" />
    </Live>
  );
}
