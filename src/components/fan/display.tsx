import { tools } from "@/data/tools";

const lines = (text: readonly string[]) =>
  text.map((line) => (
    <span key={line} className="row">
      <span>{line} </span>
    </span>
  ));

/**
 * The big words. At rest they are the headline. While a strip is up, they say what that tool does. The links of the
 * fan carry the same information, so screen readers only get the headline.
 */
export function Display() {
  return (
    <div className="display">
      <h1 className="say">{lines(["Ten free tools.", "Open source.", "Pick a colour."])}</h1>
      {tools.map(({ slug, says }) => (
        <p key={slug} className="say" data-says aria-hidden="true">
          {lines(says)}
        </p>
      ))}
    </div>
  );
}
