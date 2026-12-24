import Link from "next/link";
import { site } from "@/config/site";
import { ThemeSwatch } from "./theme-swatch";

/** On the home page the name is printed on the cover of the fan. The other pages need it here, as the way back. */
export function SiteHeader({ isHome = false }: { isHome?: boolean }) {
  return (
    <header className="site-header">
      <ThemeSwatch />
      {!isHome && (
        <Link href="/" className="brand" aria-label={`${site.name}, start page`}>
          {site.name}
        </Link>
      )}
      <nav aria-label="Site">
        <a href={site.repo}>GitHub</a>
        {isHome && <a href="#learn">Who makes this</a>}
      </nav>
    </header>
  );
}
