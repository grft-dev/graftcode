#!/usr/bin/env node
/**
 * Simulates OpenBot skill pack install (skillFolders + packChildren from nightly-labs/openbot).
 * Verifies each procedure skill can reach shared refs after install into .agents/skills/<child>/.
 *
 * Usage: node scripts/validate-openbot-install-layout.mjs [path-to-openbot-staging-or-zip-root]
 * Default: latest dist/_staging-*-openbot or run against staging passed by build-skills-pack.
 */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACK_SLUG = "graftcode";
const SKILL_FOLDER_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/u;
const SHARED_CHILD = "graftcode-shared";

function packChildren(files) {
  return Object.keys(files)
    .flatMap((path) => {
      const child = /^skills\/([^/]+)\/SKILL\.md$/u.exec(path)?.[1];
      return child?.startsWith(`${PACK_SLUG}-`) && SKILL_FOLDER_PATTERN.test(child) ? [child] : [];
    })
    .sort();
}

function skillFolders(files, children) {
  const folders = new Map([[PACK_SLUG, {}]]);
  for (const [path, value] of Object.entries(files)) {
    const parts = path.split("/");
    const root = parts[0];
    const child = parts[1] ?? "";
    const rest = parts.slice(2);
    const nested = root === "skills" && children.includes(child);
    const folder = nested ? child : PACK_SLUG;
    const rel = nested ? rest.join("/") : path;
    const bucket = folders.get(folder) ?? {};
    bucket[rel] = value;
    folders.set(folder, bucket);
  }
  return folders;
}

function walkStaging(stagingRoot, prefix = "") {
  const files = {};
  for (const ent of readdirSync(join(stagingRoot, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    const full = join(stagingRoot, rel);
    if (ent.isDirectory()) Object.assign(files, walkStaging(stagingRoot, rel));
    else files[rel.replace(/\\/g, "/")] = readFileSync(full, "utf8");
  }
  return files;
}

function resolveFromInstalled(skillFolder, linkTarget) {
  const workspaceSkills = join("WORKSPACE", ".agents", "skills");
  const installedSkill = join(workspaceSkills, skillFolder);
  const resolved = normalize(join(installedSkill, linkTarget));
  return resolved.replace(/^WORKSPACE[\\/]/, "");
}

function pickStaging(argvPath) {
  if (argvPath && existsSync(argvPath)) return resolve(argvPath);
  const dist = join(ROOT, "dist");
  if (!existsSync(dist)) return null;
  const dirs = readdirSync(dist)
    .filter((d) => d.includes("openbot") && d.startsWith("_staging-"))
  if (!dirs.length) return null;
  dirs.sort();
  return join(dist, dirs[dirs.length - 1]);
}

const staging = pickStaging(process.argv[2]);
if (!staging) {
  console.error("validate-openbot-install-layout: no OpenBot staging — run npm run build:pack:openbot first");
  process.exit(1);
}

const archiveFiles = walkStaging(staging);
const children = packChildren(archiveFiles);
const folders = skillFolders(archiveFiles, children);

const errors = [];
if (!children.includes(SHARED_CHILD)) {
  errors.push(`Missing pack child ${SHARED_CHILD} (OpenBot shared skill with SKILL.md)`);
}

const linkRe = /\.\.\/([a-z0-9-]+)\/([^\s`)]+)/gi;
for (const child of children) {
  if (child === SHARED_CHILD) continue;
  const bucket = folders.get(child);
  if (!bucket?.["SKILL.md"]) {
    errors.push(`${child}: no SKILL.md after simulated install`);
    continue;
  }
  const text = bucket["SKILL.md"];
  let m;
  while ((m = linkRe.exec(text)) !== null) {
    const [, sibling, subpath] = m;
    if (sibling !== SHARED_CHILD && sibling !== "_shared") continue;
    const targetInstalled = resolveFromInstalled(child, `../${sibling}/${subpath}`);
    const expectedBucket = folders.get(sibling === "_shared" ? SHARED_CHILD : sibling);
    if (!expectedBucket) {
      errors.push(`${child}: link to ${sibling}/${subpath} but folder not in pack children`);
      continue;
    }
    const fileInBucket = subpath;
    if (!(fileInBucket in expectedBucket)) {
      errors.push(`${child}: after install, missing ${targetInstalled} (pack file ${sibling}/${fileInBucket})`);
    }
  }
}

// AGENT_SKILL_RULES internal links in shared bucket
const sharedBucket = folders.get(SHARED_CHILD);
if (sharedBucket) {
  const rules = sharedBucket["AGENT_SKILL_RULES.md"] ?? "";
  if (rules.includes("../_shared/")) {
    errors.push("graftcode-shared/AGENT_SKILL_RULES.md still uses ../_shared paths");
  }
}

if (errors.length) {
  console.error("validate-openbot-install-layout: FAILED\n" + errors.map((e) => `  - ${e}`).join("\n"));
  console.error(`\nchildren (${children.length}): ${children.join(", ")}`);
  process.exit(1);
}

console.log(
  `validate-openbot-install-layout: OK (pack slug=${PACK_SLUG}, ${children.length} install folders, shared=${SHARED_CHILD})`
);