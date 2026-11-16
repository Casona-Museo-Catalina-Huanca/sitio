import {defineField, defineType} from 'sanity'
import {requireSpanish} from './localized'

// Keys match the `page` values passed to shareMetadata in the site's src/sanity/share.ts.
const shareImageField = (name: string, title: string) =>
  defineField({name, title, type: 'image', options: {hotspot: true}})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configuración del sitio',
  type: 'document',
  fields: [
    defineField({
      name: 'description',
      title: 'Descripción del sitio',
      description: 'Aparece debajo del título en los resultados de Google y al compartir enlaces.',
      type: 'internationalizedArrayText',
      validation: (Rule) => Rule.custom(requireSpanish),
    }),
    defineField({
      name: 'shareImages',
      title: 'Fotos al compartir enlaces',
      description:
        'La foto que se ve al enviar el enlace de cada página por WhatsApp o redes sociales. Se recorta a formato horizontal; puede elegir el punto central. Si la deja vacía, se usa el logo.',
      type: 'object',
      fields: [
        shareImageField('home', 'Inicio'),
        shareImageField('exhibitions', 'Exhibiciones'),
        shareImageField('resources', 'Recursos educativos'),
        shareImageField('news', 'Noticias'),
        shareImageField('visit', 'Visitar y contactarnos'),
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Configuración del sitio'}),
  },
})
