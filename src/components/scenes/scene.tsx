import type { ReactNode } from "react";
import { paint } from "@/components/paint";
import { Wordmark } from "@/components/wordmark";
import { codeAddress, lessonAddress, liveAddress, type Tool } from "@/data/tools";
import { wordmarks } from "@/data/wordmarks";
import { CopyColour } from "./copy-colour";

interface Props {
  tool: Tool;
  /** `side` puts the words next to the picture, `wide` below it, `over` above it. */
  layout: "side" | "flip" | "wide" | "over";
  children: ReactNode;
}

/** One tool on one screen: a swatch as large as the page, with something to play with and the way to the tool. */
export function Scene({ tool, layout, children }: Props) {
  const { slug, name, what, who, learn, where, light, dark, repo } = tool;
  return (
    <section id={slug} className="scene paint" data-scene={slug} data-layout={layout} style={paint(tool, { "--ratio": wordmarks[repo].width / 1000 })} aria-labelledby={`${slug}-name`}>
      <span className="scene-edge" aria-hidden="true" />
      <div className="field" data-part="field">
        <h2 id={`${slug}-name`} className="mark" tabIndex={-1}>
          <Wordmark repo={repo} data-part="mark" />
          <span className="sr-only">{name}</span>
        </h2>
        <div className="play">{children}</div>
        <div className="words">
          <p className="what">{what}</p>
          <div className="more">
            <p>{who}</p>
            <p>
              <strong>In its code:</strong> {lowerFirst(learn)} <a href={lessonAddress(tool)}><Path of={where} /></a>
            </p>
          </div>
          <p className="doors">
            <a className="key" href={liveAddress(tool)}>
              <span>Open {name}</span>
            </a>
            <a className="plain" href={codeAddress(tool)}>
              Read the code
            </a>
          </p>
        </div>
      </div>
      <CopyColour part="second" day={light.second} night={dark.second} />
      <CopyColour part="third" day={light.third} night={dark.third} />
    </section>
  );
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** A path may break after each slash. */
const Path = ({ of }: { of: string }) => (
  <>
    {of.split("/").map((part, i) => (
      <span key={part}>
        {i > 0 && "/"}
        {i > 0 && <wbr />}
        {part}
      </span>
    ))}
  </>
);
