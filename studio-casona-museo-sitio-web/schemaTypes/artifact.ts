import {defineArrayMember, defineField, defineType} from 'sanity'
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
      'Suba una o más fotos del artefacto en "Fotos del artefacto". Si sube varias, se muestran una tras otra.',
      'Escriba qué es el artefacto en "Descripción".',
      'Si tiene una grabación que describe el artefacto, súbala en "Audio". Es opcional.',
      'Si quiere mostrarlo en una exhibición, márquela en "Exhibiciones". Se agrega al final de esa exhibición. El orden se cambia desde la exhibición. Si la exhibición tiene secciones, elija la sección debajo de su nombre.',
      PUBLISH_STEP,
    ]),
    defineField({
      name: 'title',
      title: 'Nombre del artefacto',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'images',
      title: 'Fotos del artefacto',
      description:
        'Suba una o más fotos. Si sube varias, la página web las muestra una tras otra, en este orden.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          validation: (Rule) =>
            Rule.custom((value) =>
              value?.asset ? true : 'Falta subir la foto. Suba una foto o borre este elemento.',
            ),
        }),
      ],
      validation: (Rule) => Rule.required().min(1).error('Debe subir una foto del artefacto.'),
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
    // Holds the _key of the artifact's subsection in each exhibition that has subsections. The checkboxes in
    // the same input edit each exhibition's own artifact list instead.
    defineField({
      name: 'subsectionKeys',
      title: 'Exhibiciones',
      description:
        'Opcional. Marque las exhibiciones donde quiere mostrar este artefacto. El cambio se guarda enseguida en la exhibición. Si la exhibición tiene secciones, elija la sección del artefacto.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      components: {input: ArtifactExhibitionsInput},
    }),
  ],
  preview: {
    select: {title: 'title', media: 'images.0'},
    prepare: ({title, media}) => ({title: spanishValue(title), media}),
  },
})
