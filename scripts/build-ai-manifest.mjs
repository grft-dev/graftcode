#!/usr/bin/env node
/** Writes skills/manifest.json for grft get ai-bundle remote install. */
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const files = [];

function walk(dir) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else files.push(relative(SKILLS, p).replace(/\\/g, "/"));
  }
}
walk(SKILLS);
files.sort();
const manifest = {
  version: 1,
  bundle: "graftcode-ai-skills",
  generatedAt: new Date().toISOString().slice(0, 10),
  files,
};
writeFileSync(join(SKILLS, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`manifest.json: ${files.length} files`);