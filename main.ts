// The Funniest One-Line Excuse for Being Late — round 2 replacement.
//
// Round 1 ranked 838/2894 at a 55.958% judge win rate: respectable,
// but far outside the 8 paid places, so this entry is rebuilt from
// scratch rather than tweaked. The brief is brutally simple — one
// line, at most 120 characters, and it has to land in a single pass
// against thousands of other one-liners judged side by side.
//
// Strategy, following the verified winner pattern from past
// make.fun text contests:
//   1. A specific receipt. Paired odd numbers (before -> after)
//      make the excuse feel like evidence instead of a claim.
//      Odd numbers read as measured; round numbers read as invented.
//   2. Ordinary, checkable scene. A bus stop, a printer, a train
//      platform — places every judge has personally been betrayed.
//   3. Arithmetic that betrays the narrator. The numbers should
//      quietly prove the speaker caused, or at least deserved,
//      part of the delay. Self-incrimination is funnier than blame.
//   4. The punchline is saved for the final words. Everything
//      before the last clause is setup; the verdict closes the line.
//   5. No cliches. Deliberately avoided, because they are worn out
//      or already used in earlier entries: the alarm that did not
//      go off, traffic, the cat sitting on the narrator, reading
//      the calendar wrong, a hallway that charges interest, the
//      coffee queue, and the missing shoe under the bed.
//
// Three candidates are built and scored below on five explicit
// criteria, each 0-10: clarity that this is a lateness excuse,
// funniness, originality, specificity of the receipt, and whether
// the punchline truly sits at the end. The strongest total wins
// deterministically — no randomness, no network, no dependencies.

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  id: string;
  text: string;
  scores: {
    clarity: number;
    funny: number;
    originality: number;
    specificity: number;
    punchlineAtEnd: number;
  };
  note: string;
}

const candidates: Candidate[] = [
  {
    id: "bus-that-lost",
    // Receipt: 7 -> 13 -> 1 minute estimates, 29 minutes waited.
    // The verdict ("beat it here") flips victim into winner, but
    // the scene needs two beats of setup, which costs clarity.
    text: "My bus was 7 minutes away, then 13, then 1 — I waited 29, it passed me full, so I walked and beat it here.",
    scores: { clarity: 8, funny: 7, originality: 6, specificity: 9, punchlineAtEnd: 8 },
    note: "Strong receipt, but bus excuses are a crowded field.",
  },
  {
    id: "printer-witnesses",
    // Receipt: 1 page requested at 8:11, 17 pages produced, sorted
    // until 8:39. The extra pages become "witnesses" — the excuse
    // arrives carrying its own physical evidence, which is the
    // freshest image of the three and needs no explanation.
    text: "I printed 1 page at 8:11, it made 17, and sorting them took until 8:39 — I brought the other 16 as witnesses.",
    scores: { clarity: 9, funny: 9, originality: 9, specificity: 10, punchlineAtEnd: 10 },
    note: "Evidence you can hold; verdict lands on the last word.",
  },
  {
    id: "six-minutes-early",
    // Receipt: home at 7:57, train gone at 8:03, next at 8:41.
    // The arithmetic convicts the narrator — six minutes of slack
    // for a whole commute — but trains are nearly as worn as buses.
    text: "I left at 7:57 for an 8:03 train, missed it, next came 8:41 — six minutes early is apparently my new late.",
    scores: { clarity: 9, funny: 8, originality: 5, specificity: 9, punchlineAtEnd: 9 },
    note: "Clean self-own, but the missed-train frame is familiar.",
  },
];

function totalScore(candidate: Candidate): number {
  const s = candidate.scores;
  return s.clarity + s.funny + s.originality + s.specificity + s.punchlineAtEnd;
}

function pickWinner(pool: Candidate[]): Candidate {
  // Deterministic: highest total wins; ties keep the earlier entry,
  // so the output can never drift between runs.
  let best = pool[0];
  for (const candidate of pool.slice(1)) {
    if (totalScore(candidate) > totalScore(best)) {
      best = candidate;
    }
  }
  return best;
}

const winner = pickWinner(candidates);
const line = winner.text.trim();

// Hard guards for the brief: exactly one line, 1-120 characters.
// Entries over 120 fail the gate and are not judged at all, so if
// a future edit breaks either rule, fail loudly instead of
// silently submitting an entry the grader would reject.
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be a single line with no newline inside.");
}
if (line.length > 120) {
  throw new Error(`Entry is ${line.length} characters; the limit is 120.`);
}
if (line.length === 0) {
  throw new Error("Entry must not be empty.");
}

// OUTPUT_DIR lets us test locally without touching /output.
// In the grader it is unset, so we write to /output/entry.txt.
// We create the directory if needed, but never chmod or remove
// the output directory itself — only the file we write.
const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, line + "\n", "utf8");
chmodSync(outputPath, 0o644);
