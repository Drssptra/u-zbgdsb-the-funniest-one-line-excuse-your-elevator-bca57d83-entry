// The Funniest One-Line Excuse Your Elevator Gave for Stopping Between Floors
//
// A dependency-free, deterministic Node 22 program. It assembles exactly
// one original line of English from fixed fragments, validates that line
// against every rule of the competition, writes it (with no trailing
// newline) to $MAKEFUN_OUTPUT_DIR/entry.txt, re-reads the file to verify
// the bytes on disk, and echoes the line to stdout.
//
// How the joke is built
// ----------------------
// The brief asks for the elevator's own first-person voice, one concrete
// petty detail, and a punchline in the back half of the line. Generic
// "I needed a break" excuses lose, so the line is built around a specific
// grudge that only a machine could hold:
//
//   1. The confession. "I stopped between 4 and 5 on purpose:" — the
//      elevator does not pretend this was a malfunction. Admitting intent
//      immediately gives it a personality: stubborn, deliberate, and a
//      little bit proud of itself. Naming the exact floors it is parked
//      between grounds the scene in one concrete image instead of a
//      vague "somewhere in the building".
//
//   2. The grievance. "the kid on 5 treats my panel like a piano" — this
//      is the petty detail. Every reader has watched a small child mash
//      every button in an elevator, and the piano metaphor turns that
//      familiar annoyance into the elevator's personal insult: its panel
//      is an instrument being played badly, by someone who never asked.
//      The kid has a floor, the panel has a role, and the grudge has a
//      history — this is clearly not the first recital.
//
//   3. The punchline. "and today I am not his recital." — the back half
//      of the line pays off the piano image. The elevator refuses the
//      performance, not the passenger: it will carry people all day, but
//      it will not be played. "Today" implies there were other days when
//      it endured the concert, which makes the refusal feel earned, and
//      the flat, dignified tone of a machine filing a formal complaint
//      is where the humour sits.
//
// The three fragments below mirror those three beats, so the structure
// of the joke is visible in the structure of the code. Joining fixed
// fragments (rather than storing one opaque string) keeps the program
// honest about being a tiny deterministic assembler, and it makes any
// accidental edit to a single beat easy to spot in review.
//
// Validation
// ----------
// Before anything is written, the assembled line is checked against
// every stated rule: it must be a single line (no newline or carriage
// return anywhere), at most 160 characters, free of tabs and of leading
// or trailing padding, and not wrapped in quotation marks. If any check
// fails the program throws and writes nothing, because a malformed entry
// is worse than a loud failure. After writing, the file is re-read and
// compared byte-for-byte with the intended line, which also proves no
// trailing newline was added by the write path.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The three beats of the joke, in order: confession, grievance, punchline.
const confession = "I stopped between 4 and 5 on purpose:";
const grievance = "the kid on 5 treats my panel like a piano,";
const punchline = "and today I am not his recital.";

// Assemble the single judged line from its fixed fragments.
const line = [confession, grievance, punchline].join(" ");

// --- Validation: fail loudly rather than emit a malformed entry. ---

// Rule: exactly one line — no line breaks of either flavour.
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("entry must be exactly one line");
}

// Rule: 160 characters or fewer.
if (line.length > 160) {
  throw new Error(`entry is ${line.length} characters, over the 160 limit`);
}

// Rule: no tabs and no leading/trailing padding.
if (line.includes("\t") || line !== line.trim()) {
  throw new Error("entry must not contain tabs or surrounding padding");
}

// Rule: no quotation marks wrapped around the whole line.
const first = line.charAt(0);
const last = line.charAt(line.length - 1);
if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
  throw new Error("entry must not be wrapped in quotation marks");
}

// Rule: the line must actually say something.
if (line.length === 0) {
  throw new Error("entry must not be empty");
}

// --- Output: write entry.txt with no trailing newline, then verify. ---

// The harness sets MAKEFUN_OUTPUT_DIR (to /output); fall back to /output
// so a bare `node main.ts` behaves the same way.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, line, "utf8");

// Re-read and byte-verify: what is on disk must be exactly the line,
// which also proves there is no trailing newline.
const written = readFileSync(outputPath, "utf8");
if (written !== line) {
  throw new Error("entry.txt on disk does not match the intended line");
}

// Echo the line for humans running this locally.
console.log(line);
