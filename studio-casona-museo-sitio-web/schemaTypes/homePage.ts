import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {pageInstructionsField} from './instructions'

export const homePage = defineType({
  name: 'homePage',
  title: 'Página: Quiénes somos',
  type: 'document',
  fields: [
    pageInstructionsField('Quiénes somos'),
    defineField({
      name: 'carousel',
      title: 'Carrusel de fotos',
      description:
        'Cada diapositiva muestra una o más fotos lado a lado. Añade un elemento para agregar una nueva diapositiva. Puedes reorganizar las diapositivas arrastrando y soltando.',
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
              description: 'Sube una o más fotos para esta diapositiva. Se mostrarán lado a lado.',
              type: 'array',
              of: [defineArrayMember({type: 'image', options: {hotspot: true}})],
              validation: (Rule) => Rule.required().min(1).max(3),
            }),
            defineField({
              name: 'caption',
              title: 'Leyenda (opcional)',
              description: 'Se muestra debajo de la(s) foto(s).',
              type: 'internationalizedArrayString',
            }),
          ],
          preview: {
            select: {caption: 'caption', media: 'images.0'},
            prepare: ({caption, media}) => ({
              title: spanishValue(caption) ?? 'Foto sin leyenda',
              media,
            }),
          },
        }),
      ],
    }),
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
