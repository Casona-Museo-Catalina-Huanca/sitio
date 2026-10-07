import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'

export const homePage = defineType({
  name: 'homePage',
  title: 'Página de inicio',
  type: 'document',
  fields: [
    defineField({
      name: 'carousel',
      title: 'Carrusel de fotos',
      description:
        'Cada diapositiva muestra una o más fotos lado a lado. Use el punto de enfoque de cada foto para elegir qué parte queda visible.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'carouselSlide',
          title: 'Diapositiva',
          type: 'object',
          fields: [
            defineField({
              name: 'images',
              title: 'Fotos',
              type: 'array',
              of: [defineArrayMember({type: 'image', options: {hotspot: true}})],
              validation: (Rule) => Rule.required().min(1).max(3),
            }),
            defineField({
              name: 'caption',
              title: 'Leyenda (opcional)',
              type: 'internationalizedArrayString',
            }),
          ],
          preview: {
            select: {caption: 'caption', media: 'images.0'},
            prepare: ({caption, media}) => ({
              title: spanishValue(caption) ?? 'Sin leyenda',
              media,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'sections',
      title: 'Secciones de texto',
      description: 'Se muestran debajo del carrusel, en este orden.',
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
