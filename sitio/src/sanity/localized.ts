/**
 * GROQ expression that resolves a translatable Sanity field (an internationalized
 * array of `{ language, value }` items) to the active locale's value, falling back
 * to Spanish when that translation hasn't been filled in. Spanish is always the
 * source of truth.
 *
 * Queries using it must be fetched with a `locale` param, e.g.
 * `"title": ${localized("title")}` and `client.fetch(QUERY, { locale })`.
 */
export const localized = (field: string) =>
  `coalesce(${field}[language == $locale][0].value, ${field}[language == "es"][0].value)`;
