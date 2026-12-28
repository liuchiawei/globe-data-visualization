#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const requiredSpecs = [
  "specs/jica-globe/00-orchestrator.md",
  "specs/jica-globe/01-data-contract.md",
  "specs/jica-globe/02-geo-contract.md",
  "specs/jica-globe/03-ui-contract.md",
];

for (const file of requiredSpecs) {
  if (!existsSync(resolve(root, file))) {
    console.error(`Gate 0 failed: missing ${file}`);
    process.exit(1);
  }
}

const contract = readFileSync(resolve(root, "specs/jica-globe/01-data-contract.md"), "utf8");
for (const token of ["58319", "1470", "26223", "918", "countriesEver: 99"]) {
  if (!contract.includes(token)) {
    console.error(`Gate 0 failed: data contract missing locked value ${token}`);
    process.exit(1);
  }
}
console.log("Gate 0 passed");

run("pnpm", ["data:verify"]);
run("pnpm", ["geo:verify"]);
run("pnpm", ["i18n:check"]);
run("pnpm", ["lint"]);
run("pnpm", ["exec", "tsc", "--noEmit"]);
console.log("All CLI gates passed");
