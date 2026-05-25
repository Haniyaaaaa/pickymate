import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import { FadeIn } from "./Animate";

const CARD_EMOJI = ["🆓", "👥", "📊"];

export default function RestaurantPartner() {
  const { t, meta } = useLanguage();
  const urdu = meta.fontUrdu;
  const cards = t("restaurantSection.cards", { returnObjects: true });

  return (
    <section
      id="restaurants"
      className="scroll-mt-24 bg-gradient-to-br from-[#1A1A2E] via-[#16213E] to-[#1A1A2E] py-20 sm:py-28"
    >
      <motion.div
        className="mx-auto max-w-6xl px-4 sm:px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6 }}
      >
        <FadeIn className="text-center text-white">
          <h2 className={`text-3xl font-bold sm:text-4xl ${urdu ? "font-urdu" : ""}`}>
            {t("restaurantSection.headline")}
          </h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg text-gray-300 ${urdu ? "font-urdu leading-loose" : ""}`}>
            {t("restaurantSection.subheadline")}
          </p>
        </FadeIn>

        <motion.div
          className="mt-14 grid gap-6 md:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
        >
          {cards.map((card, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
              }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-shadow hover:shadow-xl"
            >
              <span className="text-3xl" aria-hidden>
                {CARD_EMOJI[i]}
              </span>
              <h3 className={`mt-4 text-xl font-bold text-white ${urdu ? "font-urdu" : ""}`}>
                {card.title}
              </h3>
              <p className={`mt-3 text-gray-300 ${urdu ? "font-urdu leading-loose" : ""}`}>
                {card.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <FadeIn delay={0.2} className="mt-12 text-center">
          <Link
            to="/restaurant/apply"
            className={`inline-flex rounded-full bg-[#D0021B] px-8 py-3.5 font-semibold text-white shadow-lg transition hover:bg-[#b00218] hover:shadow-xl ${urdu ? "font-urdu" : ""}`}
          >
            {t("restaurantSection.cta")}
          </Link>
        </FadeIn>
      </motion.div>
    </section>
  );
}
