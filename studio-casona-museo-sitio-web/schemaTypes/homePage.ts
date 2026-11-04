import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {pageInstructionsField} from './instructions'
import {carouselField} from './carousel'

export const homePage = defineType({
  name: 'homePage',
  title: 'Página: Quiénes somos',
  type: 'document',
  fields: [
    pageInstructionsField('Quiénes somos'),
    carouselField(),
    defineField({
      name: 'sections',
      title: 'Secciones de texto',
      description: 'Se muestran después del carrusel, en este orden.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'homeSection',
          title: 'Sección',
          type: 'object',
          fields: [
            defineField({
              name: 'heading',
              title: 'Título',
              type: 'internationalizedArrayString',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
            defineField({
              name: 'body',
              title: 'Texto',
              type: 'internationalizedArrayBlockContent',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
          ],
          preview: {
            select: {heading: 'heading'},
            prepare: ({heading}) => ({title: spanishValue(heading)}),
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de inicio'}),
  },
})
