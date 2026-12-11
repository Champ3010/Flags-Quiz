// Builds a single offline HTML file of the flag quiz from the app's own data.
// Run: npm run build:standalone  ->  standalone/flagdex.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { FLAG_ITEMS } = await import(join(root, "lib/data/flags-world/items.ts"));
const { FLAG_STORIES } = await import(join(root, "lib/data/flags-world/stories.ts"));

const svgs = {};
for (const it of FLAG_ITEMS) {
  const code = it.display.flagCode ?? it.id;
  svgs[it.id] = readFileSync(join(root, "node_modules/flag-icons/flags/4x3", `${code}.svg`), "utf8")
    .replace(/<\?xml[^>]*>\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const data = {
  items: FLAG_ITEMS.map((i) => [i.id, i.answer, i.aliases, i.meta.region, i.meta.type, i.meta.difficulty]),
  stories: FLAG_STORIES,
  svgs,
};
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const body = readFileSync(join(root, "scripts/standalone/template.html"), "utf8").replace("/*__DATA__*/", () => json);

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
