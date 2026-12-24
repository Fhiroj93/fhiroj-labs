"use client";

import { useEffect, useState } from "react";

interface Props {
  part: "second" | "third";
  day: string;
  night: string;
}

/** A band of colour at the end of a scene, printed with its code like a real swatch. Press it to copy the code. */
export function CopyColour({ part, day, night }: Props) {
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 1600);
    return () => clearTimeout(timer);
  }, [note]);

  async function copy() {
    const colour = document.documentElement.dataset.theme === "dark" ? night : day;
    try {
      await navigator.clipboard.writeText(colour);
      setNote("Copied");
    } catch {
      setNote("Not allowed");
    }
  }

  return (
    <button type="button" className={`band is-${part}`} data-part={part} onClick={copy}>
      <span className="sr-only">Copy the colour </span>
      <span className="band-code" hidden={note !== null}>
        <span className="by-day">{day}</span>
        <span className="by-night">{night}</span>
      </span>
      <span className="band-code" role="status">
        {note}
      </span>
    </button>
  );
}
