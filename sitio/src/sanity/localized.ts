// Resolves a translatable field to the active locale's value, falling back to Spanish.
// Queries using it must be fetched with a `locale` param.
export const localized = (field: string) =>
  `coalesce(${field}[language == $locale][0].value, ${field}[language == "es"][0].value)`;
