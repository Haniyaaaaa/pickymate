/** Pakistan city matching — full names, abbreviations, local spellings */

export const CITIES = ["Lahore", "Karachi", "Islamabad"];

const CITY_PATTERNS = [
  {
    city: "Lahore",
    patterns: [
      /\b(lahore|lhr|lhe|lahor|لاہور|لہور)\b/i,
    ],
  },
  {
    city: "Karachi",
    patterns: [
      /\b(karachi|khi|khr|krachi|kraachi|کراچی|karachi)\b/i,
    ],
  },
  {
    city: "Islamabad",
    patterns: [
      /\b(islamabad|isb|islam|isl|isbd|اسلام\s*آباد|اسلامabad|capital)\b/i,
    ],
  },
];

export function matchCity(text) {
  const raw = (text || "").trim();
  if (!raw) return null;

  if (CITIES.includes(raw)) return raw;

  const t = raw.toLowerCase().replace(/[.,!?]/g, " ");

  for (const { city, patterns } of CITY_PATTERNS) {
    if (patterns.some((re) => re.test(t) || re.test(raw))) return city;
  }

  for (const c of CITIES) {
    if (t.includes(c.toLowerCase())) return c;
  }

  return null;
}
