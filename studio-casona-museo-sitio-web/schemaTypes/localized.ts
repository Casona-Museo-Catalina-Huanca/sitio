import {defineArrayMember, defineField, type CustomValidator} from 'sanity'

// Languages offered on every translatable field. Spanish is required and is the
// source of truth; English and Wanka limay are optional and fall back to Spanish
// on the site when empty.
export const LANGUAGES = [
  {id: 'es', title: 'Español'},
  {id: 'en', title: 'English'},
  {id: 'wl', title: 'Wanka limay'},
]

export const BASE_LANGUAGE = 'es'

// Rich text used by every translatable body field. Restricted to normal paragraphs,
// lists, italics and links so content can't break the site's design rules
// (no bold text, no large headers).
export const blockContent = defineField({
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{title: 'Normal', value: 'normal'}],
      marks: {decorators: [{title: 'Cursiva', value: 'em'}]},
    }),
  ],
})

// Plain multi-line text, shorter than Sanity's default 10 rows so a field with
// several languages open doesn't take over the form.
export const text = defineField({
  name: 'text',
  type: 'text',
  rows: 3,
})

export type LocalizedItem = {language?: string; value?: unknown}

export const hasContent = (value: unknown) =>
  Array.isArray(value) ? value.length > 0 : Boolean(value)

// Whether an internationalized array field has Spanish content.
export const hasSpanish = (items: LocalizedItem[] | undefined) =>
  Boolean(items?.some((item) => item.language === BASE_LANGUAGE && hasContent(item.value)))

// Validation for internationalized array fields that must have Spanish text.
export const requireSpanish: CustomValidator<LocalizedItem[] | undefined> = (items) =>
  hasSpanish(items) ? true : 'El texto en español es obligatorio.'

// Returns the Spanish value of an internationalized array field, for Studio previews.
export function spanishValue(items: LocalizedItem[] | undefined): string | undefined {
  const value = items?.find((item) => item.language === BASE_LANGUAGE)?.value
  return typeof value === 'string' ? value : undefined
}
