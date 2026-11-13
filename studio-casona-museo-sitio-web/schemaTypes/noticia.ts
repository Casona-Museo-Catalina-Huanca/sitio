import {defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {requireSpanish, spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'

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
    instructionsField('Cómo agregar una noticia o un evento', [
      FIND_NEW_BUTTON,
      `Escriba el título en "Título". ${LANGUAGES_NOTE}`,
      '"Fecha de publicación" ya tiene la fecha de hoy. No hace falta cambiarla.',
      'Si es un evento, ponga el día y la hora en "Fecha del evento". Si es solo una noticia, deje ese espacio vacío.',
      'Si tiene una foto, haga clic en "Subir" debajo de "Imagen" y elija la foto en su computadora. La foto no es obligatoria.',
      'Escriba el texto de la noticia en "Descripción".',
      PUBLISH_STEP,
    ]),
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
