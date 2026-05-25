import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";
import { whatsappUrl } from "../config";
import { FadeIn } from "./Animate";

export default function Testimonials() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;

  return (
    <section id="testimonials" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeIn className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("testimonials.title")}
          </h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-600 ${urdu ? "font-urdu leading-loose" : ""}`}>
            {t("testimonials.subtitle")}
          </p>
        </FadeIn>

        <motion.div
          className="mt-12 grid gap-6 md:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
              }}
              className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100"
            >
              <motion.div
                className="h-12 w-12 rounded-full bg-gray-200"
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
              />
              <motion.div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded bg-gray-200" />
                <motion.div
                  className="h-3 w-4/5 rounded bg-gray-200"
                  animate={{ opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 + 0.2 }}
                />
                <div className="h-3 w-3/5 rounded bg-gray-200" />
              </motion.div>
              <span className="mt-6 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                {t("testimonials.comingSoon")}
              </span>
            </motion.div>
          ))}
        </motion.div>

        <FadeIn delay={0.15} className="mt-10 text-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm font-semibold text-[#D0021B] transition hover:underline ${urdu ? "font-urdu" : ""}`}
          >
            {t("testimonials.betaCta")}
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
