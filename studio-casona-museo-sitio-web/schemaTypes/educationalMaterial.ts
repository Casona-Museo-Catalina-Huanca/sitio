import { defineArrayMember, defineField, defineType } from 'sanity'

export const educationalMaterial = defineType({
  name: 'educationalMaterial',
  title: 'Educational Material',
  type: 'document',
  fieldsets: [
    {
      name: 'translations',
      title: 'English translation (optional)',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'titleEn',
      title: 'Title (English)',
      type: 'string',
      fieldset: 'translations',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'string',
    }),
    defineField({
      name: 'descriptionEn',
      title: 'Description (English)',
      type: 'string',
      fieldset: 'translations',
    }),
    defineField({
      name: 'level',
      title: 'Education Level',
      type: 'string',
      options: {
        list: [
          { title: 'Elementary', value: 'elementary' },
          { title: 'Middle School', value: 'middle' },
          { title: 'High School', value: 'high' },
          { title: 'General Public', value: 'general' },
        ],
      },
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({
      name: 'contentEn',
      title: 'Content (English)',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
      fieldset: 'translations',
    }),
  ],
})
