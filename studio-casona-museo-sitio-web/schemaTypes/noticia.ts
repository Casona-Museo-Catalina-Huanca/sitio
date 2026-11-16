import {defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {requireSpanish, spanishValue} from './localized'
import {instructionsField} from './instructions'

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
    instructionsField(),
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
    select: {title: 'title', media: 'image', publishedAt: 'publishedAt', eventDate: 'eventDate'},
    // Matches the site: events show their event date, plain news their publish date.
    prepare: ({title, media, publishedAt, eventDate}) => ({
      title: spanishValue(title),
      subtitle:
        (eventDate ?? publishedAt)
          ? new Date(eventDate ?? publishedAt).toLocaleDateString('es-PE')
          : undefined,
      // Posts without a photo get an icon for their kind: event or plain news.
      media: media ?? (eventDate ? CalendarIcon : DocumentTextIcon),
    }),
  },
})
