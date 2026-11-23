export const SETTINGS = {
  brandName: "Manga & Frescor",
  serviceArea: "Alfenas, MG",
  businessAddress: "Rua Gabriel Moura Leite, 376B, Centro",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Rua%20Gabriel%20Moura%20Leite%2C%20376B%2C%20Centro%2C%20Alfenas%2C%20MG",
  whatsappNumber: "+55 35 99865-3759",
  whatsappDigits: "5535998653759",
  whatsappUrl: "https://wa.me/5535998653759",
  instagramHandle: "@mangaefrescor.oficial",
  instagramUrl: "https://www.instagram.com/mangaefrescor.oficial/",
  /** Configure an integer cent value only when delivery pricing is confirmed. */
  deliveryFeeCents: null as number | null,
  /** Configure an integer cent value only when a store-wide discount is confirmed. */
  discountCents: null as number | null,
  currencyLocale: "pt-BR",
  currencyCode: "BRL",
} as const;
