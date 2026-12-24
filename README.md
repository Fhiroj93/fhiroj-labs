# Fhiroj Labs

Ten free web tools for students, job seekers and developers. No account, open source, MIT licence. This repository is their home page: a swatch book in which every tool is a colour.

| Light | Dark |
| --- | --- |
| ![The first screen by day: a fan of ten coloured strips, each with the name of a tool, and the words "Ten free tools. Open source. Pick a colour."](docs/light.png) | ![The same fan by night](docs/dark.png) |

**Open it:** https://fhiroj-labs.vercel.app

## The ten tools

| Tool | What it does | Open it | Code |
| --- | --- | --- | --- |
| **Redpen** | Marks the weak words in your résumé. | [redpen-resume.vercel.app](https://redpen-resume.vercel.app) | [redpen-resume](https://github.com/Fhiroj93/redpen-resume) |
| **Pegboard** | Small developer tools on one big board. | [pegboard-devtools.vercel.app](https://pegboard-devtools.vercel.app) | [pegboard-devtools](https://github.com/Fhiroj93/pegboard-devtools) |
| **Overlap** | Shows how well you fit a job. | [overlap-jobmatch.vercel.app](https://overlap-jobmatch.vercel.app) | [overlap-jobmatch](https://github.com/Fhiroj93/overlap-jobmatch) |
| **Heartwood** | Reads a GitHub repository for you. | [heartwood-repo.vercel.app](https://heartwood-repo.vercel.app) | [heartwood-repo](https://github.com/Fhiroj93/heartwood-repo) |
| **Switchboard** | Sends API requests and explains the answers. | [switchboard-apilab.vercel.app](https://switchboard-apilab.vercel.app) | [switchboard-apilab](https://github.com/Fhiroj93/switchboard-apilab) |
| **Tare** | Weighs your prompt in tokens. | [tare-promptlab.vercel.app](https://tare-promptlab.vercel.app) | [tare-promptlab](https://github.com/Fhiroj93/tare-promptlab) |
| **Plumbline** | Checks a website and explains the fixes. | [plumbline-webcheck.vercel.app](https://plumbline-webcheck.vercel.app) | [plumbline-webcheck](https://github.com/Fhiroj93/plumbline-webcheck) |
| **Onesheet** | Makes you a portfolio website. | [onesheet-portfolio.vercel.app](https://onesheet-portfolio.vercel.app) | [onesheet-portfolio](https://github.com/Fhiroj93/onesheet-portfolio) |
| **Eyeline** | Shows what gets read on your profile. | [eyeline-profile.vercel.app](https://eyeline-profile.vercel.app) | [eyeline-profile](https://github.com/Fhiroj93/eyeline-profile) |
| **Understudy** | Lets you practise job interviews. | [understudy-interview.vercel.app](https://understudy-interview.vercel.app) | [understudy-interview](https://github.com/Fhiroj93/understudy-interview) |

What they share: they are free and need no account. The work happens in your browser wherever that is possible, and the privacy page of each tool says when it has to ask a server. AI is optional and uses your own key, which stays in the memory of the open tab.

## What this site does

- Shows the ten tools as a fan. Slide across it with the mouse, a thumb or the arrow keys, and press a strip to open it. Without JavaScript it is still a list of ten links.
- Answers "I am a student and I want to get my first job" with the right tools in the right order. There are five people with four goals each.
- Gives every tool one screen in its own colours, with something small to play with: a red pencil, a pegboard, a tree that grows, a scale for words, a curtain.

It has no server of its own, no cookies and no tracking. Nothing you type is sent anywhere.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/Fhiroj93/fhiroj-labs.git
cd fhiroj-labs
corepack enable        # makes pnpm available
pnpm install
pnpm dev               # open http://localhost:3000
```

There are no environment variables to set. Before you send a change, run `pnpm check` (lint, types, unit tests, build). The browser tests run with `pnpm build` and then `pnpm e2e`.

## How to add a tool

1. Add an entry to `src/data/tools.ts`: name, address, three lines for the headline, and its colours in light and dark. The fan makes room for it by itself.
2. Add one line to `names` in `scripts/cut-lettering.mjs` and run `pnpm lettering`. It turns the name into an outline, so no font has to be loaded.
3. Draw its small live piece in `src/components/scenes/art`, and put what moves into `src/lib/acts`. The one for Overlap is a good example to copy.
4. Choose a layout for it in `src/app/page.tsx`, and give it an edge in `src/app/styles/edges.css`.
5. If it helps somebody with a goal, add it to `src/data/finder.ts`.

`pnpm test` tells you if a line is too long or a colour is too pale to read.

## Put up your own copy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Fhiroj93/fhiroj-labs)

Your name, links and address are in `src/config/site.ts`.

## Where things are

```
src/data               the tools, the finder, and names as outlines
src/lib/fan            where the strips lie, how they follow the hand, how one becomes the page
src/lib/acts           what moves in each scene, loaded only when you come near
src/lib/motion         one frame loop, springs, a cord, dragging
src/components/fan     headline, finder, fan
src/components/scenes  the frame of a scene and the ten drawings
src/app/styles         one file for each scene
tests, e2e             unit tests and four browser tests
```

Ideas for what comes next are in the [roadmap](ROADMAP.md). How to send a change is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence and author

[MIT](LICENSE). The typeface is a cut-down Mona Sans, and the printed name in Onesheet's scene is set in Rozha One. Both are free under the SIL Open Font License, see `src/app/fonts/OFL.txt`.

Made by [Fhiroj Shaik](https://github.com/Fhiroj93): [free AI courses](https://learn-with-fhiroj-courses.netlify.app/), [YouTube](https://www.youtube.com/@lwf_123f), [Instagram](https://www.instagram.com/learn.with.fhiroj/), [email](mailto:fhirojshaik231@gmail.com).
