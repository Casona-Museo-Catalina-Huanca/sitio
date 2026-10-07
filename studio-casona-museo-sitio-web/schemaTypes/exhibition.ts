import {defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'

export const exhibition = defineType({
  name: 'exhibition',
  title: 'Exhibición',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'internationalizedArrayString',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: (doc) => spanishValue(doc.title as never) ?? ''},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'internationalizedArrayText',
    }),
    defineField({
      name: 'startDate',
      title: 'Fecha de inicio',
      type: 'date',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'endDate',
      title: 'Fecha de fin',
      type: 'date',
    }),
    defineField({
      name: 'body',
      title: 'Contenido',
      type: 'internationalizedArrayBlockContent',
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'startDate'},
    prepare: ({title, subtitle}) => ({title: spanishValue(title), subtitle}),
  },
})
