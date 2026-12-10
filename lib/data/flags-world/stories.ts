/**
 * Flag stories: the design symbolism, history, and cultural meaning behind
 * each flag. Keyed by the same ID as items.ts (ISO 3166-1 alpha-2).
 *
 * Seed set: ~25 iconic flags whose stories are both well-documented and
 * interesting. More can be added over time — every entry is purely additive
 * content and the UI gracefully handles missing entries.
 */
export const FLAG_STORIES: Record<string, string> = {
  us: "13 horizontal stripes — 7 red, 6 white — represent the original 13 colonies that declared independence from Britain in 1776. The blue canton holds 50 white stars, one for each current state; the number has changed 27 times since 1777, most recently in 1960 when Hawaii was admitted. Betsy Ross is traditionally credited with sewing the first version, though the attribution is disputed. The colors have no official meaning for the flag itself, but on the Great Seal red stands for valor, white for purity, and blue for vigilance.",

  gb: "The Union Jack combines three crosses: the red cross of St George (England) on a white field, the white diagonal saltire of St Andrew (Scotland) on blue, and the red diagonal saltire of St Patrick (Ireland) on white. Its current form dates to 1801, when Ireland joined Great Britain. The St Andrew's saltire sits beneath the St Patrick's one, and the asymmetry means the flag is flown with the broader white diagonal uppermost nearest the pole — otherwise it's upside down, traditionally a distress signal.",

  fr: "The French tricolore of blue, white, and red was born during the French Revolution in 1789, when the citizens' militia of Paris wore a cockade combining the city's colors (blue and red) with the royal white of the Bourbon monarchy. Officially adopted in 1794, it became one of the most influential flag designs in history — the direct template for dozens of national flags from Italy to Ireland to Côte d'Ivoire.",

  de: "Black, red, and gold have been German colors since the 1848 revolutions, drawn from the uniforms of a volunteer corps that fought against Napoleon. Black and red represented the darkness of oppression and the blood spilled fighting it; gold was the dawn of freedom. The Weimar Republic adopted it in 1919, the Nazis replaced it in 1933, and the postwar republics restored it in 1949. Today it symbolizes the continuity of democratic Germany across its political ruptures.",

  jp: "The Nisshōki or Hinomaru — 'sun disc flag' — shows a red circle on a white field, representing the sun. Japan has been called the 'Land of the Rising Sun' since at least the 7th century, when envoys to the Chinese court referred to their homeland that way. The current proportions and shade were codified only in 1999, but the basic design has been in continuous use since the 1870s and dates back centuries before that on battle standards.",

  cn: "Adopted in 1949 after the Communist victory in the Chinese Civil War. The red field stands for the revolution and the blood of martyrs. The large gold star represents the Communist Party; the four smaller stars arc around it, each pointing inward to show the unity of the four social classes — the working class, peasantry, urban petty bourgeoisie, and national bourgeoisie — under Party leadership.",

  br: "Adopted in 1889, four days after Brazil became a republic. The green represents the forests, the yellow rhombus the mineral wealth (originally the gold of the house of Habsburg, through Emperor Pedro I's wife). The blue celestial sphere shows the sky over Rio de Janeiro at 8:30 a.m. on November 15, 1889 — the moment the republic was proclaimed — with 27 stars arranged as actual constellations, one for each state and the Federal District. The banner reads 'Ordem e Progresso' (Order and Progress), a motto drawn from Auguste Comte's positivist philosophy.",

  ca: "The red-white-red stripes (the 'Canadian pale') were chosen in 1965 to replace the Red Ensign. Red and white had been declared Canada's official colors by King George V in 1921. The eleven-pointed maple leaf is stylized — a real maple leaf has far more points — and the design was selected by a parliamentary committee over thousands of submissions after a fierce debate known as the 'Great Flag Debate.'",

  za: "Adopted in 1994 for the first fully democratic elections. The Y-shape converging into a single horizontal band represents the convergence of South Africa's diverse peoples moving forward together. The colors combine those of the Boer republics (red, white, blue) and of the African National Congress (black, green, gold). It is the only national flag with six colors as part of its primary design.",

  il: "Adopted in 1948, days after independence. The two blue horizontal bars evoke the tallit, the Jewish prayer shawl. The Star of David (Magen David) in the center has been a symbol of Jewish identity since medieval times and was chosen by the First Zionist Congress in 1897 as the emblem of the Zionist movement. The specific shade of blue was debated for decades and only formally standardized in 2007.",

  lb: "The cedar in the center is the Cedrus libani, the Lebanon cedar, mentioned over 70 times in the Bible and the national symbol since antiquity. Once the forests blanketed the mountains; the wood built Solomon's Temple and the Phoenician fleets. The red bands represent the blood shed for liberation; the white symbolizes peace and the snow on Mount Lebanon.",

  ke: "Adopted in 1963 at independence from Britain. Black represents the people of Kenya, red the blood shed in the struggle for freedom, green the land and natural wealth. The two crossed white spears and the Maasai shield in the center represent the defense of all those things. The specific shield pattern draws on the martial tradition of the Maasai people.",

  mx: "The green-white-red tricolor dates to 1821, after independence from Spain. The coat of arms in the center shows an eagle perched on a prickly pear cactus, devouring a serpent — a direct illustration of the Aztec founding myth of Tenochtitlán, in which the god Huitzilopochtli told the wandering Mexica to settle where they saw this exact sign. They found it on a small island in Lake Texcoco, where Mexico City now stands.",

  in: "The Tiranga ('tricolor') was adopted in 1947, days before independence. Saffron represents courage and sacrifice, white truth and peace, green faith and chivalry. The Ashoka Chakra at the center — a 24-spoke navy-blue wheel — is taken from the Lion Capital of the 3rd-century BCE emperor Ashoka, and represents the eternal wheel of law (dharma). The 24 spokes also represent 24 qualities such as love, courage, patience, and self-sacrifice.",

  au: "The Union Jack in the canton reflects Australia's history as a British colony. The large seven-pointed Commonwealth Star below it represents the six states and the combined territories. The five stars on the fly form the Southern Cross constellation, visible year-round from the southern hemisphere and a navigational marker since the earliest European voyages to Australia. The current design dates to 1901 and was chosen from over 32,000 competition entries.",

  nz: "Like Australia's flag, New Zealand's features the Union Jack and the Southern Cross — but with only four stars, each red with a white border. A 2015–2016 referendum offered citizens the chance to replace it, often with a silver fern design; the existing flag was retained by 56.6% to 43.2%.",

  ar: "The sky-blue and white come from the cockade worn by patriots during the 1810 May Revolution against Spanish rule. The 'Sun of May' in the center — with its 32 rays alternating straight and wavy — commemorates the sun appearing through clouds during the revolution. The face in the sun is stylized after Inti, the Incan sun god.",

  ch: "One of only two square national flags, alongside Vatican City. The white cross on a red field dates to the 13th century, used by the army of the Holy Roman Empire's Swiss forces. It directly inspired the Red Cross emblem in 1863 — reversed colors — as founder Henri Dunant was Swiss and wanted to honor his country.",

  ne: "The world's only non-rectangular national flag — two stacked pennant-like triangles. The shapes represent the Himalayas. The crimson red is Nepal's national color and the color of the rhododendron (the national flower). The crescent moon in the upper pennant and the sun in the lower one symbolize the hope that Nepal will last as long as they do. The faces were removed from the moon and sun in a 1962 simplification.",

  ru: "The white-blue-red tricolor dates to 1696, when Peter the Great commissioned it after visiting the Netherlands. (The Dutch tricolor is the same colors in the same order horizontally.) It was abandoned during the Soviet era and restored in 1991 when the USSR dissolved. The colors have been variously said to represent nobility (white), honesty (blue), and courage (red), though no official meaning has ever been codified.",

  it: "Green, white, and red were first flown by soldiers of the Cisalpine Republic — a Napoleonic client state — in 1797, modeled directly on the French tricolore but with green replacing blue. (The green reportedly reflected the uniforms of the Milan civic guard.) The design was adopted by the Kingdom of Italy at unification in 1861 and retained by the republic in 1946.",

  es: "The red and yellow of Spain date to 1785, when King Charles III ordered a new naval flag that would be visible from a great distance at sea. The ratio of the central yellow band to the red bands is 2:1:1, giving it an unusually heavy yellow stripe. The coat of arms contains the arms of the historic kingdoms of Castile, León, Aragón, Navarre, and Granada.",

  gr: "Nine horizontal stripes alternating blue and white, with a white cross on a blue canton. The stripes are said to represent the nine syllables of the Greek independence slogan 'Ελευθερία ή Θάνατος' (Eleftheria i Thanatos — 'Freedom or Death'). The white cross reflects Greek Orthodoxy. The design dates to 1822, a year after the Greek War of Independence began.",

  tr: "The red field and white crescent moon with star have roots going back to the Ottoman Empire's 1844 flag reform, though the crescent as a symbol predates Islam entirely — it was used by ancient Byzantium and appears on Roman coins. One legend holds that Sultan Murad II dreamt of a crescent and star floating in a pool of Ottoman soldiers' blood after the Battle of Kosovo in 1448.",

  kr: "The Taegukgi features a red-and-blue yin-yang (taeguk) representing universal cosmic balance. The four black trigrams in the corners are from the I Ching: ☰ heaven, ☷ earth, ☵ water, ☲ fire. The white field represents peace and purity, long associated with the Korean people who have historically preferred white garments. Adopted in 1882, retained after the 1948 founding of South Korea.",

  gl: "Adopted in 1985, Greenland's flag is one of the few in the world not based on a cross. The circle is split: the white upper half with a red semicircle below, and the red upper half with a white semicircle above. The red represents the sun; the white represents the ice cap. Together they depict the sun setting into the fjords. Greenland's flag is sometimes contrasted with Denmark's (which flies over it) to represent an increasingly independent Greenlandic identity.",

  va: "One of only two square national flags (alongside Switzerland). Two vertical bands of yellow and white (the colors of the Holy See) with the papal coat of arms on the white: the crossed keys of Saint Peter — gold for the kingdom of heaven, silver for spiritual authority on earth — beneath the papal tiara. Adopted in 1929 when Vatican City was established as an independent state via the Lateran Treaty with Italy.",

  ph: "Uniquely, the Philippines' flag can be flown 'upside down' — blue on top in peacetime, red on top during war. The white triangle on the hoist side represents equality and liberty. Its three stars represent the main geographical regions (Luzon, Visayas, Mindanao). The eight-rayed sun represents the first eight provinces to revolt against Spanish rule in 1896; each ray stands for one province.",

  cu: "Cuba's flag — three blue stripes alternating with two white, plus a red triangle with a single white star — was designed in 1849 by exiled poet Narciso López. The blue stripes represented the three military districts Cuba was divided into, the white symbolized purity of patriotic intent, the red stood for the blood shed in the fight for independence, and the lone star — 'La Estrella Solitaria' — represented Cuba as a new, free state. The design directly inspired Puerto Rico's flag (same pattern, colors swapped).",
};

export function getFlagStory(id: string): string | undefined {
  const s = FLAG_STORIES[id];
  if (!s || s.trim().length === 0) return undefined;
  return s;
}
