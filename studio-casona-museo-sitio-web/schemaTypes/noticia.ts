import {defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'

export const noticia = defineType({
  name: 'noticia',
  title: 'Noticia',
  type: 'document',
  orderings: [
    {
      title: 'Fecha de publicación (más reciente)',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'internationalizedArrayString',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Fecha de publicación',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'eventDate',
      title: 'Fecha del evento (opcional)',
      description: 'Completar solo si la noticia anuncia un evento.',
      type: 'datetime',
    }),
    defineField({
      name: 'image',
      title: 'Imagen',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'internationalizedArrayBlockContent',
    }),
  ],
  preview: {
    select: {title: 'title', media: 'image', publishedAt: 'publishedAt'},
    prepare: ({title, media, publishedAt}) => ({
      title: spanishValue(title),
      subtitle: publishedAt ? new Date(publishedAt).toLocaleDateString('es-PE') : undefined,
      media,
    }),
  },
})
