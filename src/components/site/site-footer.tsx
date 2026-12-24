import Link from "next/link";
import { paint } from "@/components/paint";
import { contactLinks, site } from "@/config/site";
import { tools } from "@/data/tools";

/** The back cover of the swatch book, with the cut edges of the ten strips along its top. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="spine" aria-hidden="true">
        {tools.map((tool) => (
          <i key={tool.slug} className="paint" style={paint(tool)} />
        ))}
      </div>
      <div className="site-footer-words">
        <p>
          Made by {site.author.name}. Free to use, change and share under the <a href={`${site.repo}/blob/main/LICENSE`}>MIT licence</a>.
        </p>
        <nav aria-label="Contact">
          {contactLinks.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <nav aria-label="About this site">
          <a href={`${site.repo}/issues/new`}>Report a problem</a>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
