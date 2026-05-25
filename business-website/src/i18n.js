import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ur from "./locales/ur.json";
import pa from "./locales/pa.json";
import ps from "./locales/ps.json";
import sd from "./locales/sd.json";
import skr from "./locales/skr.json";
import hi from "./locales/hi.json";
import bal from "./locales/bal.json";

export const LANGUAGES = [
  { code: "en", flag: "🇬🇧", label: "English", dir: "ltr", fontUrdu: false },
  { code: "ur", flag: "🇵🇰", label: "اردو", dir: "rtl", fontUrdu: true },
  { code: "pa", flag: "🇵🇰", label: "ਪੰਜਾਬੀ", dir: "ltr", fontUrdu: true },
  { code: "sd", flag: "🇵🇰", label: "سنڌي", dir: "rtl", fontUrdu: true },
  { code: "skr", flag: "🇵🇰", label: "سرائیکی", dir: "rtl", fontUrdu: true },
  { code: "ps", flag: "🇵🇰", label: "پښتو", dir: "rtl", fontUrdu: true },
  { code: "bal", flag: "🇵🇰", label: "بلوچی", dir: "rtl", fontUrdu: true },
  { code: "hi", flag: "🇵🇰", label: "ہندکو", dir: "rtl", fontUrdu: true },
];

const RTL_LANGS = new Set(["ur", "ps", "sd", "skr", "bal", "hi"]);

function applyDocumentLanguage(lng) {
  const meta = LANGUAGES.find((l) => l.code === lng) || LANGUAGES[0];
  document.documentElement.lang = lng;
  document.documentElement.dir = meta.dir;
  document.body.dir = meta.dir;
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ur: { translation: ur },
    pa: { translation: pa },
    ps: { translation: ps },
    sd: { translation: sd },
    skr: { translation: skr },
    hi: { translation: hi },
    bal: { translation: bal },
  },
  lng: localStorage.getItem("pickypal-lang") || "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

applyDocumentLanguage(i18n.language);

i18n.on("languageChanged", (lng) => {
  localStorage.setItem("pickypal-lang", lng);
  applyDocumentLanguage(lng);
});

export function isRtl(lng = i18n.language) {
  return RTL_LANGS.has(lng);
}

export function getLanguageMeta(lng = i18n.language) {
  return LANGUAGES.find((l) => l.code === lng) || LANGUAGES[0];
}

export default i18n;
