export const LANGUAGES = [
  { code: "en", label: "English", native: "English", dir: "ltr", fontUrdu: false },
  { code: "ur", label: "Urdu", native: "اردو", dir: "rtl", fontUrdu: true },
  { code: "pa", label: "Punjabi", native: "پنجابی", dir: "rtl", fontUrdu: true },
  { code: "ps", label: "Pashto", native: "پښتو", dir: "rtl", fontUrdu: true },
  { code: "sd", label: "Sindhi", native: "سنڌي", dir: "rtl", fontUrdu: true },
  { code: "skr", label: "Saraiki", native: "سرائیکی", dir: "rtl", fontUrdu: true },
  { code: "hi", label: "Hindko", native: "ہندکو", dir: "rtl", fontUrdu: true },
  { code: "bal", label: "Balochi", native: "بلوچی", dir: "rtl", fontUrdu: true },
];

const en = {
  nav: { home: "Home", how: "How it works", features: "Features", languages: "Languages", partners: "Partners", contact: "Contact" },
  hero: {
    badge: "Now in beta · Pakistan",
    title: "Order food on WhatsApp — in your language",
    subtitle: "PickyPal remembers your diet, allergies, and spice level. Chat or send a voice note — we find safe dishes and deliver from local restaurants.",
    cta: "Chat on WhatsApp",
    ctaSecondary: "Partner with us",
  },
  how: {
    title: "How PickyPal works",
    subtitle: "No app download. Just message us like a friend.",
    steps: [
      { title: "Say hello", desc: "Message our WhatsApp number. New users share city, diet, and allergies in a quick chat." },
      { title: "Discover & customize", desc: "We show restaurants and menus matched to you. Remove ingredients, add extras — in text or voice." },
      { title: "Order & track", desc: "Confirm your order, pay via JazzCash, EasyPaisa, or COD. Get updates until delivery." },
    ],
  },
  features: {
    title: "Built for how Pakistan eats",
    subtitle: "Smart, personal, and multilingual from day one.",
    items: [
      { title: "Your preferences saved", desc: "Halal, vegetarian, vegan, allergens, dislikes, spice — remembered every time." },
      { title: "Voice notes welcome", desc: "Speak in Urdu, Punjabi, Pashto, Sindhi, Saraiki, Hindko, Balochi, or English." },
      { title: "Safe menu matching", desc: "We filter dishes by ingredients so you see what you can actually eat." },
      { title: "Local restaurants", desc: "Partner kitchens in your city — delivery and dine-in where available." },
    ],
  },
  langs: {
    title: "Speak your language",
    subtitle: "PickyPal understands Pakistan’s regional languages — not just English.",
    list: "Urdu · Punjabi · Pashto · Sindhi · Saraiki · Hindko · Balochi · English — and more as we grow.",
  },
  partners: {
    title: "For restaurants",
    subtitle: "Join PickyPal and reach customers who care about dietary needs.",
    bullets: ["Orders on a simple web portal", "Clear customisations from each customer", "No heavy tech setup — we handle WhatsApp"],
    cta: "Become a partner",
  },
  contact: {
    title: "Get in touch",
    subtitle: "Beta launching in select cities. Questions or restaurant partnerships — we’d love to hear from you.",
    email: "Email",
    whatsapp: "WhatsApp",
  },
  footer: {
    tagline: "Your personal food assistant on WhatsApp.",
    rights: "All rights reserved.",
    privacy: "Privacy",
    terms: "Terms",
  },
};

const ur = {
  nav: { home: "ہوم", how: "طریقہ کار", features: "خصوصیات", languages: "زبانیں", partners: "شراکت", contact: "رابطہ" },
  hero: {
    badge: "بیٹا · پاکستان",
    title: "واٹس ایپ پر اپنی زبان میں کھانا آرڈر کریں",
    subtitle: "پکی پال آپ کی ڈائٹ، الرجی اور مصالحے یاد رکھتا ہے۔ چیٹ یا وائس نوٹ بھیجیں — ہم محفوظ کھانے ڈھونڈتے ہیں اور مقامی ریسٹورنٹ سے ڈیلیور کرتے ہیں۔",
    cta: "واٹس ایپ پر چیٹ",
    ctaSecondary: "شراکت دار بنیں",
  },
  how: {
    title: "پکی پال کیسے کام کرتا ہے",
    subtitle: "ایپ ڈاؤن لوڈ نہیں۔ بس دوست کی طرح میسج کریں۔",
    steps: [
      { title: "سلام کہیں", desc: "ہمارے واٹس ایپ نمبر پر میسج کریں۔ نئے صارف شہر، ڈائٹ اور الرجی بتاتے ہیں۔" },
      { title: "تلاش اور تبدیلی", desc: "آپ کے مطابق ریسٹورنٹ اور مینو۔ اجزاء ہٹائیں، اضافہ کریں — لکھ کر یا بول کر۔" },
      { title: "آرڈر اور ٹریک", desc: "آرڈر کنفرم کریں، جاز کیش، ایزی پیسہ یا COD۔ ڈیلیوری تک اپڈیٹس۔" },
    ],
  },
  features: {
    title: "پاکستان کے مطابق",
    subtitle: "ذہین، ذاتی، اور کثیر لسانی۔",
    items: [
      { title: "ترجیحات محفوظ", desc: "حلال، سبزی خور، ویگن، الرجی، ناپسند، مصالحہ — ہر بار یاد۔" },
      { title: "وائس نوٹ", desc: "اردو، پنجابی، پشتو، سنڌی، سرائیکی، ہندکو، بلوچی یا انگریزی میں بولیں۔" },
      { title: "محفوظ مینو", desc: "اجزاء کے مطابق ڈشز فلٹر — جو آپ کھا سکتے ہیں۔" },
      { title: "مقامی ریسٹورنٹ", desc: "آپ کے شہر کے پارٹنر — ڈیلیوری اور ڈائن ان۔" },
    ],
  },
  langs: {
    title: "اپنی زبان بولیں",
    subtitle: "پکی پال پاکستان کی علاقائی زبانیں سمجھتا ہے۔",
    list: "اردو · پنجابی · پشتو · سنڌی · سرائیکی · ہندکو · بلوچی · انگریزی — اور بھی آئندہ۔",
  },
  partners: {
    title: "ریسٹورنٹ کے لیے",
    subtitle: "پکی پال سے ایسے گاہک جائیں جو خوراک کی پابندی رکھتے ہیں۔",
    bullets: ["آسان ویب پورٹل پر آرڈر", "ہر گاہک کی تبدیلیاں واضح", "واٹس ایپ ہم سنبھالتے ہیں"],
    cta: "پارٹنر بنیں",
  },
  contact: {
    title: "رابطہ",
    subtitle: "منتخب شہروں میں بیٹا۔ سوالات یا شراکت — ضرور لکھیں۔",
    email: "ای میل",
    whatsapp: "واٹس ایپ",
  },
  footer: {
    tagline: "واٹس ایپ پر آپ کا ذاتی فوڈ اسسٹنٹ۔",
    rights: "جملہ حقوق محفوظ۔",
    privacy: "رازداری",
    terms: "شرائط",
  },
};

const pa = {
  nav: { home: "ہوم", how: "کیویں کما کردا", features: "خصوصیتاں", languages: "بولیاں", partners: "ساتھی", contact: "رابطہ" },
  hero: {
    badge: "بیٹا · پاکستان",
    title: "وٹس ایپ تے اپنی بولی وچ کھانا آرڈر کرو",
    subtitle: "پکی پال تہاڈی ڈائٹ، الرجی تے مصالحہ یاد رکھدا اے۔ لکھو یا آواز بھیجو — اسی محفوظ کھانا لبھنے آں تے مقامی ریسٹورنٹ توں ڈیلیور۔",
    cta: "وٹس ایپ تے گل کرو",
    ctaSecondary: "ساتھی بنو",
  },
  how: {
    title: "پکی پال کیویں کما کردا اے",
    subtitle: "ایپ نہیں چاہیدی۔ دوست وانگوں میسج کرو۔",
    steps: [
      { title: "سلام کرو", desc: "ساڈے وٹس ایپ نمبر تے میسج کرو۔ نویں صارف شہر، ڈائٹ تے الرجی دسدے نیں۔" },
      { title: "لبھو تے بدلو", desc: "تہاڈے مطابق ریسٹورنٹ تے مینو۔ اجزاء ہٹاؤ، وادھو — لکھ کے یا بول کے۔" },
      { title: "آرڈر تے ٹریک", desc: "کنفرم کرو، جاز کیش، ایزی پیسہ یا COD۔ ڈیلیوری تک خبراں۔" },
    ],
  },
  features: {
    title: "پاکستان دے مطابق",
    subtitle: "سمجھدار، ذاتی، کئی بولیاں۔",
    items: [
      { title: "ترجیحاں یاد", desc: "حلال، سبزی، ویگن، الرجی، ناپسند، تیکھا — ہر واری۔" },
      { title: "آواز نوٹ", desc: "پنجابی، اردو، پشتو، سنڌی، سرائیکی، ہندکو، بلوچی یا انگریزی۔" },
      { title: "محفوظ مینو", desc: "اجزاء مطابق فلٹر — جو تسیں کھا سکدے او۔" },
      { title: "مقامی ریسٹورنٹ", desc: "تہاڈے شہر دے پارٹنر — ڈیلیوری تے ڈائن ان۔" },
    ],
  },
  langs: {
    title: "اپنی بولی بولو",
    subtitle: "پکی پال پاکستان دیاں علاقائی بولیاں سمجھدا اے۔",
    list: "پنجابی · اردو · پشتو · سنڌی · سرائیکی · ہندکو · بلوچی · انگریزی — تے ہور۔",
  },
  partners: {
    title: "ریسٹورنٹاں لئی",
    subtitle: "پکی پال نال ایہے گاہک جیہڑے خوراک دی پابندی رکھدے نیں۔",
    bullets: ["سادہ پورٹل تے آرڈر", "ہر گاہک دیاں تبدیلیاں", "وٹس ایپ اسی سنبھالنے آں"],
    cta: "ساتھی بنو",
  },
  contact: {
    title: "رابطہ کرو",
    subtitle: "چنندہ شہراں وچ بیٹا۔ سوال یا شراکت — لکھو۔",
    email: "ای میل",
    whatsapp: "وٹس ایپ",
  },
  footer: {
    tagline: "وٹس ایپ تے تہاڈا ذاتی فوڈ ساتھی۔",
    rights: "سارے حق محفوظ۔",
    privacy: "رازداری",
    terms: "شرطاں",
  },
};

const ps = {
  nav: { home: "کور", how: "څنګه کار کوي", features: "ځانګړتیاوې", languages: "ژبې", partners: "ملګري", contact: "اړیکه" },
  hero: {
    badge: "بیټا · پاکستان",
    title: "په واټس ایپ کې په خپله ژبه کې خواړه واخلئ",
    subtitle: "پکی پال ستاسو رژیم، الرژي او تندوالی په یاد ساتي. لیکئ یا غږیز پیغام — موږ خوندي خواړه مومو او ځایي رستورانتونه رسولو.",
    cta: "په واټس ایپ کې خبرې",
    ctaSecondary: "ملګری شئ",
  },
  how: {
    title: "پکی پال څنګه کار کوي",
    subtitle: "اپلیکیشن ته اړتیا نشته. لکه ملګری پیغام واستوئ.",
    steps: [
      { title: "سلام ووایاست", desc: "زموږ واټس ایپ ته پیغام واستوئ. نوي کاروونکي ښار، رژیم او الرژي وايي." },
      { title: "ومومئ او بدلون", desc: "ستاسو لپاره مناسب رستورانتونه او مینو. مواد لرې کړئ — ولیکئ یا ووایاست." },
      { title: "امر او تعقیب", desc: "امر تایید، جاز کیش، ایزی پیسه یا COD. تر رسولو پورې خبرتیاوې." },
    ],
  },
  features: {
    title: "د پاکستان لپاره",
    subtitle: "پوه، شخصي، ګڼ ژبې.",
    items: [
      { title: "ستاسو غوره توبونه", desc: "حلال، سبزیجات، ویګن، الرژي، ناخوښې — هر وخت په یاد." },
      { title: "غږیز پیغام", desc: "پښتو، اردو، پنجابي، سنڌي، سرایکی، هندکو، بلوچي یا انګلیسي." },
      { title: "خوندي مینو", desc: "د موادو پر اساس فلتر — هغه چې تاسو خورئ." },
      { title: "ځایي رستورانتونه", desc: "ستاسو په ښار کې شریکان — رسول او ډوډۍ." },
    ],
  },
  langs: {
    title: "خپله ژبه ووایاست",
    subtitle: "پکی پال د پاکستان سیمه ایزې ژبې پوهیږي.",
    list: "پښتو · اردو · پنجابي · سنڌي · سرایکی · هندکو · بلوچي · انګلیسي — او نور.",
  },
  partners: {
    title: "د رستورانتونو لپاره",
    subtitle: "پکی پال سره هغه پیرودونکي چې خوراک ته پام کوي.",
    bullets: ["په ساده پورټل کې امرونه", "د هر پیرودونکي بدلونونه", "واټس ایپ موږ اداره کوو"],
    cta: "ملګری شئ",
  },
  contact: {
    title: "اړیکه ونیسئ",
    subtitle: "په ځینو ښارونو کې بیټا. پوښتنې یا ملګرتیا — ولیکئ.",
    email: "ایمیل",
    whatsapp: "واټس ایپ",
  },
  footer: {
    tagline: "په واټس ایپ کې ستاسو شخصي خواړو مرستیال.",
    rights: "ټول حقونه خوندي.",
    privacy: "محرمیت",
    terms: "شرایط",
  },
};

const sd = {
  nav: { home: "گهر", how: "ڪيئن ڪم ٿئي", features: "خاصيتون", languages: "ٻوليون", partners: "شراڪت", contact: "رابطو" },
  hero: {
    badge: "بيٽا · پاڪستان",
    title: "واٽس ايپ تي پنهنجي ٻولي ۾ کاڌو آرڊر ڪريو",
    subtitle: "پڪي پال توهان جي غذا، الرجي ۽ مصالحو ياد رکي ٿو. لکو يا آواز موڪليو — اسان محفوظ کاڌو ڳوليون ٿا ۽ ڳاڙهي ريسٽورنٽ مان پهچائون ٿا.",
    cta: "واٽس ايپ تي گفتگو",
    ctaSecondary: "شراڪتدار بنو",
  },
  how: {
    title: "پڪي پال ڪيئن ڪم ٿئي ٿو",
    subtitle: "ايپ ڊائون لوڊ نه. دوست وانگر پيغام موڪليو.",
    steps: [
      { title: "سلام چئو", desc: "اسان جي واٽس ايپ نمبر تي پيغام. نوان صارف شهر، غذا ۽ الرجي ٻڌائين ٿا." },
      { title: "ڳوليو ۽ تبديل", desc: "توهان لاءِ ريسٽورنٽ ۽ مينو. جزو هٽايو، وڌايو — لکي يا ٻولي." },
      { title: "آرڊر ۽ ٽريڪ", desc: "تصديق، جاز ڪيش، ايزي پيسا يا COD. ترسيل تائين خبرون." },
    ],
  },
  features: {
    title: "پاڪستان لاءِ",
    subtitle: "سمجھدار، ذاتي، ڪيترائي ٻوليون.",
    items: [
      { title: "ترجيحون محفوظ", desc: "حلال، سبزي، ويگن، الرجي، ناپسند، تيز — هر دفعي." },
      { title: "آواز نوٽ", desc: "سنڌي، اردو، پنجابي، پشتو، سرائiki، هندڪو، بلوچي يا انگريزي." },
      { title: "محفوظ مينو", desc: "جزن مطابق فلٽر — جيڪو توهان کائي سگهو ٿا." },
      { title: "ڳاڙهي ريسٽورنٽ", desc: "توهان جي شهر جا پارٽنر — ترسيل ۽ ڊائن ان." },
    ],
  },
  langs: {
    title: "پنهنجي ٻولي ڳالهايو",
    subtitle: "پڪي پال پاڪستان جون علائقائي ٻوليون سمجهي ٿو.",
    list: "سنڌي · اردو · پنجابي · پشتو · سرائiki · هندڪو · بلوچي · انگريزي — ۽ وڌيڪ.",
  },
  partners: {
    title: "ريسٽورنٽ لاءِ",
    subtitle: "پڪي پال سان اهي گراهڪ جيڪي خوراک جي پابندي رکن ٿا.",
    bullets: ["سادو پورٽل تي آرڊر", "هر گراهڪ جون تبديليون", "واٽس ايپ اسان سنڀالون ٿا"],
    cta: "شراڪتدار بنو",
  },
  contact: {
    title: "رابطو ڪريو",
    subtitle: "چونڊيا شهرن ۾ بيٽا. سوال يا شراڪت — لکو.",
    email: "اي ميل",
    whatsapp: "واٽس ايپ",
  },
  footer: {
    tagline: "واٽس ايپ تي توهان جو ذاتي کاڌو مددگار.",
    rights: "سڀ حق محفوظ.",
    privacy: "رازداري",
    terms: "شرطون",
  },
};

const skr = {
  nav: { home: "گھر", how: "کیویں کیندا", features: "خصوصیتاں", languages: "بولیاں", partners: "ساتھی", contact: "رابطہ" },
  hero: {
    badge: "بیٹا · پاکستان",
    title: "وٹس ایپ تے اپنی بولی وچ کھانا آرڈر کرو",
    subtitle: "پکی پال تھواری ڈائٹ، الرجی تے مصالحہ یاد رکھدا۔ لکھو یا آواز بھیجو — اساں محفوظ کھانا لبھنے آں تے مقامی ریسٹورنٹ توں ڈیلیور۔",
    cta: "وٹس ایپ تے گال کرو",
    ctaSecondary: "ساتھی بنو",
  },
  how: {
    title: "پکی پال کیویں کیندا",
    subtitle: "ایپ نہیں چاہیدی۔ دوست وانگوں میسج کرو۔",
    steps: [
      { title: "سلام کرو", desc: "ساڈے وٹس ایپ نمبر تے میسج۔ نویں صارف شہر، ڈائٹ تے الرجی دسو۔" },
      { title: "لبھو تے بدلو", desc: "تھواری پاسے ریسٹورنٹ تے مینو۔ اجزاء ہٹاؤ — لکھ کے یا بول کے۔" },
      { title: "آرڈر تے ٹریک", desc: "کنفرم، جاز کیش، ایزی پیسہ یا COD۔ ڈیلیوری تک خبراں۔" },
    ],
  },
  features: {
    title: "پاکستان دے مطابق",
    subtitle: "سمجھدار، ذاتی، کئی بولیاں۔",
    items: [
      { title: "ترجیحاں یاد", desc: "حلال، سبزی، ویگن، الرجی، ناپسند، تیکھا — ہر واری۔" },
      { title: "آواز نوٹ", desc: "سرائیکی، پنجابی، اردو، پشتو، سنڌی، ہندکو، بلوچی یا انگریزی۔" },
      { title: "محفوظ مینو", desc: "اجزاء مطابق فلٹر — جو تسیں کھا سکھو۔" },
      { title: "مقامی ریسٹورنٹ", desc: "تھوڈے شہر دے پارٹنر — ڈیلیوری تے ڈائن ان۔" },
    ],
  },
  langs: {
    title: "اپنی بولی بولو",
    subtitle: "پکی پال پاکستان دیاں علاقائی بولیاں سمجھدا۔",
    list: "سرائیکی · پنجابی · اردو · پشتو · سنڌی · ہندکو · بلوچی · انگریزی — تے ہور۔",
  },
  partners: {
    title: "ریسٹورنٹاں کیتے",
    subtitle: "پکی پال نال اوہ گاہک جیہڑے خوراک دی پابندی رکھیندے نیں۔",
    bullets: ["سادہ پورٹل تے آرڈر", "ہر گاہک دیاں تبدیلیاں", "وٹس ایپ اساں سنبھالنے آں"],
    cta: "ساتھی بنو",
  },
  contact: {
    title: "رابطہ کرو",
    subtitle: "چنندہ شہراں وچ بیٹا۔ سوال یا شراکت — لکھو۔",
    email: "ای میل",
    whatsapp: "وٹس ایپ",
  },
  footer: {
    tagline: "وٹس ایپ تے تھوڈا ذاتی فوڈ ساتھی۔",
    rights: "سارے حق محفوظ۔",
    privacy: "رازداری",
    terms: "شرطاں",
  },
};

const hi = {
  nav: { home: "گھر", how: "کیویں کم ہوندا", features: "خصوصیتاں", languages: "بولیاں", partners: "ساتھی", contact: "رابطہ" },
  hero: {
    badge: "بیٹا · پاکستان",
    title: "وٹس ایپ تے اپنی بولی وچ کھانا آرڈر کرو",
    subtitle: "پکی پال تہاڈی ڈائٹ، الرجی تے مصالحہ یاد رکھدا۔ لکھو یا آواز بھیجو — اسی محفوظ کھانا لبھنے آں تے مقامی ریسٹورنٹ توں ڈیلیور۔",
    cta: "وٹس ایپ تے گل کرو",
    ctaSecondary: "ساتھی بنو",
  },
  how: {
    title: "پکی پال کیویں کم کردا",
    subtitle: "ایپ نہیں چاہیدی۔ دوست وانگوں میسج کرو۔",
    steps: [
      { title: "سلام کرو", desc: "ساڈے وٹس ایپ نمبر تے میسج۔ نویں صارف شہر، ڈائٹ تے الرجی دسو۔" },
      { title: "لبھو تے بدلو", desc: "تہاڈے مطابق ریسٹورنٹ تے مینو۔ اجزاء ہٹاؤ — لکھ کے یا بول کے۔" },
      { title: "آرڈر تے ٹریک", desc: "کنفرم، جاز کیش، ایزی پیسہ یا COD۔ ڈیلیوری تک خبراں۔" },
    ],
  },
  features: {
    title: "پاکستان دے مطابق",
    subtitle: "سمجھدار، ذاتی، کئی بولیاں۔",
    items: [
      { title: "ترجیحاں یاد", desc: "حلال، سبزی، ویگن، الرجی، ناپسند، تیکھا — ہر واری۔" },
      { title: "آواز نوٹ", desc: "ہندکو، اردو، پنجابی، پشتو، سنڌی، سرائیکی، بلوچی یا انگریزی۔" },
      { title: "محفوظ مینو", desc: "اجزاء مطابق فلٹر — جو تسیں کھا سکدے او۔" },
      { title: "مقامی ریسٹورنٹ", desc: "تہاڈے شہر دے پارٹنر — ڈیلیوری تے ڈائن ان۔" },
    ],
  },
  langs: {
    title: "اپنی بولی بولو",
    subtitle: "پکی پال پاکستان دیاں علاقائی بولیاں سمجھدا۔",
    list: "ہندکو · اردو · پنجابی · پشتو · سنڌی · سرائیکی · بلوچی · انگریزی — تے ہور۔",
  },
  partners: {
    title: "ریسٹورنٹاں کیتے",
    subtitle: "پکی پال نال اوہ گاہک جیہڑے خوراک دی پابندی رکھدے نیں۔",
    bullets: ["سادہ پورٹل تے آرڈر", "ہر گاہک دیاں تبدیلیاں", "وٹس ایپ اسی سنبھالنے آں"],
    cta: "ساتھی بنو",
  },
  contact: {
    title: "رابطہ کرو",
    subtitle: "چنندہ شہراں وچ بیٹا۔ سوال یا شراکت — لکھو۔",
    email: "ای میل",
    whatsapp: "وٹس ایپ",
  },
  footer: {
    tagline: "وٹس ایپ تے تہاڈا ذاتی فوڈ ساتھی۔",
    rights: "سارے حق محفوظ۔",
    privacy: "رازداری",
    terms: "شرطاں",
  },
};

const bal = {
  nav: { home: "Home", how: "چہے کار کنت", features: "خصوصیت", languages: "زبانان", partners: "شریک", contact: "رابطه" },
  hero: {
    badge: "بیٹا · پاکستان",
    title: "واتس اپ ءِ زبان ءَ چہے آرڈر کنیت",
    subtitle: "پکی پال شما دیٹ، الرجی ءَ مصالحہ یاد کنیت۔ نبیسیت یا آوازی پیام — ماہگ محفوظ خوراک گندیت ءَ مقامی ریسٹورنٹ ءَ رسانیت.",
    cta: "واتس اپ ءَ گپ",
    ctaSecondary: "شریک بیت",
  },
  how: {
    title: "پکی پال چہے کار کنت",
    subtitle: "اپ لازم نیست۔ هارچه ءِپیام کنیت.",
    steps: [
      { title: "سلام", desc: "ما واتس اپ نمبر ءَ پیام۔ نوکین شہر، دیٹ ءَ الرجی گوشیت." },
      { title: "گندیت ءَ بدل", desc: "شما ءِ مطابق ریسٹورنٹ ءَ مینو۔ جزو لابیت — نبیسیت یا آواز." },
      { title: "آرڈر ءَ تعقیب", desc: "تایید، جاز کیش، ایزی پیسه یا COD۔ ترسیل ءَ خبر." },
    ],
  },
  features: {
    title: "پاکستان ءِ لوط",
    subtitle: "هوشمند، شخصی، چند زبان.",
    items: [
      { title: "ترجیح یاد", desc: "حلال، سبزی، ویگن، الرجی، ناپسند، تند — همیشه." },
      { title: "آوازی پیام", desc: "بلوچی، اردو، پنجابی، پشتو، سنڌی، سرائیکی، هندکو یا انگلیزی." },
      { title: "محفوظ مینو", desc: "جز ءَ فلتر — چهے شما خواریت." },
      { title: "مقامی ریسٹورنٹ", desc: "شما شہر ءِ شریک — ترسیل ءَ ڈائن ان." },
    ],
  },
  langs: {
    title: "خود زبان ءَ گپ زن",
    subtitle: "پکی پال پاکستان ءِ منطقه ای زبانان فهمت.",
    list: "بلوچی · اردو · پنجابی · پشتو · سنڌی · سرائیکی · هندکو · انگلیزی — ءَ باز.",
  },
  partners: {
    title: "ریسٹورنٹان کیته",
    subtitle: "پکی پال ءَ مشتریان چه خوراک ءِ پابندی دارن.",
    bullets: ["ساده پورٹل ءَ آرڈر", "هر مشتری ءِ بدل", "واتس اپ ما چاریت"],
    cta: "شریک بیت",
  },
  contact: {
    title: "رابطه",
    subtitle: "چند شہران ءَ بیٹا۔ سوال یا شریک — نبیسیت.",
    email: "ای میل",
    whatsapp: "واتس اپ",
  },
  footer: {
    tagline: "واتس اپ ءَ شما ءِ شخصی خوراک مددگار.",
    rights: "تمام حق محفوظ.",
    privacy: "محرمیت",
    terms: "شرایط",
  },
};

export const translations = { en, ur, pa, ps, sd, skr, hi, bal };
