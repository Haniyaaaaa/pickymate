import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";
import { whatsappUrl } from "../config";
import Logo from "./Logo";

export default function Hero() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section
      id="home"
      className="hero-grain relative min-h-screen overflow-hidden bg-gradient-to-br from-brand via-brand to-brand-dark pt-28 pb-20 text-white"
    >
      <motion.div
        className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-light/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: meta.dir === "rtl" ? 40 : -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span
            className={`inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur ${urdu ? "font-urdu" : ""}`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
            {t("hero.badge")}
          </span>

          <h1
            className={`mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15] ${urdu ? "font-urdu" : ""}`}
          >
            {t("hero.title")}
          </h1>

          <p className={`mt-6 max-w-xl text-lg text-white/90 sm:text-xl ${urdu ? "font-urdu leading-loose" : ""}`}>
            {t("hero.subtitle")}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <motion.a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              className={`inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-bold text-brand shadow-xl ${urdu ? "font-urdu" : ""}`}
            >
              <WhatsAppIcon />
              {t("hero.cta")}
            </motion.a>
            <motion.a
              href="#restaurants"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className={`inline-flex items-center rounded-full border-2 border-white/60 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10 ${urdu ? "font-urdu" : ""}`}
            >
              {t("hero.ctaSecondary")}
            </motion.a>
          </div>
        </motion.div>

        <motion.div
          className="flex justify-center lg:justify-end"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div className="relative">
            <div className="absolute inset-0 scale-110 rounded-full bg-white/20 blur-2xl animate-pulse-soft" />
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
            >
              <Logo className="h-56 w-56 sm:h-72 sm:w-72 rounded-[2.5rem] ring-4 ring-white/30" />
            </motion.div>
            <motion.div
              className="absolute -bottom-4 -left-4 rounded-2xl bg-white px-4 py-3 text-brand shadow-xl sm:-left-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <p className={`text-xs font-medium text-gray-500 ${urdu ? "font-urdu" : ""}`}>8 languages</p>
              <p className={`text-sm font-bold ${urdu ? "font-urdu" : ""}`}>🇵🇰 Pakistan</p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <motion.a
          href="#how"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
          className="flex flex-col items-center text-white/70"
          aria-label="Scroll"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </motion.a>
      </div>
    </section>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
