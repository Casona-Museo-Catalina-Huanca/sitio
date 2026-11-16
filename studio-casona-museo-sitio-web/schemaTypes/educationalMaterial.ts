import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {instructionsField} from './instructions'

export const educationalMaterial = defineType({
  name: 'educationalMaterial',
  title: 'Recurso educativo',
  type: 'document',
  fields: [
    instructionsField(),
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
