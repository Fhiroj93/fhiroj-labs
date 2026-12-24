import type { ComponentProps, ComponentType } from "react";
import { Display } from "@/components/fan/display";
import { Fan } from "@/components/fan/fan";
import { FanHand } from "@/components/fan/fan-hand";
import { Finder } from "@/components/fan/finder";
import { EyelineArt } from "@/components/scenes/art/eyeline";
import { HeartwoodArt } from "@/components/scenes/art/heartwood";
import { OnesheetArt } from "@/components/scenes/art/onesheet";
import { OverlapArt } from "@/components/scenes/art/overlap";
import { PegboardArt } from "@/components/scenes/art/pegboard";
import { PlumblineArt } from "@/components/scenes/art/plumbline";
import { RedpenArt } from "@/components/scenes/art/redpen";
import { SwitchboardArt } from "@/components/scenes/art/switchboard";
import { TareArt } from "@/components/scenes/art/tare";
import { UnderstudyArt } from "@/components/scenes/art/understudy";
import { Scene } from "@/components/scenes/scene";
import { Learn } from "@/components/site/learn";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Together } from "@/components/site/together";
import { tools, type Slug } from "@/data/tools";

/** The small live piece of every tool, and where the words stand next to it. */
const scenes: Record<Slug, { layout: ComponentProps<typeof Scene>["layout"]; Art: ComponentType }> = {
  redpen: { layout: "side", Art: RedpenArt },
  pegboard: { layout: "wide", Art: PegboardArt },
  overlap: { layout: "side", Art: OverlapArt },
  heartwood: { layout: "flip", Art: HeartwoodArt },
  switchboard: { layout: "wide", Art: SwitchboardArt },
  tare: { layout: "flip", Art: TareArt },
  plumbline: { layout: "side", Art: PlumblineArt },
  onesheet: { layout: "wide", Art: OnesheetArt },
  eyeline: { layout: "over", Art: EyelineArt },
  understudy: { layout: "side", Art: UnderstudyArt },
};

export default function Home() {
  return (
    <>
      <SiteHeader isHome />
      <main id="main">
        <section className="hero" data-hero>
          <Display />
          <Finder />
          <Fan />
          <FanHand />
        </section>
        {tools.map((tool) => {
          const { layout, Art } = scenes[tool.slug];
          return (
            <Scene key={tool.slug} tool={tool} layout={layout}>
              <Art />
            </Scene>
          );
        })}
        <Together />
        <Learn />
      </main>
      <SiteFooter />
    </>
  );
}
