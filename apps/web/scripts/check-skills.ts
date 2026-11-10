/**
 * Skills guard — a project evidences a skill once (D-075).
 *
 * `effectiveProjectSkills` merges a project's stored tags with the audited
 * `PROJECT_SKILL_ADDITIONS`. Once an addition had been promoted into the
 * stored tags it came back twice, so production's `/skills` listed asmos
 * twice under each of three skills and dental-ai-pipeline twice under
 * Computer Vision. React warned about duplicate keys in dev, nothing failed,
 * and the doubled counts quietly reordered the most-evidenced-first list.
 *
 * The first section builds the shapes that caused it from
 * `PROJECT_SKILL_ADDITIONS` itself, so editing the additions cannot quietly
 * disarm the guard. The second groups the published projects in
 * content/site.ts the way `/skills` does and checks the result.
 *
 *   npm run check:skills --workspace=web
 */

import { projects } from "../content/site";
import {
  PROJECT_SKILL_ADDITIONS,
  effectiveProjectSkills,
  skillKey,
} from "../content/skills";

let failures = 0;
let checked = 0;

function expectSkills(label: string, actual: string[], expected: string[]) {
  checked++;
  const same =
    actual.length === expected.length &&
    actual.every((skill, i) => skill === expected[i]);
  if (same) {
    console.log(`  PASS  ${label}`);
    return;
  }
  failures++;
  console.error(`  FAIL  ${label}`);
  console.error(`        expected [${expected.join(", ")}]`);
  console.error(`        got      [${actual.join(", ")}]`);
}

console.log("\neffectiveProjectSkills — each skill once, stored spelling first");

for (const [slug, additions] of Object.entries(PROJECT_SKILL_ADDITIONS)) {
  // The production shape: every addition already promoted into the tags.
  expectSkills(
    `${slug}: additions already in the stored tags`,
    effectiveProjectSkills(slug, [...additions]),
    [...additions],
  );
  // Typed differently in the admin — still the same skill, spelled as stored.
  const retyped = additions.map((skill) => skill.toLowerCase());
  expectSkills(
    `${slug}: the same tags in lower case`,
    effectiveProjectSkills(slug, retyped),
    retyped,
  );
}

expectSkills(
  "unknown project: case and whitespace variants collapse to the first",
  effectiveProjectSkills("no-such-project", ["Go", "go", " Go "]),
  ["Go"],
);
expectSkills(
  "unknown project: distinct tags pass through in order",
  effectiveProjectSkills("no-such-project", ["Go", "Rust"]),
  ["Go", "Rust"],
);

console.log("\n/skills over content/site.ts — no evidence list names a project twice");

// Grouped exactly as buildSkillIndex in app/(site)/skills/page.tsx groups them.
const evidence = new Map<string, { name: string; slugs: string[] }>();
const published = projects.filter((project) => project.status === "published");
for (const project of published) {
  for (const skill of effectiveProjectSkills(project.slug, project.tags)) {
    const group = evidence.get(skillKey(skill)) ?? { name: skill, slugs: [] };
    group.slugs.push(project.slug);
    evidence.set(skillKey(skill), group);
  }
}

let links = 0;
const repeated: string[] = [];
for (const { name, slugs } of evidence.values()) {
  links += slugs.length;
  const twice = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
  if (twice.length > 0) repeated.push(`${name} (${[...new Set(twice)].join(", ")})`);
}
checked++;
if (repeated.length === 0) {
  console.log(
    `  PASS  ${published.length} published projects → ${evidence.size} skills, ` +
      `${links} evidence links, none repeated`,
  );
} else {
  failures++;
  console.error(
    `  FAIL  ${repeated.length} of ${evidence.size} skills list a project twice ` +
      `(React duplicate keys, inflated sort): ${repeated.join("; ")}`,
  );
}

console.log(`\n${checked} check(s), ${failures} problem(s)`);
process.exit(failures === 0 ? 0 : 1);
