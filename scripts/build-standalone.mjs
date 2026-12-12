// Builds a single offline HTML file of the flag quizzes from the app's own data.
// Run: npm run build:standalone  ->  standalone/flagdex.html  (+ optional artifact body path)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(root, p), "utf8");
const load = (p) => import(join(root, p));
const { FLAG_ITEMS } = await load("lib/data/flags-world/items.ts");
const { FLAG_STORIES } = await load("lib/data/flags-world/stories.ts");
const { US_ITEMS, DE_ITEMS, AU_ITEMS, CA_ITEMS, DX_ITEMS } = await load("lib/data/subdivisions/index.ts");
const { SUB_FACTS } = await load("lib/data/subdivisions/facts.ts");
const FACTS = {};
for (const r of ["africa", "americas", "asia", "europe", "oceania", "extra"])
  Object.assign(FACTS, ...Object.values(await load(`lib/data/flags-world/facts/${r}.ts`)));
Object.assign(FACTS, SUB_FACTS);

const { optimize } = await import("svgo");
const OVERRIDES = join(root, "lib/data/flags-world/svg-overrides");
// Seal-style state flags can be 800 KB; svgo with low precision cuts ~70%.
const shrink = (svg) => {
  if (svg.length < 30000) return svg;
  const vb = svg.match(/viewBox="[\d.\-\s]+?\s([\d.]+)\s[\d.]+"/);
  const w = vb ? Number(vb[1]) : Number((svg.match(/<svg[^>]*\swidth="([\d.eE+]+)/) || [])[1] || 1000);
  const floatPrecision = w >= 300 ? 1 : w >= 30 ? 2 : 3;
  try { return optimize(svg, { multipass: true, floatPrecision }).data; } catch { return svg; }
};
const clean = (svg) => shrink(svg)
  .replace(/<\?xml[^>]*>\s*/, "")
  .replace(/<!DOCTYPE[^>]*>\s*/i, "")
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/<metadata[\s\S]*?<\/metadata>/g, "")
  .replace(/\s+/g, " ")
  .trim()
  .replace(/<svg\b[^>]*>/, (tag) => {
    if (/viewBox=/.test(tag)) return tag;
    const w = tag.match(/\swidth="([\d.eE+]+)/), h = tag.match(/\sheight="([\d.eE+]+)/);
    return w && h ? tag.replace("<svg", `<svg viewBox="0 0 ${Number(w[1])} ${Number(h[1])}"`) : tag;
  });

// Returns [svgKey, filePath] for an item. Shared world flags reuse the world key.
function source(it, worldIds) {
  const own = join(OVERRIDES, `${it.id}.svg`);
  if (existsSync(own)) return [it.id, own];
  const code = it.display.flagCode ?? it.id;
  if (code.startsWith("rf:")) return [it.id, join(root, "node_modules/region-flags/svg", `${code.slice(3)}.svg`)];
  if (code !== it.id && worldIds.has(code)) return [code, null];
  return [it.id, join(root, "node_modules/flag-icons/flags/4x3", `${code}.svg`)];
}

const svgs = {};
const worldIds = new Set(FLAG_ITEMS.map((i) => i.id));
const quizzes = [];
for (const [id, items] of [["world", FLAG_ITEMS], ["us", US_ITEMS], ["de", DE_ITEMS], ["au", AU_ITEMS], ["ca", CA_ITEMS], ["dx", DX_ITEMS]]) {
  const rows = [], missing = [];
  for (const it of items) {
    const [key, file] = source(it, worldIds);
    if (file) {
      if (!existsSync(file)) { missing.push(it.id); continue; }
      svgs[key] ??= clean(readFileSync(file, "utf8"));
    }
    if (!FACTS[it.id] && key !== it.id && FACTS[key]) FACTS[it.id] = FACTS[key];
    if (!FACTS[it.id]) console.warn(`${id}: no facts for ${it.id}`);
    rows.push([it.id, it.answer, it.aliases, it.meta.region, it.meta.subregion ?? "", it.meta.type, it.meta.difficulty, key]);
  }
  if (missing.length) console.warn(`${id}: skipped (no flag artwork yet): ${missing.join(" ")}`);
  quizzes.push({ id, items: rows });
}

// Very detailed flags (state seals) become 640px WebP images, cached by content hash.
const { createHash } = await import("node:crypto");
const RASTER = join(root, "lib/data/flags-world/raster-cache");
mkdirSync(RASTER, { recursive: true });
const big = Object.entries(svgs).filter(([, s]) => s.length > 60000);
const todo = [];
for (const [key, svg] of big) {
  const file = join(RASTER, createHash("sha1").update(svg).digest("hex").slice(0, 16) + ".webp");
  if (existsSync(file)) svgs[key] = "data:image/webp;base64," + readFileSync(file).toString("base64");
  else todo.push([key, svg, file]);
}
if (todo.length) {
  let chromium;
  try { chromium = (await import("playwright")).chromium; } catch {
    try { chromium = (await import("/opt/node-tools/node_modules/playwright/index.js")).default.chromium; } catch {}
  }
  if (!chromium) console.warn(`playwright not found; ${todo.length} large flags stay as SVG`);
  else {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    for (const [key, svg, file] of todo) {
      const vb = svg.match(/viewBox="([\d.\-]+)[\s,]+([\d.\-]+)[\s,]+([\d.]+)[\s,]+([\d.]+)"/);
      const ratio = vb ? Number(vb[4]) / Number(vb[3]) : 2 / 3;
      const W = 640, H = Math.round(W * ratio);
      const b64 = await page.evaluate(async ({ svg, W, H }) => {
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        const c = document.createElement("canvas"); c.width = W; c.height = H;
        c.getContext("2d").drawImage(img, 0, 0, W, H);
        return c.toDataURL("image/webp", 0.85).split(",")[1];
      }, { svg, W, H });
      writeFileSync(file, Buffer.from(b64, "base64"));
      svgs[key] = "data:image/webp;base64," + b64;
    }
    await browser.close();
  }
}

const json = JSON.stringify({ quizzes, stories: FLAG_STORIES, facts: FACTS, svgs }).replace(/</g, "\\u003c");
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
