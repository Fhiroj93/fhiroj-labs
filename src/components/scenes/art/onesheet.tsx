import localFont from "next/font/local";
import { Live } from "../live";

const rozha = localFont({ src: "../../../app/fonts/rozha-one.woff2", variable: "--font-rozha", display: "swap", preload: false });

const first = "Your Name";

/** A printing press for one name. The type lies upside down on the bed, and the sheet folds down to fetch it. */
export function OnesheetArt() {
  return (
    <Live act="onesheet" className={`press ${rozha.variable}`}>
      <div className="press-work" aria-hidden="true">
        <div className="bed" data-bed>
          <span className="big-name is-type" data-type>
            {first}
          </span>
        </div>
        <div className="paper" data-paper>
          <div className="paper-side">
            <span className="big-name" data-print>
              {first}
            </span>
          </div>
          <div className="paper-side is-back" />
        </div>
      </div>
      <form className="press-form" data-form>
        <label htmlFor="your-name">What is your name?</label>
        <input id="your-name" type="text" defaultValue={first} maxLength={22} autoComplete="off" spellCheck={false} />
        <button type="submit" className="key">
          <span>Print it</span>
        </button>
      </form>
    </Live>
  );
}
