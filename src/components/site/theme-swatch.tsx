"use client";

import { useTheme } from "@/lib/theme";

/** The new page swings in round the rivet in the corner, like one more strip. */
function swing() {
  const far = 260;
  const corner = "100% 100%";
  const at = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `calc(100% - ${(Math.cos(angle) * far).toFixed(1)}vmax) calc(100% - ${(Math.sin(angle) * far).toFixed(1)}vmax)`;
  };
  // A wedge that opens from the bottom edge to the right edge. Its far side is always outside the window.
  const frames = Array.from({ length: 13 }, (_, i) => {
    const open = -4 + (i / 12) * 98;
    return { clipPath: `polygon(${corner}, ${at(-4)}, ${at((open - 4) / 2)}, ${at(open)})` };
  });
  document.documentElement.animate(frames, { duration: 720, easing: "cubic-bezier(0.5, 0, 0.1, 1)", pseudoElement: "::view-transition-new(root)" });
}

/** A black and white swatch on a nail. It shows the side you would get, and flips when you press it. */
export function ThemeSwatch() {
  const { theme, setTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="swatch" aria-label={`Switch to ${next} colours`} onClick={() => void setTheme(next, swing)}>
      <span className="swatch-card" aria-hidden="true">
        <span className="swatch-side is-dark">Dark</span>
        <span className="swatch-side is-light">Light</span>
      </span>
    </button>
  );
}
