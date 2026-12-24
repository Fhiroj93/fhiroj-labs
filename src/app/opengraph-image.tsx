import { ImageResponse } from "next/og";
import { lettering } from "@/data/lettering";
import { tools } from "@/data/tools";
import { wordmarks } from "@/data/wordmarks";
import { fields, nameHeight, wideFan } from "@/lib/fan/print";
import { anglesFor, weightsFor } from "@/lib/fan/spread";

export const alt = "A fan of ten coloured strips, one for each tool, and the words “Ten free tools. Open source. Pick a colour.”";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const black = "#0b0b0c";
const long = 590;
const wide = wideFan.width * long;
const rivet = { x: 1104, y: 598 };
const angles = anglesFor({ from: wideFan.from, to: wideFan.to, pull: 5, weights: weightsFor(tools.length, []) }, null);

/** The first screen of the site as a picture. All words in it are outlines, so it needs no font. */
export default function OpengraphImage() {
  const lay = (strip: number) => `translate(${rivet.x} ${rivet.y}) rotate(${angles[strip]}) translate(${-long} ${-wide / 2})`;
  const print = (height: number) => `translate(${wideFan.tip * long} ${wideFan.edge * long}) scale(${(height * long) / 1000})`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff" }}>
      <svg width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`}>
        {tools
          .map((tool, i) => (
            <g key={tool.slug} transform={lay(i + 1)}>
              <rect width={long * 1.05} height={wide} rx={7} fill={tool.light.field} />
              <rect x={fields.large * long} width={(fields.small - fields.large) * long} height={wide} fill={tool.light.second} />
              <rect x={fields.small * long} width={(fields.last - fields.small) * long} height={wide} fill={tool.light.third} />
              <path d={wordmarks[tool.repo].path} fill={tool.light.ink} transform={print(nameHeight(wordmarks[tool.repo], wideFan, tools.length))} />
            </g>
          ))
          .reverse()}
        <g transform={lay(0)}>
          <rect width={long * 1.05} height={wide} rx={7} fill={black} />
          <path d={lettering.cover.path} fill="#ffffff" transform={print(0.082)} />
        </g>
        <circle cx={rivet.x} cy={rivet.y} r={14} fill="#ffffff" />
        <circle cx={rivet.x} cy={rivet.y} r={11} fill={black} />
        <path d={lettering.headline.path} fill={black} transform="translate(52 56) scale(0.195)" />
        <path d={lettering.address.path} fill={black} transform="translate(54 552) scale(0.03)" />
      </svg>
    </div>,
    size,
  );
}
