import { paint } from "@/components/paint";
import { Wordmark } from "@/components/wordmark";
import { site } from "@/config/site";
import { tools } from "@/data/tools";
import { wordmarks } from "@/data/wordmarks";
import { nameHeight, tallFan, wideFan } from "@/lib/fan/print";

/** The ten strips under their cover: a plain list of links. The style sheet fans it out, FanStage lets you play with it. */
export function Fan() {
  return (
    <nav className="fan" data-fan aria-label="The ten tools">
      <ul>
        <li className="strip cover" data-strip style={paintless(0)}>
          <a href="#learn">
            <span className="cover-name">{site.name}</span>
            <span className="sr-only">, who makes these tools. </span>
            <span className="cover-note">Slide across the strips. Press one to open it.</span>
          </a>
        </li>
        {tools.map((tool, i) => {
          const mark = wordmarks[tool.repo];
          const size = {
            "--name": nameHeight(mark, wideFan, tools.length).toFixed(4),
            "--name-tall": nameHeight(mark, tallFan, tools.length).toFixed(4),
            "--ratio": mark.width / 1000,
          };
          return (
            <li key={tool.slug} className="strip paint" data-strip style={paint(tool, { "--i": i + 1 })}>
              <a href={`#${tool.slug}`}>
                <span className="sr-only">{tool.name}: </span>
                <Wordmark repo={tool.repo} className="name" data-name style={size as React.CSSProperties} />
                <span className="print" style={size as React.CSSProperties}>
                  <span className="line">{tool.line}</span>
                  <span className="address" aria-hidden="true">{`${tool.repo}.vercel.app`}</span>
                </span>
                <span className="code" aria-hidden="true">
                  <span className="by-day">{tool.light.second}</span>
                  <span className="by-night">{tool.dark.second}</span>
                </span>
              </a>
              <b className="badge" data-badge aria-hidden="true" />
            </li>
          );
        })}
      </ul>
      <span className="rivet" data-rivet aria-hidden="true" />
    </nav>
  );
}

const paintless = (i: number) => ({ "--i": i }) as React.CSSProperties;
