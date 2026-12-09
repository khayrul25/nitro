/** Prices as the design writes them: two decimals, then the currency sign. */
export const formatPrice = (price: number): string => `${price.toFixed(2)} $`;
