// Entry for make.fun's "The One-Liner Room: Funniest Programmer Joke"
// (u-mfnakmal-the-one-liner-room-funniest-programmer-joke-c4710802).
// Writes exactly one line — a one-line programmer joke — to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt), with no trailing
// newline, so the file's length is exactly the line's length
// (82 characters, within the 1-140 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const JOKE =
  "I fixed the bug by deleting the feature. The tests pass. The users have questions.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 140 characters, not only whitespace.
if (JOKE.length < 1 || JOKE.length > 140 || JOKE.trim() === "") {
  throw new Error(
    `Joke must be 1-140 non-whitespace characters, got ${JOKE.length}`,
  );
}
if (JOKE.includes("\n") || JOKE.includes("\r")) {
  throw new Error("Joke must be a single line");
}
// Keep the joke ASCII-only: then its byte length equals its character
// length, so the leaderboard's Size column (bytes) can never exceed the
// 140-character cap and the size tie-break counts the joke itself.
if (!/^[\x20-\x7e]*$/.test(JOKE)) {
  throw new Error("Joke must be plain ASCII so bytes equal characters");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, JOKE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== JOKE) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}

console.log(`Wrote ${written.length}-character entry to ${OUTPUT_PATH}`);
