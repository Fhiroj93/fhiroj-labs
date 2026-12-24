"use client";

import { useState } from "react";
import { people } from "@/data/finder";
import { toolBySlug, tools } from "@/data/tools";
import { askFan } from "@/lib/fan/stage";

const stripOf = (slug: string) => 1 + tools.findIndex((tool) => tool.slug === slug);

/** "I am a student and I want to get my first job." The fan answers by raising the strips that help. */
export function Finder() {
  const [who, setWho] = useState(0);
  const [what, setWhat] = useState(0);
  const [isAsked, setAsked] = useState(false);
  const { goals } = people[who];
  const { steps } = goals[what];

  function ask(person: number, goal: number) {
    setWho(person);
    setWhat(goal);
    setAsked(true);
    askFan(people[person].goals[goal].steps.map(({ tool }) => stripOf(tool)));
  }
  function putBack() {
    setAsked(false);
    askFan([]);
  }

  return (
    <>
      <form
        className="finder"
        aria-label="Find the tools for you"
        onSubmit={(event) => {
          event.preventDefault();
          if (isAsked) putBack();
          else ask(who, what);
        }}
      >
        <p>
          <span className="part">I am a</span>{" "}
          <span className="part">
            <Pick label="Who you are" options={people.map(({ person }) => person)} value={who} onPick={(next) => ask(next, 0)} />
          </span>{" "}
          <span className="part">and I want to</span>{" "}
          <span className="part">
            <Pick label="What you want to do" options={goals.map(({ goal }) => goal)} value={what} onPick={(next) => ask(who, next)} />.
          </span>
        </p>
        <button type="submit" className="key">
          <span>{isAsked ? "Show all ten" : "Show me the tools"}</span>
        </button>
      </form>
      <div className="answer" role="status" data-list>
        {isAsked && (
          <ol>
            {steps.map(({ tool, why }, i) => (
              <li key={tool} style={{ "--i": i } as React.CSSProperties}>
                <a href={`#${tool}`}>
                  <b className="place">{i + 1}</b> <span className="tool">{toolBySlug(tool).name}</span> <span className="why">{why}</span>
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

/** A real select lies invisibly on top of the word, so phones show their own picker and the word can be as long as it likes. */
function Pick({ label, options, value, onPick }: { label: string; options: readonly string[]; value: number; onPick: (value: number) => void }) {
  return (
    <span className="pick">
      <span aria-hidden="true">{options[value]}</span>
      <select aria-label={label} value={value} onChange={(event) => onPick(Number(event.target.value))}>
        {options.map((option, i) => (
          <option key={option} value={i}>
            {option}
          </option>
        ))}
      </select>
    </span>
  );
}
