#!/usr/bin/env node
/**
 * Validates canonical skills pack before distribution (no fixed skill count).
 * Usage: node scripts/validate-package.mjs [path-to-skills-root]
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACK_CFG = JSON.parse(readFileSync(join(ROOT, "scripts", "skills-pack.config.json"), "utf8"));
const SKILLS = process.argv[2] ? join(process.cwd(), process.argv[2]) : join(ROOT, "skills");
const errors = [];
const warnings = [];

const FORBIDDEN_FILE_RE =
  /^(GRAFTCODE_AI_|.*\.log$|\.env|.*secret.*|.*credential.*)/i;
const ABS_PATH_RE =
  /[A-Za-z]:\\Users\\|[A-Za-z]:\\.*\\Graftcode\\|skills-and-rules\\|from_michal/i;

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

function walkFiles(dir, out = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

if (!existsSync(SKILLS)) {
  console.error(`validate-package: missing ${SKILLS}`);
  process.exit(1);
}

const manifestPath = join(SKILLS, "manifest.json");
if (!existsSync(manifestPath)) {
  errors.push("Missing skills/manifest.json — run node scripts/build-ai-manifest.mjs");
} else {
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (!manifest.files?.length) errors.push("manifest.json files list is empty");
    if (!manifest.bundle) warnings.push("manifest.json missing bundle id");
  } catch {
    errors.push("manifest.json is not valid JSON");
  }
}

const sharedRules = join(SKILLS, "_shared", "AGENT_SKILL_RULES.md");
if (!existsSync(sharedRules)) {
  errors.push("Missing _shared/AGENT_SKILL_RULES.md");
}

const requiredRefs = PACK_CFG.requiredReferences;
for (const f of requiredRefs) {
  const p = join(SKILLS, "_shared", "references", f);
  if (!existsSync(p)) errors.push(`Missing _shared/references/${f} — run npm run build:knowledge`);
}

const skillDirs = readdirSync(SKILLS, { withFileTypes: true }).filter(
  (d) => d.isDirectory() && !d.name.startsWith("_")
);

if (skillDirs.length === 0) errors.push("No skill directories found");

const sharedRefPrefix = /\.\.\/_shared\/references\/([a-z0-9-]+\.md)/gi;

for (const ent of skillDirs) {
  const skillMd = join(SKILLS, ent.name, "SKILL.md");
  if (!existsSync(skillMd)) {
    errors.push(`${ent.name}: missing SKILL.md`);
    continue;
  }
  const text = readFileSync(skillMd, "utf8");
  const fm = parseFrontmatter(text);
  if (!fm) errors.push(`${ent.name}: invalid frontmatter`);
  else if (fm.name !== ent.name) errors.push(`${ent.name}: name mismatch in frontmatter`);

  if (ABS_PATH_RE.test(text)) {
    errors.push(`${ent.name}: absolute or developer-only path in SKILL.md`);
  }

  if (text.includes("GRAFTCODE_AI_") || text.includes("from_michal")) {
    errors.push(`${ent.name}: references audit or internal-only paths`);
  }
  if (/rules\/src\//i.test(text)) {
    errors.push(`${ent.name}: SKILL.md must not reference rules/src (use _shared/references/runtime-*.md)`);
  }
  if (!text.includes("AGENT_SKILL_RULES")) {
    errors.push(`${ent.name}: SKILL.md must direct the agent to AGENT_SKILL_RULES`);
  }

  let m;
  while ((m = sharedRefPrefix.exec(text)) !== null) {
    const refFile = join(SKILLS, "_shared", "references", m[1]);
    if (!existsSync(refFile)) {
      errors.push(`${ent.name}: broken reference to _shared/references/${m[1]}`);
    }
  }

  if (text.includes("../_shared/") && !existsSync(sharedRules)) {
    errors.push(`${ent.name}: references _shared but AGENT_SKILL_RULES.md missing`);
  }
}

for (const file of walkFiles(SKILLS)) {
  const base = file.split(/[/\\]/).pop();
  if (FORBIDDEN_FILE_RE.test(base)) {
    errors.push(`Forbidden file in pack: ${file}`);
  }
  const rel = file.slice(SKILLS.length + 1);
  if (/^manifest\.json$/i.test(rel)) continue;
  const content = readFileSync(file, "utf8");
  if (ABS_PATH_RE.test(content)) {
    errors.push(`Absolute or internal path in ${rel}`);
  }
}

const packReadme = join(SKILLS, "README.md");
if (!existsSync(packReadme)) warnings.push("Missing skills/README.md");

if (errors.length) {
  console.error("validate-package: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  if (warnings.length) {
    console.error("\nWarnings:\n" + warnings.map((w) => `  - ${w}`).join("\n"));
  }
  process.exit(1);
}

console.log(
  `validate-package: OK (${skillDirs.length} skills, ${requiredRefs.length} shared refs)`
);
if (warnings.length) {
  console.warn("Warnings:\n" + warnings.map((w) => `  - ${w}`).join("\n"));
}