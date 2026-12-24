import type { Metadata } from "next";
import Link from "next/link";
import { paint } from "@/components/paint";
import { PlainPage } from "@/components/site/plain-page";
import { tools } from "@/data/tools";

export const metadata: Metadata = { title: "Not in the book" };

export default function NotFound() {
  return (
    <PlainPage title="That colour is not in the book.">
      <div className="lost" aria-hidden="true">
        {tools.map((tool, i) => i !== 5 && <i key={tool.slug} className="paint" style={paint(tool, { "--i": i })} />)}
      </div>
      <p>There is no page at this address. Maybe it moved, or a letter got lost.</p>
      <p>
        <Link href="/">Go back to the ten tools</Link>
      </p>
    </PlainPage>
  );
}
