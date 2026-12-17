#!/usr/bin/env node
/**
 * Validates post-install layout in a user project.
 * Usage: node scripts/validate-installed-layout.mjs <project-root>
 */
import { readFileSync, statSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const project = process.argv[2];
if (!project) {
  console.error("Usage: node validate-installed-layout.mjs <project-root>");
  process.exit(1);
}

const skillsRoot = join(project, ".cursor", "skills");
const errors = [];
const requiredShared = [
  "documentation-index.md",
  "vision-and-ugm.md",
  "trust-and-sources.md",
  "supported-runtimes.md",
  "conversion-and-topology.md",
];

if (!existsSync(skillsRoot)) errors.push("Missing .cursor/skills");
else {
  for (const f of requiredShared) {
    const p = join(skillsRoot, "_shared", "references", f);
    if (!existsSync(p)) errors.push(`Missing ${p}`);
  }
  const dirs = readdirSync(skillsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"));
  for (const d of dirs) {
    const skillMd = join(skillsRoot, d.name, "SKILL.md");
    if (!existsSync(skillMd)) errors.push(`Missing ${skillMd}`);
    else {
      const text = readFileSync(skillMd, "utf8");
      if (text.includes("../_shared/")) {
        const rel = join(skillsRoot, "_shared", "AGENT_SKILL_RULES.md");
        if (!existsSync(rel)) errors.push("Skills reference _shared but AGENT_SKILL_RULES.md missing");
        break;
      }
    }
  }
}

const rulesDir = join(project, ".cursor", "rules");
if (!existsSync(rulesDir)) errors.push("Missing .cursor/rules (run install or grft get rules cursor)");

if (errors.length) {
  console.error("validate-installed-layout: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("validate-installed-layout: OK");