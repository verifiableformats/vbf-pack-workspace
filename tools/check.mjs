// Proves the pack agrees with itself and with the verifier.
//
// 1. The pack passes its own examples with `verify test-pack`, finding the packs it is checked with in $PACKS.
// 2. Every rule, and the pack's shape code, has a row in the README's problems table and an example that must fail
//    with it; every example file is listed in examples/cases.json, in pass/ when valid and in fail/ when not.
//
// The verifier is taken from $VERIFY, or `verify` on the PATH. Run with `PACKS=../packs node tools/check.mjs`.

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const verify = process.env.VERIFY ?? "verify";
const packs = process.env.PACKS;
const failures = [];

const files = (dir, suffix) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name), suffix)
      : entry.name.endsWith(suffix)
        ? [join(dir, entry.name)]
        : [],
  );

// 1. The pack against its own examples.
const args = ["test-pack", root, ...(packs ? ["--packs", packs] : [])];
const result = spawnSync(verify, args, { encoding: "utf8" });
if (result.error) throw new Error(`cannot run ${verify}: ${result.error.message}`);
if (result.status !== 0) failures.push((result.stdout + result.stderr).trim());

// 2. Rules, the README and the examples agree.
const pack = JSON.parse(readFileSync(join(root, "pack.json"), "utf8"));
const ids = JSON.parse(readFileSync(join(root, "rules.json"), "utf8")).map((rule) => rule.id);
const readme = readFileSync(join(root, "README.md"), "utf8");
const examples = join(root, "examples");
const listed = JSON.parse(readFileSync(join(examples, "cases.json"), "utf8")).cases;
const failing = new Set(listed.flatMap((item) => item.problems ?? []));
for (const id of [pack.shape?.code ?? `${pack.id}.shape`, ...ids]) {
  if (!readme.includes(`| \`${id}\` |`)) failures.push(`${id}: missing from the README's problems`);
  if (!failing.has(id)) failures.push(`${id}: no example fails with it`);
}
const named = new Set(listed.map((item) => item.file));
for (const file of files(examples, ".json").filter((file) => !file.endsWith("cases.json"))) {
  const name = relative(examples, file);
  if (!named.has(name)) failures.push(`examples/${name}: not in cases.json`);
}
for (const item of listed) {
  if (item.file.startsWith("pass/") !== item.valid) failures.push(`examples/${item.file}: valid is ${item.valid}`);
}

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} problems`);
  process.exit(1);
}
console.log(`ok: ${pack.id}@${pack.version}, ${ids.length} rules, ${listed.length} cases`);
