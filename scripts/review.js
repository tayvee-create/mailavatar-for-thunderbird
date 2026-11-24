// Runs Thunderbird's automated add-on review (webext-linter) on the .xpi as
// it would be built: git archive honours export-ignore, so tests, docs and
// tooling are left out just like in the release build. Uncommitted changes to
// tracked files are included, so the review can be run before committing.
//
// The add-on is already listed on ATN with its Experiment, so experiments are
// accepted (--allow-experiments); the Experiment itself is still reported for
// manual review. Exits non-zero when the review finds an error.
//
// Usage: npm run review [-- <webext-linter options>]

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const linter = join(
  dirname(require.resolve("webext-linter/package.json")),
  "verify.js",
);

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

// A commit of the working tree, without touching it or the stash list; empty
// when there is nothing uncommitted.
const tree = git("stash", "create") || "HEAD";
mkdirSync("dist", { recursive: true });
const xpi = join("dist", "review.xpi");
git("archive", "--format=zip", "-o", xpi, tree);

const { status } = spawnSync(
  process.execPath,
  [linter, xpi, "--allow-experiments", ...process.argv.slice(2)],
  { stdio: "inherit" },
);
process.exit(status ?? 2);
