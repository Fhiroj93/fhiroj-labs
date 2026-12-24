"use client";

import { useEffect } from "react";
import { PlainPage } from "@/components/site/plain-page";
import { site } from "@/config/site";

export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <PlainPage title="Something slipped off the rivet.">
      <p>This page broke while it was being put together. It is not your fault.</p>
      <button type="button" className="key" onClick={reset}>
        <span>Try again</span>
      </button>
      <p>
        If it happens again, please <a href={`${site.repo}/issues/new`}>tell us about it</a>.
      </p>
    </PlainPage>
  );
}
