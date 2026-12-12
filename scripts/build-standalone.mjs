// Builds a single offline HTML file of the flag quiz from the app's own data.
// Run: npm run build:standalone  ->  standalone/flagdex.html  (+ optional artifact body path)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(root, p), "utf8");
const { FLAG_ITEMS } = await import(join(root, "lib/data/flags-world/items.ts"));
const { FLAG_STORIES } = await import(join(root, "lib/data/flags-world/stories.ts"));
const FLAG_FACTS = {};
for (const r of ["africa", "americas", "asia", "europe", "oceania"])
  Object.assign(FLAG_FACTS, ...Object.values(await import(join(root, `lib/data/flags-world/facts/${r}.ts`))));

const missingFacts = FLAG_ITEMS.filter((i) => !FLAG_FACTS[i.id]).map((i) => i.id);
if (missingFacts.length) console.warn("no facts for:", missingFacts.join(" "));

const svgs = {};
for (const it of FLAG_ITEMS) {
  const code = it.display.flagCode ?? it.id;
  const override = join(root, "lib/data/flags-world/svg-overrides", `${it.id}.svg`);
  const file = existsSync(override) ? override : join(root, "node_modules/flag-icons/flags/4x3", `${code}.svg`);
  svgs[it.id] = readFileSync(file, "utf8")
    .replace(/<\?xml[^>]*>\s*/, "")
    .replace(/<!DOCTYPE[^>]*>\s*/i, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<metadata[\s\S]*?<\/metadata>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/<svg\b[^>]*>/, (tag) => {
      if (/viewBox=/.test(tag)) return tag;
      const w = tag.match(/\swidth="([\d.]+)/), h = tag.match(/\sheight="([\d.]+)/);
      return w && h ? tag.replace("<svg", `<svg viewBox="0 0 ${w[1]} ${h[1]}"`) : tag;
    });
}

const data = {
  items: FLAG_ITEMS.map((i) => [i.id, i.answer, i.aliases, i.meta.region, i.meta.subregion ?? "", i.meta.type, i.meta.difficulty]),
  stories: FLAG_STORIES,
  facts: FLAG_FACTS,
  svgs,
};
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const body = src("scripts/standalone/template.html")
  .replace("/*__CSS__*/", () => src("scripts/standalone/app.css"))
  .replace("/*__JS__*/", () => src("scripts/standalone/app.js"))
  .replace("/*__DATA__*/", () => json);

const full = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#090b0e">
</head>
<body>
${body}
</body>
</html>
`;

const out = join(root, "standalone/flagdex.html");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, full);
console.log(`wrote ${out} (${(full.length / 1024).toFixed(0)} KB)`);

if (process.argv[2]) {
  writeFileSync(process.argv[2], body);
  console.log(`wrote ${process.argv[2]} (artifact body)`);
}
