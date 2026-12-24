import type { CSSProperties } from "react";
import type { Tool } from "@/data/tools";

/** How light a colour looks, from 0 to 1, by the formula of the accessibility guidelines. */
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white, whichever is easier to read on this colour. */
const readableOn = (hex: string) => (luminance(hex) > 0.18 ? "#0b0b0c" : "#ffffff");

/** Hands the colours of a tool to the style sheet. The class `paint` picks the light or the dark ones. */
export function paint({ light, dark }: Pick<Tool, "light" | "dark">, more: Record<string, string | number> = {}): CSSProperties {
  const colours = Object.entries({ day: light, night: dark }).flatMap(([time, palette]) => [
    [`--field-${time}`, palette.field],
    [`--ink-${time}`, palette.ink],
    [`--second-${time}`, palette.second],
    [`--on-second-${time}`, palette.onSecond],
    [`--third-${time}`, palette.third],
    [`--on-third-${time}`, readableOn(palette.third)],
  ]);
  return { ...Object.fromEntries(colours), ...more } as CSSProperties;
}
