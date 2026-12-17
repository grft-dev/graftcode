#!/usr/bin/env node
import { execSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (cmd) => {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd: ROOT, stdio: "inherit" });
};

run("node scripts/build-ai-manifest.mjs");
run("node scripts/validate-skills.mjs");
run("node scripts/validate-package.mjs");
console.log("validate-all: OK");