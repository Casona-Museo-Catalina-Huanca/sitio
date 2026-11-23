import {defineArrayMember, defineField, defineType, getPublishedId} from 'sanity'
import {requireSpanish, spanishValue} from './localized'
import {instructionsField} from './instructions'

// The works PDF field only shows on this exhibition.
const GUZMAN_EXHIBITION_ID = '744158e2-5dcf-4feb-9062-3d907577755f'

export const exhibition = defineType({
  name: 'exhibition',
  title: 'Exhibición',
  type: 'document',
  fields: [
    instructionsField([
      'Para cambiar el orden de los artefactos o de las secciones, arrástrelos por los puntitos de la izquierda.',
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
    defineField({
      name: 'worksPdf',
      title: 'Documento sobre la obra',
      description: 'Opcional. Aparece debajo de la descripción para descargarlo o abrirlo.',
      type: 'object',
      hidden: ({document}) => getPublishedId(String(document?._id ?? '')) !== GUZMAN_EXHIBITION_ID,
      fields: [
        defineField({
          name: 'name',
          title: 'Nombre del documento',
          description: 'El texto que se ve en la página web.',
          type: 'internationalizedArrayString',
          validation: (Rule) => Rule.custom(requireSpanish),
        }),
        defineField({
          name: 'file',
          title: 'Archivo',
          description: 'Use un archivo .pdf.',
          type: 'file',
          options: {accept: 'application/pdf'},
        }),
      ],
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
