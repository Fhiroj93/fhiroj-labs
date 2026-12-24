import { months } from "@/lib/wood";
import { Live } from "../live";

/** The life of a made-up repository as a slice of a tree. */
export function HeartwoodArt() {
  return (
    <Live act="heartwood" className="log">
      <div className="slice" data-slice role="slider" tabIndex={0} aria-label="Rings of a made-up repository, from the inside out" aria-valuemin={1} aria-valuemax={months.length} aria-valuenow={1}>
        <canvas data-wood width="0" height="0" aria-hidden="true" />
        <svg viewBox="-1 -1 2 2" aria-hidden="true">
          <path data-ring fillRule="evenodd" />
        </svg>
      </div>
      <p className="sign">
        <b data-month>Month by month</b>
        <span data-told>A wide ring is a busy time.</span>
        <small>A made-up repository. Point at a ring to read it.</small>
      </p>
    </Live>
  );
}
