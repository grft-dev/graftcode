#!/usr/bin/env node
/** Scan product tree and dist for forbidden audit/dev strings. */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { findForbiddenInText } from "./forbidden-product-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const PRODUCT_ROOTS = [
  "skills",
  "integrations/openbot",
  "rules/src",
  "examples",
  "AGENTS.md",
  "AI_QUICKSTART.md",
  "AI_INSTALLATION_GUIDE.md",
  "AI_USAGE_GUIDE.md",
];
const SKIP_NAME =
  /^(GRAFTCODE_AI_|validate-(package|product-clean|skills)\.mjs$|forbidden-product-content\.mjs$)/i;

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const p = join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = [];
for (const rel of PRODUCT_ROOTS) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) continue;
  const st = statSync(p);
  if (st.isDirectory()) files.push(...walk(p));
  else files.push(p);
}
const distZip = join(ROOT, "dist");
if (existsSync(distZip)) {
  for (const f of walk(distZip)) {
    if (/\.(zip|meta\.json)$/i.test(f)) files.push(f);
  }
}

for (const file of files) {
  const rel = file.slice(ROOT.length + 1).replace(/\\/g, "/");
  const base = rel.split("/").pop();
  if (SKIP_NAME.test(base)) continue;
  if (rel.includes("dist/_staging")) continue;
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const hits = findForbiddenInText(text);
  for (const h of hits) errors.push(`${rel}: forbidden content (${h})`);
}

if (errors.length) {
  console.error("validate-product-clean: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("validate-product-clean: OK");