import {defineField, defineType} from 'sanity'
import {spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'
import {ArtifactExhibitionsInput} from './exhibitionInputs'

export const artifact = defineType({
  name: 'artifact',
  title: 'Artefacto',
  type: 'document',
  description: 'Artefactos que forman parte de las exposiciones del museo.',
  fields: [
    instructionsField('Cómo agregar un artefacto', [
      FIND_NEW_BUTTON,
      `Escriba el nombre del artefacto en "Nombre del artefacto". ${LANGUAGES_NOTE}`,
      'Suba una foto del artefacto en "Imagen del artefacto".',
      'Escriba qué es el artefacto en "Descripción".',
      'Si tiene una grabación que describe el artefacto, súbala en "Audio". Es opcional.',
      'Si quiere mostrarlo en una exhibición, márquela en "Exhibiciones". Se agrega al final de esa exhibición. El orden se cambia desde la exhibición.',
      PUBLISH_STEP,
    ]),
    defineField({
      name: 'title',
      title: 'Nombre del artefacto',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'image',
      title: 'Imagen del artefacto',
      type: 'image',
      validation: (Rule) => Rule.required().error('Debe subir una imagen del artefacto.'),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'internationalizedArrayText',
    }),
    defineField({
      name: 'audio',
      title: 'Audio',
      description:
        'Opcional. Una grabación corta que describe el artefacto. Se muestra debajo de la descripción con un botón para escucharla. Use un archivo de audio (.mp3 o .m4a).',
      type: 'file',
      options: {accept: 'audio/*'},
    }),
    // Stores nothing on the artifact: the checkboxes edit each exhibition's own list.
    defineField({
      name: 'exhibitions',
      title: 'Exhibiciones',
      description:
        'Opcional. Marque las exhibiciones donde quiere mostrar este artefacto. El cambio se guarda enseguida en la exhibición.',
      type: 'string',
      components: {input: ArtifactExhibitionsInput},
    }),
  ],
  preview: {
    select: {title: 'title', media: 'image'},
    prepare: ({title, media}) => ({title: spanishValue(title), media}),
  },
})
