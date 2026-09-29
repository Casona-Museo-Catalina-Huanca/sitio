/**
 * Picks the localized value of a translatable Sanity field, falling back to
 * the Spanish (base) value when the English translation hasn't been filled
 * in yet. Spanish is always the source of truth; English is a partial,
 * optional overlay on top of it.
 */
export function pickLocalized<T>(
  locale: string,
  base: T,
  translated: T | null | undefined
): T {
  return locale === "en" && translated ? translated : base;
}
