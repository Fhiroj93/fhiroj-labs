import { Live } from "../live";

/** `looks` are the words the made-up reader stops at. The rest is skipped. */
const lines = [
  { kind: "name", text: "Asha Rao", looks: [0, 1] },
  { kind: "headline", text: "Passionate student | Hard worker | Open to opportunities", looks: [0, 1, 4] },
  { kind: "about", text: "I am a motivated person who likes to learn new things and to work in a team.", looks: [3, 9] },
];

/** A made-up profile. Where the eye rests, the letters get heavy. What nobody looks at stays thin. */
export function EyelineArt() {
  return (
    <Live act="eyeline" className="profile">
      <i className="gaze" data-gaze aria-hidden="true" />
      {lines.map(({ kind, text, looks }) => (
        <p key={kind} className={`profile-${kind}`} data-read data-looks={looks.join(" ")}>
          {text}
        </p>
      ))}
      <p className="profile-note" data-note>
        A made-up profile and a made-up reader. Move over the words to look for yourself.
      </p>
    </Live>
  );
}
