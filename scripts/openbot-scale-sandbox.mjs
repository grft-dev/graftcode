#!/usr/bin/env node
/**
 * Simulates OpenBot pack size with extra stub skills (not committed to product repo).
 * Usage: node scripts/openbot-scale-sandbox.mjs [15|20|25]
 */
import {
  mkdirSync,
  rmSync,
  readdirSync,
  copyFileSync,
  writeFileSync,
  statSync,
  existsSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const targetCounts = process.argv.slice(2).map(Number).filter(Boolean);
const counts = targetCounts.length ? targetCounts : [11, 15, 20, 25];

const LIMIT_FILES = 200;
const LIMIT_BYTES = 10 * 1024 * 1024;

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const ent of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, ent.name);
    const d = join(dest, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else copyFileSync(s, d);
  }
}

function measure(dir) {
  let files = 0;
  let bytes = 0;
  let runtimeCopies = 0;
  function walk(p) {
    for (const ent of readdirSync(p, { withFileTypes: true })) {
      const f = join(p, ent.name);
      if (ent.isDirectory()) walk(f);
      else {
        files++;
        bytes += statSync(f).size;
        if (/^runtime-.*\.md$/i.test(ent.name)) runtimeCopies++;
      }
    }
  }
  walk(dir);
  return { files, bytes, runtimeCopies };
}

console.log("OpenBot scale sandbox (shared _shared layout, stub skills only in temp)\n");
console.log(`Limits: ${LIMIT_FILES} files, ${LIMIT_BYTES} bytes (10 MB)\n`);

for (const n of counts) {
  const tmp = join(ROOT, "dist", `_sandbox-openbot-${n}`);
  rmSync(tmp, { recursive: true, force: true });
  const skillsOut = join(tmp, "skills");
  copyDir(join(SKILLS, "_shared"), join(skillsOut, "_shared"));
  writeFileSync(join(tmp, "SKILL.md"), "---\nname: graftcode\ndescription: stub\n---\n");
  const real = readdirSync(SKILLS, { withFileTypes: true }).filter(
    (d) => d.isDirectory() && !d.name.startsWith("_")
  );
  for (let i = 0; i < n; i++) {
    const srcName = real[i % real.length].name;
    const name = i < real.length ? srcName : `graftcode-stub-${i}`;
    const out = join(skillsOut, name);
    mkdirSync(out, { recursive: true });
    if (i < real.length) {
      copyFileSync(join(SKILLS, srcName, "SKILL.md"), join(out, "SKILL.md"));
    } else {
      writeFileSync(
        join(out, "SKILL.md"),
        `---\nname: ${name}\ndescription: scale test stub\n---\n\nRead [policies](../_shared/AGENT_SKILL_RULES.md).\n`
      );
    }
  }
  const m = measure(tmp);
  const zipEst = Math.round(m.bytes * 0.45);
  console.log(
    `Skills=${n}: files=${m.files} unpacked=${m.bytes} B runtimeCopies=${m.runtimeCopies} zip~${zipEst} B | headroom files=${LIMIT_FILES - m.files} bytes=${LIMIT_BYTES - m.bytes}`
  );
  if (m.files > LIMIT_FILES || m.bytes > LIMIT_BYTES) console.log("  WARNING: over OpenBot limits (uncompressed)");
}