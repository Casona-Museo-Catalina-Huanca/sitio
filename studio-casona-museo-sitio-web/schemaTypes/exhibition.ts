import {defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'

export const exhibition = defineType({
  name: 'exhibition',
  title: 'Exhibición',
  type: 'document',
  fields: [
    instructionsField('Cómo agregar una exhibición', [
      FIND_NEW_BUTTON,
      `Escriba el nombre de la exhibición en "Título". ${LANGUAGES_NOTE}`,
      'En "Slug", haga clic en el botón "Generar". Esto crea la dirección de la exhibición en la página web.',
      'Escriba un resumen corto en "Descripción".',
      'Ponga el día en que empieza en "Fecha de inicio". Si ya sabe cuándo termina, póngalo en "Fecha de fin".',
      'Escriba el texto completo en "Contenido".',
      PUBLISH_STEP,
    ]),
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
