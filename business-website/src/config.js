// Update before deploy — used for WhatsApp + contact links
export const SITE = {
  whatsappNumber: "923000000000", // no + prefix for wa.me
  email: "contact@pickypal.pk",
  emailDisplay: "contact@pickypal.pk",
};

export const whatsappUrl = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent("Assalam o Alaikum! I want to try PickyPal.")}`;
export const mailtoUrl = `mailto:${SITE.email}?subject=${encodeURIComponent("PickyPal — Contact")}`;
