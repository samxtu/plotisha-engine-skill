// Copies manifest.json from a checkout of samxtu/plotisha-engine-components and
// updates the version in SKILL.md, plugin.json and marketplace.json.
//   node scripts/sync-manifest.mjs ../plotisha-engine-components
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/sync-manifest.mjs <path to plotisha-engine-components>");
const manifest = readFileSync(join(src, "manifest.json"), "utf8");
const version = JSON.parse(manifest).version;
writeFileSync("skills/plotisha-engine/references/manifest.json", manifest);

const skill = "skills/plotisha-engine/SKILL.md";
writeFileSync(
  skill,
  readFileSync(skill, "utf8")
    .replace(/version: "[^"]+"/, `version: "${version}"`)
    .replace(/components: "@plotisha\/engine-elements@[^"]+"/, `components: "@plotisha/engine-elements@${version}"`),
);
for (const f of [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"]) {
  writeFileSync(f, readFileSync(f, "utf8").replace(/"version": "[^"]+"/g, `"version": "${version}"`));
}
console.log(`manifest ${version} synced`);
