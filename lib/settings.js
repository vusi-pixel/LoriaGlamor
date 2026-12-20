// Shop settings. Change these, save, then restart the site.
export const SETTINGS = {
  currency: "USD", // e.g. "USD", "GBP", "EUR", "ZAR"
  cardBrands: ["Visa", "Mastercard"], // the cards you accept (Visa, Mastercard, American Express, Verve)
  mobileMoney: ["MTN MoMo", "Airtel Money", "M-Pesa", "Orange Money"], // networks offered at checkout
};
SETTINGS.cards = SETTINGS.cardBrands.join(" and ");
