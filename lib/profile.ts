// Single source for contact details and links used across the site.

export const PROFILE = {
  name: "Inefable Koumba",
  email: "hello@inefable.dev",
  phone: { display: "+242 06 880 19 86", href: "tel:+242068801986" },
  cv: {
    en: "/assets/Inefable_Koumba_CV.pdf",
    fr: "/assets/inefable_koumba_cv_french.pdf",
  },
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/inefablekoumba" },
    { label: "GitHub", href: "https://github.com/InefableKoumba" },
    { label: "X", href: "https://x.com/inefable027" },
  ],
} as const;
