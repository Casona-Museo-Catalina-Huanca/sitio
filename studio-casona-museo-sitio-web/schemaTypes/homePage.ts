import {defineField, defineType} from 'sanity'
import {requireSpanish} from './localized'
import {pageInstructionsField} from './instructions'
import {carouselField} from './carousel'

// One fixed text section of the home page (title + text). Each section is its own field,
// so the client can edit them but not add, remove or reorder them.
const sectionField = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: 'object',
    options: {collapsible: false},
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
  })

export const homePage = defineType({
  name: 'homePage',
  title: 'Página: Quiénes somos',
  type: 'document',
  fields: [
    pageInstructionsField('Quiénes somos'),
    carouselField(),
    sectionField('welcome', 'Bienvenida', 'El primer texto, debajo del carrusel.'),
    sectionField('mission', 'Misión', 'Se muestra al lado de la visión.'),
    sectionField('vision', 'Visión', 'Se muestra al lado de la misión.'),
    sectionField('about', 'Acerca del museo', 'Se muestra antes de la leyenda.'),
    defineField({
      name: 'legend',
      title: 'La leyenda de Catalina Huanca',
      description:
        'El archivo PDF de la leyenda. Se muestra al final de la página, para descargarlo o abrirlo.',
      type: 'file',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de inicio'}),
  },
})
