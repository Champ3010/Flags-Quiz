import type { QuizItem } from "@/lib/engine/types";

/**
 * State/province flag quizzes. `flag` says where the artwork comes from:
 *   "rf:US-CA"  -> region-flags package (svg/US-CA.svg)
 *   "pr"        -> flag-icons code (reused world flag)
 *   undefined   -> lib/data/flags-world/svg-overrides/<id>.svg (Wikimedia)
 * An override file with the item's id always wins.
 */
const S = (
  id: string,
  answer: string,
  aliases: string[],
  region: string,
  type: QuizItem["meta"]["type"],
  difficulty: QuizItem["meta"]["difficulty"],
  flag?: string,
): QuizItem => ({ id, answer, aliases, display: { flagCode: flag ?? id }, meta: { region, type, difficulty }, contentRef: id });

const us = (code: string, answer: string, region: string, difficulty: QuizItem["meta"]["difficulty"], aliases: string[] = []) =>
  S(`us-${code.toLowerCase()}`, answer, aliases, region, "state", difficulty, `rf:US-${code}`);

export const US_ITEMS: QuizItem[] = [
  us("CT", "Connecticut", "Northeast", 4), us("ME", "Maine", "Northeast", 4), us("MA", "Massachusetts", "Northeast", 4),
  us("NH", "New Hampshire", "Northeast", 4), us("RI", "Rhode Island", "Northeast", 2), us("VT", "Vermont", "Northeast", 4),
  us("NJ", "New Jersey", "Northeast", 4), us("NY", "New York", "Northeast", 4, ["New York State"]), us("PA", "Pennsylvania", "Northeast", 4),
  us("IL", "Illinois", "Midwest", 3), us("IN", "Indiana", "Midwest", 3), us("MI", "Michigan", "Midwest", 4),
  us("OH", "Ohio", "Midwest", 1), us("WI", "Wisconsin", "Midwest", 3), us("IA", "Iowa", "Midwest", 3),
  us("KS", "Kansas", "Midwest", 3), us("MN", "Minnesota", "Midwest", 3), us("MO", "Missouri", "Midwest", 4),
  us("NE", "Nebraska", "Midwest", 4), us("ND", "North Dakota", "Midwest", 4), us("SD", "South Dakota", "Midwest", 3),
  us("DE", "Delaware", "South", 4), us("FL", "Florida", "South", 2), us("GA", "Georgia", "South", 3),
  us("MD", "Maryland", "South", 1), us("NC", "North Carolina", "South", 2), us("SC", "South Carolina", "South", 1),
  us("VA", "Virginia", "South", 4), us("WV", "West Virginia", "South", 4), us("AL", "Alabama", "South", 2),
  us("KY", "Kentucky", "South", 4), us("MS", "Mississippi", "South", 3), us("TN", "Tennessee", "South", 2),
  us("AR", "Arkansas", "South", 2), us("LA", "Louisiana", "South", 3), us("OK", "Oklahoma", "South", 3),
  us("TX", "Texas", "South", 1), us("AZ", "Arizona", "West", 1), us("CO", "Colorado", "West", 1),
  us("ID", "Idaho", "West", 4), us("MT", "Montana", "West", 3), us("NV", "Nevada", "West", 3),
  us("NM", "New Mexico", "West", 1), us("UT", "Utah", "West", 3), us("WY", "Wyoming", "West", 2),
  us("AK", "Alaska", "West", 1), us("CA", "California", "West", 1), us("HI", "Hawaii", "West", 2, ["Hawai'i", "Hawaiʻi"]),
  us("OR", "Oregon", "West", 4), us("WA", "Washington", "West", 3, ["Washington State"]),
  S("us-dc", "District of Columbia", ["Washington DC", "Washington D.C.", "DC", "D.C.", "Washington, D.C."], "South", "district", 2, "rf:US-DC"),
  S("us-pr", "Puerto Rico", [], "Territories", "territory", 2, "pr"),
  S("us-gu", "Guam", [], "Territories", "territory", 3, "gu"),
  S("us-vi", "United States Virgin Islands", ["US Virgin Islands", "U.S. Virgin Islands", "USVI", "Virgin Islands"], "Territories", "territory", 4, "vi"),
  S("us-as", "American Samoa", [], "Territories", "territory", 4, "as"),
  S("us-mp", "Northern Mariana Islands", ["Northern Marianas", "CNMI"], "Territories", "territory", 5, "mp"),
];

export const DE_ITEMS: QuizItem[] = [
  S("de-bw", "Baden-Württemberg", ["Baden-Wuerttemberg", "Baden-Wurttemberg"], "South", "state", 3),
  S("de-by", "Bavaria", ["Bayern"], "South", "state", 1),
  S("de-be", "Berlin", [], "East", "state", 1),
  S("de-bb", "Brandenburg", [], "East", "state", 3),
  S("de-hb", "Bremen", [], "North", "state", 3),
  S("de-hh", "Hamburg", [], "North", "state", 2),
  S("de-he", "Hesse", ["Hessen"], "West", "state", 3),
  S("de-ni", "Lower Saxony", ["Niedersachsen"], "North", "state", 3),
  S("de-mv", "Mecklenburg-Western Pomerania", ["Mecklenburg-Vorpommern", "Mecklenburg-West Pomerania", "Mecklenburg"], "North", "state", 4),
  S("de-nw", "North Rhine-Westphalia", ["Nordrhein-Westfalen", "NRW"], "West", "state", 3),
  S("de-rp", "Rhineland-Palatinate", ["Rheinland-Pfalz"], "West", "state", 4),
  S("de-sl", "Saarland", [], "West", "state", 4),
  S("de-sn", "Saxony", ["Sachsen"], "East", "state", 3),
  S("de-st", "Saxony-Anhalt", ["Sachsen-Anhalt"], "East", "state", 4),
  S("de-sh", "Schleswig-Holstein", [], "North", "state", 3),
  S("de-th", "Thuringia", ["Thüringen", "Thueringen"], "East", "state", 4),
];

export const AU_ITEMS: QuizItem[] = [
  S("au-nsw", "New South Wales", ["NSW"], "States", "state", 3),
  S("au-vic", "Victoria", [], "States", "state", 3),
  S("au-qld", "Queensland", [], "States", "state", 3),
  S("au-sa", "South Australia", [], "States", "state", 3),
  S("au-wa", "Western Australia", [], "States", "state", 3),
  S("au-tas", "Tasmania", [], "States", "state", 3),
  S("au-act", "Australian Capital Territory", ["ACT"], "Territories", "territory", 2),
  S("au-nt", "Northern Territory", ["NT"], "Territories", "territory", 2),
];

// De facto states, plus partially recognised states reusing their world flags.
export const DX_ITEMS: QuizItem[] = [
  S("x-ncy", "Northern Cyprus", ["Turkish Republic of Northern Cyprus", "TRNC", "North Cyprus"], "Asia", "defacto", 4),
  S("x-sml", "Somaliland", [], "Africa", "defacto", 4),
  S("x-tns", "Transnistria", ["Pridnestrovie", "Transdniestria"], "Europe", "defacto", 4),
  S("x-abk", "Abkhazia", [], "Asia", "defacto", 4),
  S("x-sos", "South Ossetia", ["Ossetia"], "Asia", "defacto", 4),
  S("dx-xk", "Kosovo", [], "Europe", "disputed", 3, "xk"),
  S("dx-tw", "Taiwan", ["Republic of China", "ROC", "Chinese Taipei"], "Asia", "disputed", 2, "tw"),
  S("dx-eh", "Western Sahara", ["Sahrawi Republic", "SADR"], "Africa", "disputed", 4, "eh"),
  S("dx-ps", "Palestine", ["State of Palestine"], "Asia", "un-observer", 3, "ps"),
];

const ca = (code: string, answer: string, type: QuizItem["meta"]["type"], difficulty: QuizItem["meta"]["difficulty"], aliases: string[] = []) =>
  S(`ca-${code.toLowerCase()}`, answer, aliases, type === "province" ? "Provinces" : "Territories", type, difficulty, `rf:CA-${code}`);

export const CA_ITEMS: QuizItem[] = [
  ca("AB", "Alberta", "province", 3), ca("BC", "British Columbia", "province", 2, ["BC"]), ca("MB", "Manitoba", "province", 3),
  ca("NB", "New Brunswick", "province", 3), ca("NL", "Newfoundland and Labrador", "province", 3, ["Newfoundland", "Newfoundland & Labrador"]),
  ca("NS", "Nova Scotia", "province", 2), ca("ON", "Ontario", "province", 3), ca("PE", "Prince Edward Island", "province", 3, ["PEI"]),
  ca("QC", "Quebec", "province", 1, ["Québec"]), ca("SK", "Saskatchewan", "province", 3),
  ca("NT", "Northwest Territories", "territory", 4, ["NWT"]), ca("NU", "Nunavut", "territory", 2), ca("YT", "Yukon", "territory", 3),
];
