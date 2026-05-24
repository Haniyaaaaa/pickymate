import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";
import { FadeIn, Stagger, StaggerItem } from "./Animate";
import { whatsappUrl, mailtoUrl, SITE } from "../config";

const featureIcons = ["🥗", "🎙️", "✅", "🏪"];

export function HowItWorks() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="how" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>{t.how.title}</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t.how.subtitle}</p>
        </FadeIn>

        <Stagger className="mt-16 grid gap-8 md:grid-cols-3">
          {t.how.steps.map((step, i) => (
            <StaggerItem key={i}>
              <motion.div
                whileHover={{ y: -6 }}
                className="relative h-full rounded-3xl border border-gray-100 bg-cream p-8 shadow-sm transition-shadow hover:shadow-lg"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-white">
                  {i + 1}
                </span>
                <h3 className={`mt-6 text-xl font-bold text-gray-900 ${urdu ? "font-urdu" : ""}`}>{step.title}</h3>
                <p className={`mt-3 text-gray-600 ${urdu ? "font-urdu leading-loose" : ""}`}>{step.desc}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function Features() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="features" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>{t.features.title}</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t.features.subtitle}</p>
        </FadeIn>

        <div className="mt-16 grid gap-6 sm:grid-cols-2">
          {t.features.items.map((item, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div className="flex h-full gap-5 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-gray-100 transition hover:shadow-md">
                <span className="text-4xl" aria-hidden>{featureIcons[i]}</span>
                <div>
                  <h3 className={`text-lg font-bold text-gray-900 ${urdu ? "font-urdu" : ""}`}>{item.title}</h3>
                  <p className={`mt-2 text-gray-600 ${urdu ? "font-urdu leading-loose" : ""}`}>{item.desc}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LanguagesSection() {
  const { t, meta, languages } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="languages" className="scroll-mt-24 bg-gradient-to-b from-brand/5 to-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>{t.langs.title}</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t.langs.subtitle}</p>
        </FadeIn>

        <FadeIn delay={0.15} className="mt-12">
          <p className={`text-center text-lg font-medium text-brand-dark ${urdu ? "font-urdu leading-loose" : ""}`}>
            {t.langs.list}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {languages.map((l, i) => (
              <motion.span
                key={l.code}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm ring-1 ring-gray-100 ${l.fontUrdu ? "font-urdu" : ""}`}
              >
                {l.native}
              </motion.span>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

export function Partners() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="partners" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-900 to-gray-800 px-8 py-14 text-white sm:px-14">
          <FadeIn>
            <h2 className={`text-3xl font-bold sm:text-4xl ${urdu ? "font-urdu" : ""}`}>{t.partners.title}</h2>
            <p className={`mt-4 max-w-xl text-lg text-gray-300 ${urdu ? "font-urdu leading-loose" : ""}`}>{t.partners.subtitle}</p>
            <ul className={`mt-8 space-y-3 ${urdu ? "font-urdu" : ""}`}>
              {t.partners.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-200">
                  <span className="mt-1 text-brand-light">✓</span>
                  {b}
                </li>
              ))}
            </ul>
            <a
              href={mailtoUrl}
              className={`mt-10 inline-flex rounded-full bg-brand px-8 py-3.5 font-semibold text-white transition hover:bg-brand-light ${urdu ? "font-urdu" : ""}`}
            >
              {t.partners.cta}
            </a>
          </FadeIn>
        </div>
      </div>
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
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>{t.contact.title}</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t.contact.subtitle}</p>
        </FadeIn>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 sm:max-w-2xl sm:mx-auto">
          <FadeIn delay={0.1}>
            <a
              href={mailtoUrl}
              className="group flex flex-col items-center rounded-3xl bg-white p-10 shadow-sm ring-1 ring-gray-100 transition hover:shadow-lg hover:ring-brand/30"
            >
              <span className="text-4xl">✉️</span>
              <span className={`mt-4 font-semibold text-gray-900 ${urdu ? "font-urdu" : ""}`}>{t.contact.email}</span>
              <span className="mt-2 text-brand group-hover:underline">{SITE.emailDisplay}</span>
            </a>
          </FadeIn>
          <FadeIn delay={0.2}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center rounded-3xl bg-white p-10 shadow-sm ring-1 ring-gray-100 transition hover:shadow-lg hover:ring-brand/30"
            >
              <span className="text-4xl">💬</span>
              <span className={`mt-4 font-semibold text-gray-900 ${urdu ? "font-urdu" : ""}`}>{t.contact.whatsapp}</span>
              <span className="mt-2 text-brand group-hover:underline">+{SITE.whatsappNumber}</span>
            </a>
          </FadeIn>
        </div>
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
        <p className={`text-gray-600 ${urdu ? "font-urdu" : ""}`}>{t.footer.tagline}</p>
        <div className="flex gap-6 text-sm text-gray-500">
          <a href="#" className="hover:text-brand">{t.footer.privacy}</a>
          <a href="#" className="hover:text-brand">{t.footer.terms}</a>
        </div>
        <p className="text-sm text-gray-400">
          © {year} PickyPal. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
