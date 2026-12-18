// Fails when the skill (or any file passed on the command line) uses a Plotisha
// Engine name that does not exist in references/manifest.json: elements,
// attributes, events, CSS custom properties, GraphQL operations, CTA values.
//
//   node scripts/check-names.mjs                    # the skill itself
//   node scripts/check-names.mjs path/to/app/src    # code an agent wrote
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const SKILL = "skills/plotisha-engine";
const manifest = JSON.parse(readFileSync(join(SKILL, "references/manifest.json"), "utf8"));
const targets = process.argv.slice(2).length ? process.argv.slice(2) : [SKILL];
const EXT = new Set([".md", ".html", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);

const files = [];
const walk = (p) => {
  if (/node_modules|dist|\.git|\.angular|\.svelte-kit/.test(p)) return;
  if (statSync(p).isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)));
  else if (EXT.has(extname(p))) files.push(p);
};
targets.forEach(walk);

const els = manifest.elements;
const tags = new Set(Object.keys(els));
const events = new Set(Object.values(els).flatMap((e) => e.events));
const cssProps = new Set(Object.values(els).flatMap((e) => e.cssProperties));
const attrs = new Set(Object.values(els).flatMap((e) => [...e.attributes, ...e.properties]));
const methods = new Set(Object.values(els).flatMap((e) => e.methods));
const ops = new Set([...manifest.queries, ...manifest.mutations]);
const cfg = manifest.config;
const GLOBAL_ATTRS = new Set(["class", "classname", "id", "style", "ref", "slot", "key", "hidden", "title", "lang", "dir", "tabindex", "role"]);

const problems = [];
const report = (file, msg) => problems.push(`${file}: ${msg}`);

for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (file.endsWith("manifest.json")) continue;

  for (const m of text.matchAll(/<(plotisha-[a-z-]+)\b/g)) if (!tags.has(m[1])) report(file, `unknown element <${m[1]}>`);
  for (const m of text.matchAll(/(?<![\w-])(--plotisha-[a-z0-9-]+)(\*)?/g)) {
    if (m[2]) {
      if (![...cssProps].some((p) => p.startsWith(m[1]))) report(file, `unknown CSS property family ${m[1]}*`);
    } else if (!cssProps.has(m[1])) report(file, `unknown CSS property ${m[1]}`);
  }
  for (const m of text.matchAll(/["'`(@:\s](plotisha-(?:ready|error|plot-[a-z-]+|cta-[a-z-]+|inquiry-[a-z-]+))\b/g)) {
    if (!events.has(m[1])) report(file, `unknown event ${m[1]}`);
  }
  for (const m of text.matchAll(/\b(engine[A-Z]\w+)\s*[(:{ ]/g)) {
    if (!ops.has(m[1])) report(file, `unknown Engine operation ${m[1]}`);
  }
  // Attributes on the elements' opening tags (framework binding syntax stripped).
  for (const m of text.matchAll(/<(plotisha-[a-z-]+)\b([^>]*)>/g)) {
    const tagAttrs = m[2].replace(/=\s*("[^"]*"|'[^']*'|\{[^}]*\})/g, "=_");
    for (const a of tagAttrs.matchAll(/(?:^|\s)([:@\[(]?[A-Za-z][\w:.-]*)[\])]?(?==|\s|$|\/)/g)) {
      let name = a[1].replace(/^[:@\[(]/, "").replace(/\.prop$/, "").replace(/^bind:/, "").replace(/^on:/, "");
      if (name.startsWith("onplotisha-")) name = name.slice(2);
      if (/^plotisha-/.test(name)) {
        if (!events.has(name)) report(file, `unknown event ${name} on <${m[1]}>`);
        continue;
      }
      if (GLOBAL_ATTRS.has(name.toLowerCase()) || name === "this" || name === "for") continue;
      if (!attrs.has(name)) report(file, `unknown attribute/property "${name}" on <${m[1]}>`);
    }
  }
  // Methods called on a map reference.
  for (const m of text.matchAll(/\b(?:map|el|element|ref\.current\??|mapRef\.value)\.(\w+)\(/g)) {
    if (!methods.has(m[1]) && !["addEventListener", "removeEventListener", "querySelector", "remove", "focus"].includes(m[1])) {
      report(file, `unknown method ${m[1]}()`);
    }
  }
  // CTA and config values.
  for (const m of text.matchAll(/inquiryType:\s*["']([A-Z_]+)["']/g)) if (!manifest.inquiryTypes.includes(m[1])) report(file, `unknown inquiryType ${m[1]}`);
  for (const m of text.matchAll(/action:\s*\{\s*type:\s*["'](\w+)["']/g)) if (!cfg.ctaActionTypes.includes(m[1])) report(file, `unknown CTA action type ${m[1]}`);
  for (const m of text.matchAll(/variant:\s*["'](\w+)["']/g)) if (!cfg.ctaVariants.includes(m[1])) report(file, `unknown CTA variant ${m[1]}`);
  for (const m of text.matchAll(/showFor:\s*\[([^\]]*)\]/g)) {
    for (const s of m[1].matchAll(/["'](\w+)["']/g)) if (!manifest.plotStatuses.includes(s[1])) report(file, `unknown plot status ${s[1]}`);
  }
  for (const m of text.matchAll(/fields:\s*\[([^\]]*)\]/g)) {
    for (const s of m[1].matchAll(/["'](\w+)["']/g)) {
      if (!cfg.detailFields.includes(s[1]) && !cfg.inquiryFields.includes(s[1])) report(file, `unknown field ${s[1]}`);
    }
  }
  for (const m of text.matchAll(/layout:\s*["'](\w+)["']/g)) if (!cfg.detailsLayouts.includes(m[1])) report(file, `unknown details layout ${m[1]}`);
  for (const m of text.matchAll(/provider[=:]\s*\{?["'](\w+)["']/g)) if (!cfg.providers.includes(m[1])) report(file, `unknown provider ${m[1]}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} unknown name(s). Use only names from references/manifest.json.`);
  process.exit(1);
}
console.log(`names ok: ${files.length} files checked against manifest ${manifest.version}`);
