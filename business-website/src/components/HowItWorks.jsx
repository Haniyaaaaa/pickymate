import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";
import WhatsAppMockup from "./WhatsAppMockup";

const STEP_ICONS = [SettingsIcon, PinIcon, MicIcon];

export default function HowItWorks() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;
  const steps = t("howItWorks.steps", { returnObjects: true });

  return (
    <section id="how" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <motion.div
        className="mx-auto max-w-6xl px-4 sm:px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center">
          <h2 className={`text-3xl font-bold text-gray-900 sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("howItWorks.title")}
          </h2>
        </div>

        <motion.div
          className="mt-16 grid items-start gap-12 lg:grid-cols-2 lg:gap-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.2 } } }}
        >
          <div className="relative">
            {steps.map((step, i) => {
              const Icon = STEP_ICONS[i];
              const isLast = i === steps.length - 1;
              return (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, x: meta.dir === "rtl" ? 24 : -24 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                  className="relative flex gap-5 pb-10 last:pb-0"
                >
                  {!isLast && (
                    <div
                      className="absolute start-[19px] top-10 bottom-0 w-0.5 bg-gray-200"
                      aria-hidden
                    />
                  )}
                  <motion.div
                    whileInView={{ scale: [0.8, 1] }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15, duration: 0.4 }}
                    className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D0021B] text-sm font-bold text-white shadow-md"
                  >
                    {i + 1}
                  </motion.div>
                  <motion.div
                    whileInView={{ opacity: 1, y: 0 }}
                    initial={{ opacity: 0, y: 16 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 + 0.1, duration: 0.45 }}
                    className="pt-1"
                  >
                    <motion.div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D0021B]/10 text-[#D0021B]"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Icon />
                    </motion.div>
                    <h3 className={`text-lg font-bold text-gray-900 ${urdu ? "font-urdu" : ""}`}>
                      {step.title}
                    </h3>
                    <p className={`mt-2 text-gray-600 ${urdu ? "font-urdu leading-loose" : ""}`}>
                      {step.desc}
                    </p>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center justify-center lg:sticky lg:top-28">
            <WhatsAppMockup />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

function SettingsIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
  );
}
