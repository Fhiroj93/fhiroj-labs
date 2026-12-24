import type { LoadAct } from "./stage-act";

export const acts = {
  redpen: () => import("./redpen"),
  pegboard: () => import("./pegboard"),
  overlap: () => import("./overlap"),
  heartwood: () => import("./heartwood"),
  switchboard: () => import("./switchboard"),
  tare: () => import("./tare"),
  plumbline: () => import("./plumbline"),
  onesheet: () => import("./onesheet"),
  eyeline: () => import("./eyeline"),
  understudy: () => import("./understudy"),
} satisfies Record<string, LoadAct>;

export type ActName = keyof typeof acts;
