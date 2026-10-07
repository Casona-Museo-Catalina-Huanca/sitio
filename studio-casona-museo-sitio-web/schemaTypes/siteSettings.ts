import {defineField, defineType} from 'sanity'
import {requireSpanish} from './localized'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configuración del sitio',
  type: 'document',
  fields: [
    defineField({
      name: 'description',
      title: 'Descripción del sitio',
      description: 'Aparece debajo del título en los resultados de Google y al compartir enlaces.',
      type: 'internationalizedArrayText',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Configuración del sitio'}),
  },
})
