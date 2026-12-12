// Downloads flags that no npm package has (or gets wrong) from Wikimedia Commons
// into lib/data/flags-world/svg-overrides/<id>.svg. Commons throttles hard, so
// this waits between requests and backs off on 429.
// Run: NODE_USE_ENV_PROXY=1 node scripts/fetch-flag-overrides.mjs [--missing] [id ...]
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "lib/data/flags-world/svg-overrides");
const UA = "FlagQuizBuild/1.0 (personal hobby project)";
const GAP = Number(process.env.GAP || 6000);

// First file that exists on Commons wins.
const OVERRIDES = {
  // French and British territories that flag-icons draws with the parent's flag
  gp: ["Unofficial flag of Guadeloupe (local).svg", "Flag of Guadeloupe (Local).svg"],
  re: ["Proposed flag of Réunion (VAR).svg", "Flag of Réunion (unofficial).svg"],
  mq: ["Flag-of-Martinique.svg", "Flag of Martinique.svg"],
  gf: ["Flag of French Guiana.svg"],
  yt: ["Flag of Mayotte (local).svg", "Unofficial flag of Mayotte (local).svg"],
  pm: ["Flag of Saint-Pierre and Miquelon.svg"],
  bl: ["Flag of Saint Barthélemy (local).svg"],
  wf: ["Flag of Wallis and Futuna.svg"],
  sh: ["Flag of Saint Helena.svg"],
  // world additions missing from flag-icons
  "bq-sa": ["Flag of Saba.svg"],
  aq_bat: ["Flag of the British Antarctic Territory.svg"],
  "x-ncy": ["Flag of the Turkish Republic of Northern Cyprus.svg", "Flag of Northern Cyprus.svg"],
  "x-sml": ["Flag of Somaliland.svg"],
  "x-tns": ["Flag of Transnistria (state).svg", "Flag of Transnistria.svg"],
  "x-abk": ["Flag of the Republic of Abkhazia.svg", "Flag of Abkhazia.svg"],
  "x-sos": ["Flag of South Ossetia.svg"],
  // US flags changed since region-flags was published
  "us-ut": ["Flag of Utah.svg"],
  "us-mn": ["Flag of Minnesota.svg"],
  "us-ms": ["Flag of Mississippi.svg"],
  // German states, state flags with arms
  "de-bw": ["Flag of Baden-Württemberg (state, lesser arms).svg", "Flag of Baden-Württemberg (state, greater arms).svg"],
  "de-by": ["Flag of Bavaria (lozengy with arms).svg", "Flag of Bavaria (lozengy).svg"],
  "de-be": ["Flag of Berlin.svg"],
  "de-bb": ["Flag of Brandenburg.svg"],
  "de-hb": ["Flag of Bremen (state, middle arms).svg", "Flag of Bremen.svg"],
  "de-hh": ["Flag of Hamburg.svg"],
  "de-he": ["Flag of Hesse (state).svg", "Flag of Hesse.svg"],
  "de-ni": ["Flag of Lower Saxony.svg"],
  "de-mv": ["Flag of Mecklenburg-Western Pomerania.svg"],
  "de-nw": ["Flag of North Rhine-Westphalia.svg"],
  "de-rp": ["Flag of Rhineland-Palatinate.svg"],
  "de-sl": ["Flag of Saarland.svg"],
  "de-sn": ["Flag of Saxony (state).svg", "Flag of Saxony.svg"],
  "de-st": ["Flag of Saxony-Anhalt (state).svg", "Flag of Saxony-Anhalt.svg"],
  "de-sh": ["Flag of Schleswig-Holstein (state).svg", "Flag of Schleswig-Holstein.svg"],
  "de-th": ["Flag of Thuringia (state).svg", "Flag of Thuringia.svg"],
  // Australian states and territories
  "au-nsw": ["Flag of New South Wales.svg"],
  "au-vic": ["Flag of Victoria (Australia).svg"],
  "au-qld": ["Flag of Queensland.svg"],
  "au-sa": ["Flag of South Australia.svg"],
  "au-wa": ["Flag of Western Australia.svg"],
  "au-tas": ["Flag of Tasmania.svg"],
  "au-act": ["Flag of the Australian Capital Territory.svg"],
  "au-nt": ["Flag of the Northern Territory.svg"],
  mf: ["Flag of the Collectivity of Saint Martin.svg", "Flag of Saint Martin (France).svg", "Flag of Saint-Martin (France).svg"],
};

// Commons stores File:Name at /x/xy/Name where xy is the start of md5(Name).
const fileUrl = (name) => {
  const n = name.replace(/ /g, "_");
  const h = createHash("md5").update(n, "utf8").digest("hex");
  return `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(n)}`;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const onlyMissing = args.includes("--missing");
const want = args.filter((a) => !a.startsWith("--"));
const failed = [];
for (const [id, cands] of Object.entries(OVERRIDES)) {
  if (want.length && !want.includes(id)) continue;
  if (onlyMissing && existsSync(join(outDir, `${id}.svg`))) continue;
  let done = false;
  for (const name of cands) {
    for (let attempt = 0; attempt < 6 && !done; attempt++) {
      const r = await fetch(fileUrl(name), { headers: { "User-Agent": UA } });
      await sleep(GAP);
      if (r.status === 429) { await sleep(30000 * (attempt + 1)); continue; }
      if (!r.ok) { console.log(`${id}: ${r.status} ${name}`); break; }
      const svg = await r.text();
      if (!svg.includes("<svg")) { console.log(`${id}: not an svg ${name}`); break; }
      writeFileSync(join(outDir, `${id}.svg`), svg);
      console.log(`${id}: OK ${name}`);
      done = true;
    }
    if (done) break;
  }
  if (!done) { console.log(`${id}: FAILED`); failed.push(id); }
}
console.log(failed.length ? `failed: ${failed.join(" ")}` : "all done");
