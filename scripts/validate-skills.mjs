#!/usr/bin/env node
/**
 * Validates Agent Skills under skills/ (frontmatter + directory name match).
 * Usage: node scripts/validate-skills.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const errors = [];

function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return null;
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) return null;
  const block = text.slice(4, end);
  const name = block.match(/^name:\s*(.+)$/m);
  const description = block.match(/^description:\s*(.+)$/m);
  if (!name || !description) return null;
  return { name: name[1].trim(), description: description[1].trim() };
}

const entries = readdirSync(SKILLS, { withFileTypes: true });
for (const ent of entries) {
  if (!ent.isDirectory() || ent.name.startsWith("_")) continue;
  const dir = join(SKILLS, ent.name);
  const skillMd = join(dir, "SKILL.md");
  let text;
  try {
    text = readFileSync(skillMd, "utf8");
  } catch {
    errors.push(`Missing SKILL.md in ${ent.name}`);
    continue;
  }
  const fm = parseFrontmatter(text);
  if (!fm) {
    errors.push(`${ent.name}: invalid or missing YAML frontmatter`);
    continue;
  }
  if (!fm.name) errors.push(`${ent.name}: missing name`);
  else {
    if (fm.name !== ent.name) errors.push(`${ent.name}: name "${fm.name}" must match directory`);
    if (fm.name.length > 64) errors.push(`${ent.name}: name too long`);
    if (!NAME_RE.test(fm.name)) errors.push(`${ent.name}: invalid name charset`);
  }
  if (!fm.description || fm.description.length < 20) errors.push(`${ent.name}: description missing or too short`);
  if (fm.description && fm.description.length > 1024) errors.push(`${ent.name}: description too long`);
}

const sharedRefs = join(SKILLS, "_shared", "references");
for (const f of [
  "documentation-index.md",
  "supported-runtimes.md",
  "vision-and-ugm.md",
  "trust-and-sources.md",
  "conversion-and-topology.md",
  "mcp-brokers-auth.md",
]) {
  try {
    statSync(join(sharedRefs, f));
  } catch {
    errors.push(`Missing shared reference: _shared/references/${f}`);
  }
}

if (errors.length) {
  console.error("validate-skills: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("validate-skills: OK (" + entries.filter((e) => e.isDirectory() && !e.name.startsWith("_")).length + " skills)");