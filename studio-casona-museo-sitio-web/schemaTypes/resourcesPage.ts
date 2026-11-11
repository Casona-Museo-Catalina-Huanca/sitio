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
      name: 'workshopsIntro',
      title: 'Descripción de los talleres',
      description: 'El texto que aparece arriba de la lista de talleres. Ponga una descripción breve de los talleres que ofrece el museo.',
      type: 'internationalizedArrayText',
    }),
    // Kept under its old name "intro" so the text already written isn't lost.
    defineField({
      name: 'intro',
      title: 'Descripción de los recursos descargables',
      description: 'El texto que aparece arriba de la lista de recursos para descargar. Ponga una descripción breve de los recursos educativos y cómo se pueden usar.',
      type: 'internationalizedArrayText',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de recursos educativos'}),
  },
})
