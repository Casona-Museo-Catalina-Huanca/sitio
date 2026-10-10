import {defineArrayMember, defineField, defineType, type ObjectInputProps} from 'sanity'
import {ClockIcon} from '@sanity/icons/Clock'
import {HomeIcon} from '@sanity/icons/Home'
import {BottleIcon} from '@sanity/icons/Bottle'
import {requireSpanish, spanishValue} from './localized'
import {pageInstructionsField} from './instructions'

// Preview icon for each "icon" option in the hours list. @sanity/icons has no museum
// or restaurant icon, so these are the closest matches.
const HOURS_ICONS = {
  museum: HomeIcon,
  restaurant: BottleIcon,
  other: ClockIcon,
}

export const visitPage = defineType({
  name: 'visitPage',
  title: 'Página: Visitar y contactarnos',
  type: 'document',
  fieldsets: [
    {name: 'contact', title: 'Contactos del museo', options: {collapsible: true, collapsed: false}},
    {name: 'restaurant', title: 'Detalles del restaurante', options: {collapsible: true, collapsed: false}},
    {name: 'lodging', title: 'Hospedaje', options: {collapsible: true, collapsed: false}},
    {name: 'location', title: 'Ubicación', options: {collapsible: true, collapsed: false}},
  ],
  fields: [
    pageInstructionsField('Visitar y contactarnos'),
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
      name: 'phone',
      title: 'WhatsApp / teléfono',
      description: 'Con código de país, por ejemplo: +51 912 345 678',
      type: 'string',
      fieldset: 'contact',
      validation: (Rule) =>
        Rule.required()
        .regex(/^\+[\d ]+$/, {name: 'número con código de país'})
        .error('El número debe incluir el código de país, por ejemplo: +51 912 345 678'),
    }),
    defineField({
      name: 'phoneDescription',
      title: 'Descripción del WhatsApp / teléfono. ¿Quién responde? ¿Para qué se puede usar?',
      type: 'internationalizedArrayText',
      fieldset: 'contact',
    }),
    defineField({
      name: 'restaurantUrl',
      title: 'Enlace',
      type: 'url',
      fieldset: 'restaurant',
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
      name: 'lodgingUrl',
      title: 'Enlace del Airbnb',
      type: 'url',
      fieldset: 'lodging',
    }),
    defineField({
      name: 'lodgingLabel',
      title: 'Descripción del enlace',
      type: 'internationalizedArrayString',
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
            select: {place: 'place', schedule: 'schedule', icon: 'icon'},
            prepare: ({place, schedule, icon}) => ({
              title: spanishValue(place),
              subtitle: spanishValue(schedule),
              media: HOURS_ICONS[icon as keyof typeof HOURS_ICONS] ?? HOURS_ICONS.other,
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
      // The site only uses latitude and longitude, so hide geopoint's altitude input.
      components: {
        input: (props: ObjectInputProps) =>
          props.renderDefault({
            ...props,
            members: props.members.filter(
              (member) => !(member.kind === 'field' && member.name === 'alt'),
            ),
          }),
      },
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
