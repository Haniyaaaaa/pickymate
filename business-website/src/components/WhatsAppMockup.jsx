import { motion } from "framer-motion";

const MESSAGES = [
  {
    type: "bot",
    content: (
      <>
        Asalam o Alaikum! 👋 Main PickyPal hun.
        <br />
        Aap kya nahi kha sakte?
      </>
    ),
  },
  {
    type: "user",
    content: (
      <span className="flex items-center gap-2">
        <MicIcon />
        Voice note • 0:04
      </span>
    ),
  },
  {
    type: "bot",
    content: (
      <>
        Samajh gaya! Cheese nahi, nuts se allergy.
        <br />
        Aapki location?
      </>
    ),
  },
  {
    type: "user",
    content: (
      <span className="flex items-center gap-2">
        <PinIcon />
        Location shared
      </span>
    ),
  },
  {
    type: "bot",
    content: (
      <>
        Aapke liye 3 safe restaurants:
        <br />
        ✅ Basilico by Sara — 91% match
        <br />
        ✅ Burning Brownie — 88% match
        <br />
        ⚠️ The Kitchen — 72% match
        <br />
        <br />
        Konsa dekhna hai?
      </>
    ),
  },
  { type: "user", content: "Basilico" },
  {
    type: "bot",
    content: (
      <>
        ✅ Margherita Pizza — PKR 850
        <br />
        ✅ Pesto Pasta — PKR 750
        <br />
        ❌ Caesar Salad (contains nuts)
      </>
    ),
  },
];

export default function WhatsAppMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6 }}
      className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10"
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.35, delayChildren: 0.2 } },
        }}
      >
        <motion.div
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
          className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white"
        >
          <motion.div
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-sm font-bold"
          >
            PP
          </motion.div>
          <div>
            <p className="text-sm font-semibold">PickyPal</p>
            <p className="text-xs text-green-200">🟢 Online</p>
          </div>
        </motion.div>

        <div
          className="space-y-2 px-3 py-4"
          style={{
            backgroundColor: "#E5DDD5",
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4cdc4' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        >
          {MESSAGES.map((msg, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 12, scale: 0.95 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <motion.div
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed shadow-sm ${
                  msg.type === "user"
                    ? "rounded-tr-none bg-[#DCF8C6] text-gray-900"
                    : "rounded-tl-none bg-white text-gray-900"
                }`}
              >
                {msg.content}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function MicIcon() {
  return (
    <svg className="h-4 w-4 text-gray-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-2z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg className="h-4 w-4 text-red-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}
