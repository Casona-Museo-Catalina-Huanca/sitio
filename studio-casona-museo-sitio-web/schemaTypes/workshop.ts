import {defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'

// One workshop. The recursos page lists them oldest first and numbers them in that order.
export const workshop = defineType({
  name: 'workshop',
  title: 'Taller',
  type: 'document',
  fields: [
    instructionsField('Cómo agregar un taller', [
      FIND_NEW_BUTTON,
      `Escriba el nombre del taller en "Nombre del taller". ${LANGUAGES_NOTE}`,
      'Elija el tema del taller en "Tema".',
      'Llene "Tiempo", "Público", "Mediación", "Actividad" y "Resultado". Si alguno no aplica, déjelo vacío.',
      PUBLISH_STEP,
    ]),
    defineField({
      name: 'title',
      title: 'Nombre del taller',
      type: 'internationalizedArrayString',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    // The site shows this as a tag next to the title, with each value's label in sitio's message files.
    defineField({
      name: 'category',
      title: 'Tema',
      description: 'El tema del taller. Aparece como una etiqueta al lado del nombre.',
      type: 'string',
      options: {
        list: [
          {title: 'Arte y performance', value: 'arte'},
          {title: 'Plantas nativas', value: 'plantas'},
          {title: 'Vestimenta wanka', value: 'vestimenta'},
          {title: 'Arquitectura', value: 'arquitectura'},
          {title: 'Objetos del museo', value: 'objetos'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required().error('Elija un tema.'),
    }),
    // Always in minutes; the site adds the word "minutos" in each language.
    defineField({
      name: 'duration',
      title: 'Tiempo (en minutos)',
      description: 'Cuántos minutos dura el taller. Escriba solo el número, por ejemplo: 60.',
      type: 'number',
      validation: (Rule) => Rule.integer().positive(),
    }),
    defineField({
      name: 'audience',
      title: 'Público',
      description: 'Para quién es el taller. Por ejemplo: Niños de 6 a 12 años.',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'mediation',
      title: 'Mediación',
      description: 'Cómo se presenta el tema a los participantes.',
      type: 'internationalizedArrayText',
    }),
    defineField({
      name: 'activity',
      title: 'Actividad',
      description: 'Lo que hacen los participantes.',
      type: 'internationalizedArrayText',
    }),
    defineField({
      name: 'result',
      title: 'Resultado',
      description: 'Lo que queda al terminar el taller.',
      type: 'internationalizedArrayText',
    }),
  ],
  preview: {
    select: {title: 'title', audience: 'audience'},
    prepare: ({title, audience}) => ({
      title: spanishValue(title),
      subtitle: spanishValue(audience),
    }),
  },
})
