"use client";

import { useEffect, useRef } from "react";
import { FanStage, setFan } from "@/lib/fan/stage";

/** Puts the fan of this section into the visitor's hand. Draws nothing itself. */
export function FanHand() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const hero = anchor.current?.closest<HTMLElement>("[data-hero]");
    if (!hero) return;
    const stage = new FanStage(hero);
    setFan(stage);
    return () => {
      setFan(null);
      stage.destroy();
    };
  }, []);
  return <span ref={anchor} hidden />;
}
