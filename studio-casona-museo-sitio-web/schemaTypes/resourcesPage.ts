import {defineField, defineType} from 'sanity'

export const resourcesPage = defineType({
  name: 'resourcesPage',
  title: 'Página de recursos educativos',
  type: 'document',
  fields: [
    defineField({
      name: 'intro',
      title: 'Introducción',
      description: 'Texto que aparece arriba de la lista de recursos.',
      type: 'internationalizedArrayText',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de recursos educativos'}),
  },
})
