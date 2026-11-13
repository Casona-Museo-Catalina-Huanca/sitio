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
      description:
        'El texto que aparece arriba de la lista de talleres. Ponga una descripción breve de los talleres que ofrece el museo.',
      type: 'internationalizedArrayText',
    }),
    // The Floriacha y Santucha section, between the workshops and the downloadable resources.
    // The site hides the section while both fields are empty.
    defineField({
      name: 'floriachaVideo',
      title: 'Video de Floriacha y Santucha',
      description:
        'El enlace del video en YouTube. Para copiarlo: abra el video en YouTube, haga clic en "Compartir" y después en "Copiar".',
      type: 'url',
      validation: (Rule) =>
        Rule.custom((value: string | undefined) =>
          !value || /(youtube\.com|youtu\.be)\//.test(value)
            ? true
            : 'Este enlace no es de YouTube. Copie el enlace desde el botón "Compartir" del video.',
        ),
    }),
    defineField({
      name: 'floriachaDescription',
      title: 'Descripción de Floriacha y Santucha',
      description: 'El texto que aparece debajo del video.',
      type: 'internationalizedArrayText',
    }),
    // Kept under its old name "intro" so the text already written isn't lost.
    defineField({
      name: 'intro',
      title: 'Descripción de los recursos descargables',
      description:
        'El texto que aparece arriba de la lista de recursos para descargar. Ponga una descripción breve de los recursos educativos y cómo se pueden usar.',
      type: 'internationalizedArrayText',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Página de recursos educativos'}),
  },
})
