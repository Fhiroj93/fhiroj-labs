import type { ReactNode } from "react";
import { paint } from "@/components/paint";
import { toolBySlug, type Slug } from "@/data/tools";

/** What all ten tools have in common. A tool that is an exception is named, in its own colours. */
export function Together() {
  return (
    <section className="together">
      <h2>All ten have this in common.</h2>
      <p>
        They are free, and none of them asks you for an account. The work happens in your browser wherever that is possible. Where a tool needs help from outside, it tells you. <Chip tool="plumbline">Plumbline’s</Chip> server, for example, fetches the page you check, <Chip tool="heartwood" /> asks GitHub, and{" "}
        <Chip tool="switchboard" /> has a relay that you can choose to use.
      </p>
      <p>AI is always optional. You bring your own key, and it stays in the memory of the open tab until you close it. All the code is open under the MIT licence, so you can read it, change it and put your own copy online.</p>
    </section>
  );
}

function Chip({ tool, children }: { tool: Slug; children?: ReactNode }) {
  const entry = toolBySlug(tool);
  return (
    <a href={`#${tool}`} className="chip-link paint" style={paint(entry)}>
      {children ?? entry.name}
    </a>
  );
}
