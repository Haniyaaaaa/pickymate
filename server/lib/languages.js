/** Supported regional languages — codes match Supabase users.language_preference */

export const LANGUAGES = [
  { code: "ur", name: "Urdu", native: "اردو", aliases: ["urdu", "urduu", "اردو", "1"] },
  { code: "pa", name: "Punjabi", native: "پنجابی", aliases: ["punjabi", "panjabi", "pnb", "پنجابی", "2"] },
  { code: "ps", name: "Pashto", native: "پښتو", aliases: ["pashto", "pukhto", "pakhto", "پښتو", "3"] },
  { code: "sd", name: "Sindhi", native: "سنڌي", aliases: ["sindhi", "snd", "سنڌي", "سندھی", "4"] },
  { code: "sk", name: "Saraiki", native: "سرائیکی", aliases: ["saraiki", "seraiki", "multani", "سرائیکی", "5"] },
  { code: "bal", name: "Balochi", native: "بلوچی", aliases: ["balochi", "baluchi", "بلوچی", "6"] },
  { code: "hnd", name: "Hindko", native: "ہندکو", aliases: ["hindko", "hinko", "ہندکو", "7"] },
];

export const LANGUAGE_CODES = new Set(LANGUAGES.map((l) => l.code));

export function languageLabel(code) {
  const lang = LANGUAGES.find((l) => l.code === code);
  return lang ? `${lang.name} (${lang.native})` : "Urdu";
}

export function languagePromptInstruction(code) {
  const instructions = {
    ur: "Reply ONLY in natural Roman Urdu exactly as Pakistanis chat on WhatsApp. Native fluency — not Hindi, not formal Urdu. Warm feminine assistant tone.",
    pa: "Reply ONLY in natural Roman Punjabi (Lahore/Jhang/Multan style). Must sound like a native Punjabi speaker — perfect grammar and idioms. NOT Hindi. NOT Urdu mix unless user mixes. Warm feminine tone.",
    ps: "Reply ONLY in natural Roman Pashto. Native Peshawar/Quetta style — perfect Pashto, not Urdu. Warm feminine tone.",
    sd: "Reply ONLY in natural Roman Sindhi. Native Hyderabad/Karachi Sindhi style. Warm feminine tone.",
    sk: "Reply ONLY in natural Roman Saraiki (Multan/Bahawalpur). Native Saraiki — not Punjabi, not Urdu. Warm feminine tone.",
    bal: "Reply ONLY in natural Roman Balochi. Native Quetta style. Warm feminine tone.",
    hnd: "Reply ONLY in natural Roman Hindko (Peshawar/Abbottabad/Hazara). Native Hindko — not Pashto, not Urdu. Warm feminine tone.",
  };
  return instructions[code] || instructions.ur;
}

/** Whisper language hint (ISO 639-1). Urdu works well for many North Pakistani languages in Roman. */
export function whisperLanguageHint(code) {
  const hints = {
    ur: "ur",
    pa: "pa",
    ps: "ps",
    sd: "sd",
    sk: "ur",
    bal: "ur",
    hnd: "ur",
  };
  return hints[code] || undefined;
}

export function parseLanguageChoice(text) {
  const t = (text || "").trim().toLowerCase();
  if (!t) return null;

  for (const lang of LANGUAGES) {
    if (t === lang.code) return lang.code;
    if (t === lang.name.toLowerCase()) return lang.code;
    if (t === lang.native) return lang.code;
    for (const alias of lang.aliases) {
      if (t === alias.toLowerCase() || t.includes(alias.toLowerCase())) return lang.code;
    }
  }

  const num = parseInt(t.match(/^(\d)$/)?.[1] ?? "", 10);
  if (num >= 1 && num <= LANGUAGES.length) return LANGUAGES[num - 1].code;

  return null;
}

export function languageAskMessage() {
  return (
    "Theek hai! Jo zubaan aap ko aasan lagti ho wo likh dein — " +
    "Urdu, Punjabi, Pashto, Sindhi, Saraiki, Balochi, ya Hindko."
  );
}
