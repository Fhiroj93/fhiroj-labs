import type { Slug } from "./tools";

/**
 * The finder reads: "I am a [person] and I want to [goal]."
 * The steps are in the order to use the tools, with one short reason for each. Keep a goal under 26 characters,
 * because on a phone it has to fit beside the fan.
 */
export interface Step {
  tool: Slug;
  why: string;
}

export interface Goal {
  goal: string;
  steps: readonly Step[];
}

export interface Person {
  person: string;
  goals: readonly Goal[];
}

export const people: readonly Person[] = [
  {
    person: "student",
    goals: [
      {
        goal: "get my first job",
        steps: [
          { tool: "redpen", why: "Fix the weak lines in your résumé." },
          { tool: "overlap", why: "See which adverts fit you." },
          { tool: "eyeline", why: "Make your profile say the same." },
          { tool: "understudy", why: "Practise your answers out loud." },
        ],
      },
      {
        goal: "show my projects",
        steps: [
          { tool: "heartwood", why: "See what your repository is missing." },
          { tool: "onesheet", why: "Put the projects on a page of your own." },
          { tool: "plumbline", why: "Check the page before you share it." },
        ],
      },
      {
        goal: "learn how APIs work",
        steps: [
          { tool: "switchboard", why: "Take the six short lessons." },
          { tool: "pegboard", why: "Open up the JSON and tokens you get." },
        ],
      },
      {
        goal: "write better prompts",
        steps: [{ tool: "tare", why: "See what weakens a prompt, and what it costs." }],
      },
    ],
  },
  {
    person: "job seeker",
    goals: [
      {
        goal: "get more replies",
        steps: [
          { tool: "overlap", why: "Apply where you fit, and say it their way." },
          { tool: "redpen", why: "Make every line show what you did." },
          { tool: "eyeline", why: "Put the right words where people look." },
        ],
      },
      {
        goal: "pass the interview",
        steps: [
          { tool: "overlap", why: "Know what they ask for and what you lack." },
          { tool: "understudy", why: "Rehearse with a clock and get notes." },
        ],
      },
      {
        goal: "fix my LinkedIn profile",
        steps: [
          { tool: "eyeline", why: "See what gets read and what gets skipped." },
          { tool: "onesheet", why: "Make a page that your profile can link to." },
        ],
      },
      {
        goal: "know what to learn",
        steps: [{ tool: "overlap", why: "Paste an advert and get a learning plan." }],
      },
    ],
  },
  {
    person: "developer",
    goals: [
      {
        goal: "test an API",
        steps: [
          { tool: "switchboard", why: "Send the request and read the answer." },
          { tool: "pegboard", why: "Decode the token, format the JSON." },
        ],
      },
      {
        goal: "understand a repository",
        steps: [{ tool: "heartwood", why: "Read its history, its parts and its risks." }],
      },
      {
        goal: "launch a website",
        steps: [
          { tool: "plumbline", why: "Find what leans before visitors do." },
          { tool: "heartwood", why: "Check the code behind it for known problems." },
        ],
      },
      {
        goal: "spend less on AI",
        steps: [{ tool: "tare", why: "Weigh the prompt and compare prices." }],
      },
    ],
  },
  {
    person: "freelancer",
    goals: [
      {
        goal: "win new clients",
        steps: [
          { tool: "onesheet", why: "Show your work on a page you own." },
          { tool: "eyeline", why: "Let your headline say what you do." },
          { tool: "plumbline", why: "Check a client’s site and offer to fix it." },
        ],
      },
      {
        goal: "take over old code",
        steps: [
          { tool: "heartwood", why: "See what is healthy and what is not." },
          { tool: "plumbline", why: "Check the site that people see." },
        ],
      },
      {
        goal: "hand over a good site",
        steps: [{ tool: "plumbline", why: "Fix what it finds, then send the report." }],
      },
      {
        goal: "do small jobs faster",
        steps: [{ tool: "pegboard", why: "Paste it, and the right tool comes to you." }],
      },
    ],
  },
  {
    person: "teacher",
    goals: [
      {
        goal: "explain how APIs work",
        steps: [
          { tool: "switchboard", why: "Place a call where everybody can see it." },
          { tool: "pegboard", why: "Take the answer apart together." },
        ],
      },
      {
        goal: "help a class find jobs",
        steps: [
          { tool: "redpen", why: "Everybody marks their own résumé." },
          { tool: "overlap", why: "Compare it with a real advert." },
          { tool: "understudy", why: "Practise answers out loud, at their own pace." },
        ],
      },
      {
        goal: "review student projects",
        steps: [
          { tool: "heartwood", why: "See how healthy each repository is." },
          { tool: "plumbline", why: "Check the website that came out of it." },
        ],
      },
      {
        goal: "teach how AI reads",
        steps: [{ tool: "tare", why: "Watch a sentence fall apart into tokens." }],
      },
    ],
  },
];
