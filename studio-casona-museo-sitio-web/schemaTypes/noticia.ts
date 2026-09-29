import { defineArrayMember, defineField, defineType } from 'sanity'

export const noticia = defineType({
  name: 'noticia',
  title: 'Noticia',
  type: 'document',
  fieldsets: [
    {
      name: 'translations',
      title: 'Traducción al inglés (opcional)',
      options: { collapsible: true, collapsed: true },
    },
  ],
  orderings: [
    {
      title: 'Fecha de publicación (más reciente)',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'titleEn',
      title: 'Título (Inglés)',
      type: 'string',
      fieldset: 'translations',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Fecha de publicación',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'eventDate',
      title: 'Fecha del evento (opcional)',
      description: 'Completar solo si la noticia anuncia un evento.',
      type: 'datetime',
    }),
    defineField({
      name: 'image',
      title: 'Imagen',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({
      name: 'descriptionEn',
      title: 'Descripción (Inglés)',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
      fieldset: 'translations',
    }),
  ],
})
