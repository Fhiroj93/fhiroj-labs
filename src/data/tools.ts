/**
 * Everything this site says about a tool. To add one to the collection, add an entry here and its name to
 * scripts/cut-lettering.mjs. The order is the order of the strips in the fan: a walk round the colour wheel.
 */

/** Colours copied from the tool itself. `field` is the large colour of the strip, `ink` is what is printed on it. */
export interface Palette {
  field: string;
  ink: string;
  second: string;
  onSecond: string;
  third: string;
}

export interface Tool {
  /** Name of the repository. The live address is made from it as well. */
  repo: keyof typeof import("./wordmarks").wordmarks;
  /** The address of its scene on this page, for example /#redpen */
  slug: string;
  name: string;
  /** What the headline says while this strip is up. Three lines of at most 16 characters. */
  says: readonly [string, string, string];
  /** The small print on the strip. */
  line: string;
  what: string;
  who: string;
  /** One thing the code can teach, and the file or folder where it is. */
  learn: string;
  where: string;
  light: Palette;
  dark: Palette;
}

export const tools = [
  {
    repo: "redpen-resume",
    slug: "redpen",
    name: "Redpen",
    says: ["Your résumé,", "marked up by a", "strict editor."],
    line: "Marks the weak words in your résumé.",
    what: "Drop in your résumé. A red pencil marks the weak words on your own page, says why, and shows a better line.",
    who: "For everyone who sends out a résumé.",
    learn: "How a PDF turns into text inside the browser, without an upload.",
    where: "src/lib/documents",
    light: { field: "#d3221a", ink: "#fbfbf8", second: "#fbfbf8", onSecond: "#26282d", third: "#26282d" },
    dark: { field: "#b01c15", ink: "#f6efe9", second: "#ecebe6", onSecond: "#26282d", third: "#ff6a5c" },
  },
  {
    repo: "pegboard-devtools",
    slug: "pegboard",
    name: "Pegboard",
    says: ["Paste anything.", "It picks the", "right tool."],
    line: "Small developer tools on one big board.",
    what: "Paste a token, some JSON, a date or a colour. Pegboard sees what it is and hands you the right tool. There are more than 30.",
    who: "For developers and everyone who is learning to code.",
    learn: "How a few small rules can tell what a piece of text is.",
    where: "src/lib/detect",
    light: { field: "#ff5a1f", ink: "#1c1a17", second: "#1c1a17", onSecond: "#f2f3f0", third: "#f2f3f0" },
    dark: { field: "#1c1a17", ink: "#ff6b35", second: "#ff6b35", onSecond: "#1c1a17", third: "#f2f3f0" },
  },
  {
    repo: "overlap-jobmatch",
    slug: "overlap",
    name: "Overlap",
    says: ["You, the job,", "and where the", "two meet."],
    line: "Shows how well you fit a job.",
    what: "Put your résumé next to a job advert. See how well they fit, which line proves it, what is missing and what to learn first.",
    who: "For people who ask themselves if they should apply.",
    learn: "How to place two circles so that they share an exact area.",
    where: "src/lib/overlap/geometry.ts",
    light: { field: "#ffd23f", ink: "#3b0a1e", second: "#ff7ab6", onSecond: "#3b0a1e", third: "#ff642d" },
    dark: { field: "#2a0716", ink: "#ffd23f", second: "#ff7ab6", onSecond: "#2a0716", third: "#ff642d" },
  },
  {
    repo: "heartwood-repo",
    slug: "heartwood",
    name: "Heartwood",
    says: ["Read a repo", "like the rings", "of a tree."],
    line: "Reads a GitHub repository for you.",
    what: "Paste a GitHub address. Its history grows into a slice of wood, and a report says what is healthy, what is not and what to fix first.",
    who: "For developers, and for students who want a better first repository.",
    learn: "How to draw wood from plain numbers.",
    where: "src/lib/slice",
    light: { field: "#dce6d3", ink: "#14342a", second: "#14342a", onSecond: "#dce6d3", third: "#e3be86" },
    dark: { field: "#0c1f18", ink: "#dce6d3", second: "#e3be86", onSecond: "#3b170b", third: "#8a3d1c" },
  },
  {
    repo: "switchboard-apilab",
    slug: "switchboard",
    name: "Switchboard",
    says: ["Place an API", "call and watch", "it connect."],
    line: "Sends API requests and explains the answers.",
    what: "Send a request to an API and watch it connect. The answer comes back with its meaning in plain words. Six short lessons start from zero.",
    who: "For everyone who works with APIs, or wants to know what they are.",
    learn: "How a server can safely fetch an address that a stranger typed.",
    where: "src/lib/server",
    light: { field: "#3db4ab", ink: "#0a2023", second: "#0a2023", onSecond: "#ddf0ed", third: "#ff6246" },
    dark: { field: "#0a2023", ink: "#5ccbc2", second: "#3db4ab", onSecond: "#0a2023", third: "#ff6246" },
  },
  {
    repo: "tare-promptlab",
    slug: "tare",
    name: "Tare",
    says: ["Weigh a prompt", "before you", "pay for it."],
    line: "Weighs your prompt in tokens.",
    what: "Your prompt falls apart into tokens and lands on a scale. See what it weighs, what it costs, and how to write it better.",
    who: "For everyone who works with AI models.",
    learn: "How a model cuts text into tokens.",
    where: "src/lib/tokens",
    light: { field: "#bfe3ff", ink: "#3b2015", second: "#3b2015", onSecond: "#bfe3ff", third: "#ffffff" },
    dark: { field: "#21110a", ink: "#bfe3ff", second: "#bfe3ff", onSecond: "#3b2015", third: "#ffffff" },
  },
  {
    repo: "plumbline-webcheck",
    slug: "plumbline",
    name: "Plumbline",
    says: ["Is your website", "straight? Drop", "a line and see."],
    line: "Checks a website and explains the fixes.",
    what: "Type the address of a website. Plumbline draws the page, shows how far it leans, and explains how to fix each thing it found.",
    who: "For freelancers, students and everyone who puts a site online.",
    learn: "How a server can report its progress step by step while it works.",
    where: "src/app/api/check",
    light: { field: "#1b3fd6", ink: "#e7e9e4", second: "#e7e9e4", onSecond: "#0a1440", third: "#e8ae2e" },
    dark: { field: "#15309f", ink: "#d6deff", second: "#d6deff", onSecond: "#0a1440", third: "#e8ae2e" },
  },
  {
    repo: "onesheet-portfolio",
    slug: "onesheet",
    name: "Onesheet",
    says: ["Your name in", "big type, on a", "site you own."],
    line: "Makes you a portfolio website.",
    what: "Start from your name, a résumé or a GitHub profile. Choose one of four designs and take home a finished portfolio website as files.",
    who: "For students and freelancers who need a page of their own.",
    learn: "How to put what people type into a page without letting it run as code.",
    where: "src/lib/site",
    light: { field: "#c9b8ff", ink: "#1f1030", second: "#ff5233", onSecond: "#1f1030", third: "#1f1030" },
    dark: { field: "#1f1030", ink: "#c9b8ff", second: "#c9b8ff", onSecond: "#1f1030", third: "#ff5233" },
  },
  {
    repo: "eyeline-profile",
    slug: "eyeline",
    name: "Eyeline",
    says: ["Your profile,", "as a recruiter", "sees it."],
    line: "Shows what gets read on your profile.",
    what: "Paste your LinkedIn profile or drop its PDF. See which words get read and which get skipped, then fix the headline and the About.",
    who: "For students and job seekers with a LinkedIn profile.",
    learn: "How to guess, word by word, where an eye will rest.",
    where: "src/lib/gaze",
    light: { field: "#f6c9cf", ink: "#3f4019", second: "#3f4019", onSecond: "#f6c9cf", third: "#fcedef" },
    dark: { field: "#1d1e0b", ink: "#f6c9cf", second: "#f6c9cf", onSecond: "#1d1e0b", third: "#3f4019" },
  },
  {
    repo: "understudy-interview",
    slug: "understudy",
    name: "Understudy",
    says: ["Rehearse the", "interview before", "it is real."],
    line: "Lets you practise job interviews.",
    what: "Pick a role, the curtain opens, and you answer interview questions out loud or by typing. Afterwards you get notes on what you said.",
    who: "For everyone with an interview coming up.",
    learn: "How to run code that a visitor typed, so that an endless loop cannot freeze the page.",
    where: "public/runner",
    light: { field: "#5e0b27", ink: "#ffe2a8", second: "#ffe2a8", onSecond: "#5e0b27", third: "#fbefe6" },
    dark: { field: "#520922", ink: "#ffe2a8", second: "#ffe2a8", onSecond: "#2a0412", third: "#fbefe6" },
  },
] as const satisfies readonly Tool[];

export type Slug = (typeof tools)[number]["slug"];

const github = "https://github.com/Fhiroj93";
export const liveAddress = ({ repo }: Pick<Tool, "repo">) => `https://${repo}.vercel.app`;
export const codeAddress = ({ repo }: Pick<Tool, "repo">) => `${github}/${repo}`;

/** The place in the code that a scene points at. GitHub has one kind of address for files and one for folders. */
export const lessonAddress = ({ repo, where }: Pick<Tool, "repo" | "where">) => `${codeAddress({ repo })}/${/\.\w+$/.test(where) ? "blob" : "tree"}/main/${where}`;

export const toolBySlug = (slug: Slug): Tool => tools.find((tool) => tool.slug === slug)!;
