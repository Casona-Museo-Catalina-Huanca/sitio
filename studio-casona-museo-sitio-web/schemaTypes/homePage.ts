import {defineField, defineType} from 'sanity'
import {requireSpanish} from './localized'
import {pageInstructionsField} from './instructions'
import {carouselField} from './carousel'
import {youtubeField} from './youtube'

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
    pageInstructionsField(),
    carouselField(),
    sectionField('welcome', 'Bienvenida', 'El primer texto, debajo del carrusel.'),
    sectionField('mission', 'Misión', 'Se muestra al lado de la visión.'),
    sectionField('vision', 'Visión', 'Se muestra al lado de la misión.'),
    sectionField('about', 'Acerca del museo', 'Se muestra antes de la leyenda.'),
    defineField({
      name: 'legend',
      title: 'La leyenda de Catalina Huanca',
      description:
        'El archivo PDF de la leyenda. Se muestra después de "Acerca del museo", para descargarlo o abrirlo.',
      type: 'file',
    }),
    // The site hides the section while all three fields are empty.
    defineField({
      name: 'video',
      title: 'Video',
      description: 'La última sección de la página: el título, la descripción y después el video.',
      type: 'object',
      options: {collapsible: false},
      fields: [
        defineField({
          name: 'heading',
          title: 'Título',
          type: 'internationalizedArrayString',
        }),
        defineField({
          name: 'body',
          title: 'Descripción',
          type: 'internationalizedArrayBlockContent',
        }),
        youtubeField('url', 'Enlace de YouTube'),
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de inicio'}),
  },
})
