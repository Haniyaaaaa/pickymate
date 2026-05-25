import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";
import { FadeIn, Stagger, StaggerItem } from "./Animate";
import { whatsappUrl, mailtoUrl, SITE } from "../config";
import { LANGUAGES } from "../i18n";

const featureIcons = ["🥗", "🎙️", "✅", "🏪"];

export function Features() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;
  const items = t("features.items", { returnObjects: true });

  return (
    <section id="features" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("features.title")}
          </h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>
            {t("features.subtitle")}
          </p>
        </FadeIn>

        <motion.div className="mt-16 grid gap-6 sm:grid-cols-2">
          {items.map((item, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div className="flex h-full gap-5 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-gray-100 transition hover:shadow-md">
                <span className="text-4xl" aria-hidden>
                  {featureIcons[i]}
                </span>
                <motion.div whileHover={{ x: 4 }} transition={{ type: "spring", stiffness: 300 }}>
                  <h3 className={`text-lg font-bold text-gray-900 ${urdu ? "font-urdu" : ""}`}>{item.title}</h3>
                  <p className={`mt-2 text-gray-600 ${urdu ? "font-urdu leading-loose" : ""}`}>{item.desc}</p>
                </motion.div>
              </div>
            </FadeIn>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export function LanguagesSection() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="languages" className="scroll-mt-24 bg-gradient-to-b from-brand/5 to-cream py-20 sm:py-28">
      <motion.div
        className="mx-auto max-w-6xl px-4 sm:px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("langs.title")}
          </h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>
            {t("langs.subtitle")}
          </p>
        </FadeIn>

        <FadeIn delay={0.15} className="mt-12">
          <p className={`text-center text-lg font-medium text-brand-dark ${urdu ? "font-urdu leading-loose" : ""}`}>
            {t("langs.list")}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {LANGUAGES.map((l, i) => (
              <motion.span
                key={l.code}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className={`rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm ring-1 ring-gray-100 ${l.fontUrdu ? "font-urdu" : ""}`}
              >
                {l.flag} {l.label}
              </motion.span>
            ))}
          </div>
        </FadeIn>
      </motion.div>
    </section>
  );
}

export function Contact() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="contact" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("contact.title")}
          </h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>
            {t("contact.subtitle")}
          </p>
        </FadeIn>

        <Stagger className="mt-12 grid gap-6 sm:mx-auto sm:max-w-2xl sm:grid-cols-2">
          <StaggerItem>
            <a
              href={mailtoUrl}
              className="group flex flex-col items-center rounded-3xl bg-white p-10 shadow-sm ring-1 ring-gray-100 transition hover:shadow-lg hover:ring-brand/30"
            >
              <span className="text-4xl">✉️</span>
              <span className={`mt-4 font-semibold text-gray-900 ${urdu ? "font-urdu" : ""}`}>
                {t("contact.email")}
              </span>
              <span className="mt-2 text-brand group-hover:underline">{SITE.emailDisplay}</span>
            </a>
          </StaggerItem>
          <StaggerItem>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center rounded-3xl bg-white p-10 shadow-sm ring-1 ring-gray-100 transition hover:shadow-lg hover:ring-brand/30"
            >
              <span className="text-4xl">💬</span>
              <span className={`mt-4 font-semibold text-gray-900 ${urdu ? "font-urdu" : ""}`}>
                {t("contact.whatsapp")}
              </span>
              <span className="mt-2 text-brand group-hover:underline">+{SITE.whatsappNumber}</span>
            </a>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

export function Footer() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 text-center sm:px-6">
        <p className={`text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t("footer.tagline")}</p>
        <motion.div className="flex gap-6 text-sm text-gray-500">
          <a href="#" className="hover:text-brand">
            {t("footer.privacy")}
          </a>
          <a href="#" className="hover:text-brand">
            {t("footer.terms")}
          </a>
        </motion.div>
        <p className="text-sm text-gray-400">
          © {year} PickyPal. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
