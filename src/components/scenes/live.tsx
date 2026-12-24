"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { acts, type ActName } from "@/lib/acts";
import { stageAct } from "@/lib/acts/stage-act";

/**
 * Brings a drawing to life. The drawing itself is plain markup and is there without any script. Its code is loaded
 * when the visitor comes near, runs only while the drawing is on the screen, and goes to sleep when nothing moves.
 */
export function Live({ act, className, children }: { act: ActName; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => stageAct(root.current!, acts[act]), [act]);
  return (
    <div ref={root} className={className} data-act={act}>
      {children}
    </div>
  );
}
