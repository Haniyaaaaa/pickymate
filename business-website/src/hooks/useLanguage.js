import { useTranslation } from "react-i18next";
import { getLanguageMeta, LANGUAGES } from "../i18n";

export function useLanguage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const meta = getLanguageMeta(lang);

  return {
    t,
    lang,
    meta,
    languages: LANGUAGES,
    setLang: (code) => i18n.changeLanguage(code),
  };
}
