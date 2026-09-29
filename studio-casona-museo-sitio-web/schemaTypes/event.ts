import { defineArrayMember, defineField, defineType } from 'sanity'

export const event = defineType({
  name: 'event',
  title: 'Evento',
  type: 'document',
  fieldsets: [
    {
      name: 'translations',
      title: 'Traducción al inglés (opcional)',
      options: { collapsible: true, collapsed: true },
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
      name: 'date',
      title: 'Fecha del evento',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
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
