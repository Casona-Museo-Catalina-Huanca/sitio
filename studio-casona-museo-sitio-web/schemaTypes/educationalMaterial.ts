import { defineArrayMember, defineField, defineType } from 'sanity'

export const educationalMaterial = defineType({
  name: 'educationalMaterial',
  title: 'Educational Material',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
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
  ],
})
