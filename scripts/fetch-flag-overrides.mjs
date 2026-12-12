// Downloads territory flags that flag-icons gets wrong (it shows the parent
// country's flag) from Wikimedia Commons into lib/data/flags-world/svg-overrides.
// Run: NODE_USE_ENV_PROXY=1 node scripts/fetch-flag-overrides.mjs [id ...]
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "lib/data/flags-world/svg-overrides");
const UA = "FlagQuizBuild/1.0 (personal hobby project)";

// First file that exists on Commons wins.
const OVERRIDES = {
  gp: ["Unofficial flag of Guadeloupe (local).svg", "Flag of Guadeloupe (Local).svg"],
  re: ["Proposed flag of Réunion (VAR).svg", "Flag of Réunion (unofficial).svg"],
  mq: ["Flag of Martinique.svg", "Flag-of-Martinique.svg", "Snake Flag of Martinique.svg"],
  gf: ["Flag of French Guiana.svg", "Flag of French Guiana (Local).svg"],
  yt: ["Flag of Mayotte (local).svg", "Unofficial flag of Mayotte (local).svg"],
  pm: ["Flag of Saint-Pierre and Miquelon.svg"],
  bl: ["Flag of Saint Barthélemy (local).svg", "Unofficial flag of Saint Barthélemy (local).svg"],
  mf: ["Flag of Saint-Martin (local).svg", "Flag of the Collectivity of Saint Martin.svg", "Flag of Saint Martin (France).svg", "Flag of Saint-Martin (France).svg", "Unofficial flag of Saint-Martin.svg"],
  wf: ["Flag of Wallis and Futuna.svg"],
  sh: ["Flag of Saint Helena.svg"],
};

// Commons stores File:Name at /x/xy/Name where xy is the start of md5(Name).
const fileUrl = (name) => {
  const n = name.replace(/ /g, "_");
  const h = createHash("md5").update(n, "utf8").digest("hex");
  return `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(n)}`;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(outDir, { recursive: true });
const want = process.argv.slice(2);
for (const [id, cands] of Object.entries(OVERRIDES)) {
  if (want.length && !want.includes(id)) continue;
  let done = false;
  for (const name of cands) {
    const r = await fetch(fileUrl(name), { headers: { "User-Agent": UA } });
    await sleep(Number(process.env.GAP || 1200));
    if (!r.ok) { console.log(`${id}: ${r.status} ${name}`); continue; }
    const svg = await r.text();
    if (!svg.includes("<svg")) { console.log(`${id}: not an svg ${name}`); continue; }
    writeFileSync(join(outDir, `${id}.svg`), svg);
    console.log(`${id}: OK ${name} (${svg.length} bytes)`);
    done = true;
    break;
  }
  if (!done) console.log(`${id}: FAILED`);
}
