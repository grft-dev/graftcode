/**
 * Strings/paths that must not appear in distributable product content
 * (skills, OpenBot pack, user-facing docs). Validators import this module.
 */
export const FORBIDDEN_STRING_RES = [
  /from_michal/i,
  /_local_reports/i,
  /GRAFTCODE_AI_(AUDIT|EVAL|IMPROVEMENT|REVIEW|FINAL|CONSOLIDATION|COMPARATIVE|ADOPTION|PHASE2)/i,
];

/** Developer machine paths or monorepo folder names — use repo-relative paths in docs. */
export const FORBIDDEN_PATH_RES = [
  /[A-Za-z]:\\Users\\/i,
  /[A-Za-z]:\\.*\\Graftcode\\/i,
  /skills-and-rules/i,
  /from_michal/i,
];

export function findForbiddenInText(text) {
  const hits = [];
  for (const re of FORBIDDEN_STRING_RES) {
    if (re.test(text)) hits.push(String(re));
  }
  for (const re of FORBIDDEN_PATH_RES) {
    if (re.test(text)) hits.push(String(re));
  }
  return hits;
}