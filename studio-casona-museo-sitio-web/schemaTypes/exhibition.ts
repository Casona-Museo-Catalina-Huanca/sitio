import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {FIND_NEW_BUTTON, instructionsField, LANGUAGES_NOTE, PUBLISH_STEP} from './instructions'

export const exhibition = defineType({
  name: 'exhibition',
  title: 'Exhibición',
  type: 'document',
  fields: [
    instructionsField('Cómo agregar una exhibición', [
      FIND_NEW_BUTTON,
      `Escriba el nombre de la exhibición en "Nombre de la exhibición". ${LANGUAGES_NOTE}`,
      'Escriba de qué trata la exhibición en "Descripción".',
      'Si quiere, suba una foto en "Foto de portada". Es la foto que aparece en la lista de exhibiciones. Si no sube una, se usa la foto del primer artefacto.',
      'En "Artefactos", haga clic en "Agregar elemento" y elija un artefacto. Repita esto para cada artefacto de la exhibición.',
      'Para cambiar el orden, arrastre cada artefacto con los puntitos que tiene a la izquierda. La página web los muestra en este orden.',
      'Si quiere dividir la exhibición en partes, agregue cada parte en "Secciones" y ordénelas arrastrándolas. Cada sección puede tener una descripción. Después, en cada artefacto, elija su sección.',
      PUBLISH_STEP,
    ]),
    defineField({
      name: 'title',
      title: 'Nombre de la exhibición',
      type: 'internationalizedArrayString',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'internationalizedArrayText',
    }),
    // Shown in the exhibitions list; the site falls back to the first artifact's image.
    defineField({
      name: 'coverImage',
      title: 'Foto de portada',
      description: 'Opcional. Si la deja vacía, se usa la foto del primer artefacto.',
      type: 'image',
    }),
    // Weak references, so an artifact can still be deleted while an exhibition lists it.
    // Artifacts can also be added from the artifact's own form (ArtifactExhibitionsInput).
    defineField({
      name: 'artifacts',
      title: 'Artefactos',
      description:
        'Los artefactos de esta exhibición, en el orden en que aparecen en la página web.',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'artifact'}], weak: true})],
      validation: (Rule) => Rule.unique(),
    }),
    // Artifacts store the _key of their subsection (ArtifactExhibitionsInput), so a subsection keeps its
    // artifacts when renamed or moved.
    defineField({
      name: 'subsections',
      title: 'Secciones',
      description:
        'Opcional. Las partes de esta exhibición, en el orden en que aparecen en la página web. Cada artefacto elige su sección en su propio formulario.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'subsection',
          title: 'Sección',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Nombre de la sección',
              type: 'internationalizedArrayString',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
            defineField({
              name: 'description',
              title: 'Descripción',
              description: 'Opcional. Aparece debajo del nombre de la sección.',
              type: 'internationalizedArrayText',
            }),
          ],
          preview: {
            select: {title: 'title'},
            prepare: ({title}) => ({title: spanishValue(title) || 'Sección sin nombre'}),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', artifacts: 'artifacts', media: 'coverImage'},
    prepare: ({title, artifacts, media}) => {
      const count = Array.isArray(artifacts) ? artifacts.length : 0
      return {
        title: spanishValue(title),
        subtitle: count === 1 ? '1 artefacto' : `${count} artefactos`,
        media,
      }
    },
  },
})
