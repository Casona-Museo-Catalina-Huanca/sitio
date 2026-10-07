import {defineArrayMember, defineField, defineType} from 'sanity'
import {requireSpanish, spanishValue} from './localized'

export const visitPage = defineType({
  name: 'visitPage',
  title: 'Visitar y contactarnos',
  type: 'document',
  fieldsets: [
    {name: 'contact', title: 'Contacto'},
    {name: 'restaurant', title: 'Restaurante'},
    {name: 'lodging', title: 'Hospedaje'},
    {name: 'location', title: 'Ubicación'},
  ],
  fields: [
    defineField({
      name: 'phone',
      title: 'WhatsApp / teléfono',
      description: 'Con código de país, por ejemplo: +51 956 639 370',
      type: 'string',
      fieldset: 'contact',
      validation: (Rule) =>
        Rule.required().regex(/^\+[\d ]+$/, {name: 'número con código de país'}),
    }),
    defineField({
      name: 'phoneDescription',
      title: 'Descripción del contacto',
      type: 'internationalizedArrayText',
      fieldset: 'contact',
    }),
    defineField({
      name: 'email',
      title: 'Correo electrónico',
      type: 'string',
      fieldset: 'contact',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'facebookUrl',
      title: 'Página de Facebook',
      type: 'url',
      fieldset: 'contact',
    }),
    defineField({
      name: 'restaurantName',
      title: 'Nombre',
      type: 'internationalizedArrayString',
      fieldset: 'restaurant',
    }),
    defineField({
      name: 'restaurantDescription',
      title: 'Descripción',
      type: 'internationalizedArrayText',
      fieldset: 'restaurant',
    }),
    defineField({
      name: 'restaurantUrl',
      title: 'Enlace',
      type: 'url',
      fieldset: 'restaurant',
    }),
    defineField({
      name: 'lodgingLabel',
      title: 'Texto del enlace',
      type: 'internationalizedArrayString',
      fieldset: 'lodging',
    }),
    defineField({
      name: 'lodgingUrl',
      title: 'Enlace (Airbnb)',
      type: 'url',
      fieldset: 'lodging',
    }),
    defineField({
      name: 'hours',
      title: 'Horarios',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'openingHours',
          title: 'Horario',
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              title: 'Ícono',
              type: 'string',
              options: {
                list: [
                  {title: 'Museo', value: 'museum'},
                  {title: 'Restaurante', value: 'restaurant'},
                  {title: 'Otro', value: 'other'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'other',
            }),
            defineField({
              name: 'place',
              title: 'Lugar',
              description: 'Por ejemplo: Museo',
              type: 'internationalizedArrayString',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
            defineField({
              name: 'schedule',
              title: 'Horario',
              description: 'Por ejemplo: lunes a sábado 10:00 - 17:00',
              type: 'internationalizedArrayText',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
          ],
          preview: {
            select: {place: 'place', schedule: 'schedule'},
            prepare: ({place, schedule}) => ({
              title: spanishValue(place),
              subtitle: spanishValue(schedule),
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'address',
      title: 'Dirección',
      type: 'string',
      fieldset: 'location',
    }),
    defineField({
      name: 'mapLocation',
      title: 'Punto en el mapa',
      description:
        'Solo cambiar si la casona se muda. Para obtener las coordenadas: abra Google Maps en una computadora, haga clic derecho sobre el lugar y haga clic en los números que aparecen arriba del menú (por ejemplo -12.0545416, -75.2402384) para copiarlos. El primer número es la latitud y el segundo es la longitud.',
      type: 'geopoint',
      fieldset: 'location',
    }),
    defineField({
      name: 'directions',
      title: 'Cómo llegar',
      type: 'internationalizedArrayBlockContent',
      fieldset: 'location',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Visitar y contactarnos'}),
  },
})
