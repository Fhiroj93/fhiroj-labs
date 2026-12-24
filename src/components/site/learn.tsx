import { site } from "@/config/site";

const places = [
  { href: site.author.courses, name: "Free AI courses", what: "They cost nothing, like everything here." },
  { href: site.author.youtube, name: "YouTube", what: "@lwf_123f" },
  { href: site.author.instagram, name: "Instagram", what: "@learn.with.fhiroj" },
  { href: site.author.github, name: "GitHub", what: "The code of all ten tools." },
];

/** Who makes this. Each place is one strip, printed black on white like the cover of the fan. */
export function Learn() {
  return (
    <section id="learn" className="learn" aria-labelledby="learn-title">
      <div className="learn-words">
        <h2 id="learn-title">Learn with Fhiroj.</h2>
        <p>Fhiroj Shaik makes free AI courses and builds these tools in the open. Every tool is also a lesson: read how it works, change one thing, and see what happens.</p>
        <p>
          Found a mistake? <a href={`${site.repo}/issues`}>Report it</a>. Fixed it? Send a pull request. Every repository has a ROADMAP file with ideas you can start from.
        </p>
      </div>
      <ul className="learn-places">
        {places.map(({ href, name, what }) => (
          <li key={name}>
            <a href={href}>
              <b>{name}</b>
              <span>{what}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
