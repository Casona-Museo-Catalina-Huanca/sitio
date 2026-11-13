import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'

export const educationalMaterial = defineType({
  name: 'educationalMaterial',
  title: 'Recurso educativo',
  type: 'document',
  fields: [
    instructionsField(
      'Cómo agregar un recurso educativo',
      [
        FIND_NEW_BUTTON,
        `Escriba el nombre del recurso en "Nombre del recurso". ${LANGUAGES_NOTE}`,
        'Si quiere, escriba unas líneas sobre el recurso en "Descripción". No es obligatorio.',
        'En "Archivos", haga clic en "Añadir elemento" y luego en "Subir", y elija el archivo en su computadora. Mejor si es un PDF. Puede agregar más de un archivo.',
        'En "Nivel educativo", marque Inicial, Primaria o Secundaria de acuerdo con el nivel para el que está pensado el recurso.',
        PUBLISH_STEP,
      ],
      'name',
    ),
    defineField({
      name: 'name',
      title: 'Nombre del recurso',
      type: 'internationalizedArrayString',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'internationalizedArrayText',
    }),
    defineField({
      name: 'files',
      title: 'Archivos',
      description: 'Se prefiere formato PDF.',
      type: 'array',
      of: [defineArrayMember({type: 'file'})],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'level',
      title: 'Nivel educativo',
      type: 'string',
      options: {
        list: [
          {title: 'Inicial', value: 'inicial'},
          {title: 'Primaria', value: 'primaria'},
          {title: 'Secundaria', value: 'secundaria'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {title: 'name', subtitle: 'level'},
    prepare: ({title, subtitle}) => ({title: spanishValue(title), subtitle}),
  },
})
