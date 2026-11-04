import {defineField, defineType} from 'sanity'
import {pageInstructionsField} from './instructions'
import {carouselField} from './carousel'

export const resourcesPage = defineType({
  name: 'resourcesPage',
  title: 'Página: Recursos educativos',
  type: 'document',
  fields: [
    pageInstructionsField('Recursos educativos'),
    carouselField(),
    defineField({
      name: 'intro',
      title: 'Introducción',
      description: 'El texto que aparece arriba de la lista de recursos. Pon una descripción breve de los recursos educativos y cómo se pueden usar.',
      type: 'internationalizedArrayText',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de recursos educativos'}),
  },
})
