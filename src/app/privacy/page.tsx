import type { Metadata } from "next";
import { PlainPage } from "@/components/site/plain-page";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site knows about you: nothing.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <PlainPage title="What this site knows about you">
      <h2>Nothing you type leaves this page</h2>
      <p>The small things to play with on the start page run in your browser. What you type there, such as your name in the printing press, is not sent or saved anywhere.</p>
      <h2>One word stays in your browser</h2>
      <p>It is “light” or “dark”, if you have flipped the switch at the top. There are no cookies, no accounts, no ads and no tracking.</p>
      <h2>What the hosting company sees</h2>
      <p>This site runs on Vercel, which keeps technical logs for a short time. They can hold your IP address and the page you asked for, as with every website.</p>
      <h2>The ten tools</h2>
      <p>Each tool is a website of its own with its own privacy page. Read it there before you paste something important. Some tools have to ask another server to do their work, and their pages say which one and why.</p>
      <h2>Questions</h2>
      <p>
        Write to <a href={`mailto:${site.author.email}`}>{site.author.email}</a>, or <a href={site.repo}>read the code</a>. Everything on this page can be checked there.
      </p>
    </PlainPage>
  );
}
