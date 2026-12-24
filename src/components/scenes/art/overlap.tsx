import { Live } from "../live";

/** Two discs to push over each other. What they share is exactly as large as the number says. */
export function OverlapArt() {
  return (
    <Live act="overlap" className="discs">
      <div className="disc is-you" data-disc />
      <div className="disc is-job" data-disc data-slider role="slider" tabIndex={0} aria-label="How much you and the job share" aria-valuemin={0} aria-valuemax={100} aria-valuenow={64} />
      <svg className="lens" aria-hidden="true">
        <path data-lens />
      </svg>
      <span className="disc-word is-you" data-word>
        You
      </span>
      <span className="disc-word is-job" data-word>
        The job
      </span>
      <b className="shared" data-shared aria-hidden="true">
        64%
      </b>
      <p className="advice" data-advice>
        Pull the discs apart, or push them together.
      </p>
    </Live>
  );
}
