/** Seven of Pegboard's tools, each with something to try and what the board says about it. */
export const plates = [
  { id: "braces", name: "JSON", sample: '{ "name": "Asha", "year": 2 }', verdict: "That is JSON. You need the formatter that also finds mistakes." },
  { id: "jwt", name: "JWT decoder", sample: "eyJhbGciOiJub25lIn0.eyJuYW1lIjoiQXNoYSJ9.", verdict: "That is a token. You need the decoder that shows what is inside." },
  { id: "hash", name: "Hashes", sample: "5d41402abc4b2a76b9719d911017c592", verdict: "That is a hash. You need the hash maker to compare it." },
  { id: "sixtyFour", name: "Base64", sample: "aGVsbG8gd29ybGQ=", verdict: "That is Base64. You need the decoder that turns it back into text." },
  { id: "percent", name: "URLs", sample: "caf%C3%A9%20menu", verdict: "That is part of a web address. You need the tool that reads it." },
  { id: "sql", name: "SQL", sample: "select name from students where year = 2", verdict: "That is SQL. You need the formatter that puts it in order." },
  { id: "cases", name: "Case converter", sample: "my_first_variable", verdict: "That is text. You need the tool that writes it as camelCase, in capitals and more." },
] as const;

export type PlateId = (typeof plates)[number]["id"];

function isJson(text: string) {
  try {
    return typeof JSON.parse(text) === "object";
  } catch {
    return false;
  }
}

/** What Pegboard does, in small: a few rules, from the strictest to the loosest. The first one that fits wins. */
export function guess(typed: string): PlateId | null {
  const text = typed.trim();
  if (!text) return null;
  if (isJson(text)) return "braces";
  if (/^eyJ[\w-]+\.[\w-]+\.[\w-]*$/.test(text)) return "jwt";
  if (/^(?:[0-9a-f]{32}|[0-9a-f]{40}|[0-9a-f]{64})$/i.test(text)) return "hash";
  if (/^(?:select|insert into|update|delete from|create table)\s/i.test(text)) return "sql";
  if (/%[0-9a-f]{2}/i.test(text)) return "percent";
  // Four letters carry three bytes, so real Base64 has a length that divides by four. Plain words rarely have signs in them.
  if (/^[A-Za-z0-9+/]{8,}={0,2}$/.test(text) && text.length % 4 === 0 && /[0-9+/=]/.test(text)) return "sixtyFour";
  return "cases";
}
