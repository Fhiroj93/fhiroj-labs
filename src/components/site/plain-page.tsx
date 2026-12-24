import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Pages with nothing but text on them. */
export function PlainPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="plain-page">
        <h1>{title}</h1>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
