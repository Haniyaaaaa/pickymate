import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";
import Logo from "./Logo";
import { whatsappUrl } from "../config";

const navIds = ["home", "how", "restaurants", "contact"];

export default function Navbar() {
  const { t, meta, lang, setLang, languages } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const navLabels = [
    t("nav.home"),
    t("nav.how"),
    t("nav.restaurants"),
    t("nav.contact"),
  ];

  const currentLang = languages.find((l) => l.code === lang) || languages[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-cream/90 shadow-md shadow-black/5 backdrop-blur-lg"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#home" className="flex items-center gap-3">
          <Logo className="h-11 w-11" />
          <span
            className={`text-xl font-bold tracking-tight text-gray-900 ${meta.fontUrdu ? "font-urdu text-2xl" : ""}`}
          >
            PickyPal
          </span>
        </a>

        <ul className="hidden items-center gap-5 lg:flex">
          {navIds.map((id, i) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`text-sm font-medium text-gray-700 transition hover:text-brand ${meta.fontUrdu ? "font-urdu text-base" : ""}`}
              >
                {navLabels[i]}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/restaurant/login"
              className={`rounded-full border-2 border-[#D0021B] px-4 py-1.5 text-sm font-semibold text-[#D0021B] transition hover:bg-[#D0021B]/5 ${meta.fontUrdu ? "font-urdu" : ""}`}
            >
              {t("nav.restaurantLogin")}
            </Link>
          </li>
        </ul>

        <motion.div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm transition hover:border-brand/40 hover:shadow"
              aria-expanded={langOpen}
              aria-haspopup="listbox"
            >
              <span>{currentLang.flag}</span>
              <span className={meta.fontUrdu ? "font-urdu" : ""}>{currentLang.label}</span>
              <svg className="h-4 w-4 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.ul
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute end-0 top-full mt-2 w-48 overflow-auto rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
                  role="listbox"
                >
                  {languages.map((l) => (
                    <li key={l.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={lang === l.code}
                        onClick={() => {
                          setLang(l.code);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 px-4 py-2 text-start text-sm transition hover:bg-cream ${
                          lang === l.code ? "bg-brand/10 font-semibold text-brand" : "text-gray-700"
                        } ${l.fontUrdu ? "font-urdu" : ""}`}
                      >
                        <span>{l.flag}</span>
                        {l.label}
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark sm:inline-block ${meta.fontUrdu ? "font-urdu" : ""}`}
          >
            {t("hero.cta")}
          </a>

          <button
            type="button"
            className="rounded-lg p-2 text-gray-800 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </motion.div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-100 bg-white/95 backdrop-blur-lg lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-4 py-4">
              {navIds.map((id, i) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-gray-800 hover:bg-cream ${meta.fontUrdu ? "font-urdu text-lg" : ""}`}
                  >
                    {navLabels[i]}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/restaurant/login"
                  onClick={() => setMobileOpen(false)}
                  className={`mt-1 block rounded-full border-2 border-[#D0021B] px-4 py-3 text-center font-semibold text-[#D0021B] ${meta.fontUrdu ? "font-urdu" : ""}`}
                >
                  {t("nav.restaurantLogin")}
                </Link>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-2 block rounded-full bg-brand px-4 py-3 text-center font-semibold text-white ${meta.fontUrdu ? "font-urdu" : ""}`}
                >
                  {t("hero.cta")}
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
