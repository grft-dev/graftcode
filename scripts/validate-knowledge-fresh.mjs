#!/usr/bin/env node
/**
 * Ensures generated knowledge artifacts match canonical sources (content hash).
 * Run after build:knowledge or in CI before commit.
 */
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { rules } from "../rules/scripts/rules.config.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function sha(text) {
  return createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex");
}

function stripGeneratedBanner(md) {
  return md.replace(/^<!-- GENERATED[\s\S]*?-->\n\n/, "");
}

function expectedAgentRulesBody() {
  const src = join(ROOT, "skills", "_shared", "sources", "product-policies.md");
  let raw = readFileSync(src, "utf8").replace(/\r\n/g, "\n");
  raw = raw
    .replace(
      /^# Graftcode product policies \(canonical\)\n\nEdit \*\*only this file\*\*[^\n]+\n\n/,
      "",
    )
    .replace(/\.\/references\//g, "../_shared/references/")
    .replace(
      /## Pack usage \(skills-only\)[\s\S]*$/m,
      "## When this file is loaded\n\nApply these policies on every Graftcode skill invocation.\n"
    )
    .trim();
  return `# Shared product policies (all Graftcode skills)\n\n${raw}\n`;
}

const agentPath = join(ROOT, "skills", "_shared", "AGENT_SKILL_RULES.md");
if (!existsSync(agentPath)) errors.push("Missing AGENT_SKILL_RULES.md — run npm run build:knowledge");
else {
  const got = readFileSync(agentPath, "utf8").replace(/\r\n/g, "\n");
  const exp = expectedAgentRulesBody().replace(/\r\n/g, "\n");
  if (sha(got) !== sha(exp)) {
    errors.push("AGENT_SKILL_RULES.md is stale — run npm run build:knowledge");
  }
}

for (const r of rules.filter((x) => !x.alwaysApply)) {
  const src = join(ROOT, "rules", "src", `${r.id}.md`);
  const out = join(ROOT, "skills", "_shared", "references", `runtime-${r.id}.md`);
  if (!existsSync(out)) {
    errors.push(`Missing runtime-${r.id}.md`);
    continue;
  }
  const expected = `# ${r.label} — Graftcode runtime reference\n\n${readFileSync(src, "utf8").trim()}\n`;
  const got = stripGeneratedBanner(readFileSync(out, "utf8"));
  if (sha(got) !== sha(expected)) {
    errors.push(`runtime-${r.id}.md is stale — run npm run build:knowledge`);
  }
}

const procSrc = join(ROOT, "skills", "_shared", "sources", "router-procedures.md");
const routerPath = join(ROOT, "rules", "src", "router.md");
if (!existsSync(procSrc)) errors.push("Missing router-procedures.md");
else if (readFileSync(routerPath, "utf8").includes("@router-procedures@")) {
  const procBody = readFileSync(procSrc, "utf8")
    .replace(/^# Router procedures[\s\S]*?\n\n/, "")
    .trim();
  const placeholder = "@router-procedures@";
  if (!procBody) errors.push("router-procedures.md is empty");
}

if (errors.length) {
  console.error("validate-knowledge-fresh: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("validate-knowledge-fresh: OK");