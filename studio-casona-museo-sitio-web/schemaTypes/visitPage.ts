import {
  defineArrayMember,
  defineField,
  defineType,
  type ObjectInputProps,
  type StringRule,
} from 'sanity'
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

// WhatsApp / phone numbers must include the country code, since the site builds tel: links from them.
const phoneValidation = (Rule: StringRule) =>
  Rule.regex(/^\+[\d ]+$/, {name: 'número con código de país'}).error(
    'El número debe incluir el código de país, por ejemplo: +51 912 345 678',
  )

export const visitPage = defineType({
  name: 'visitPage',
  title: 'Página: Visitar y contactarnos',
  type: 'document',
  fieldsets: [
    {name: 'admission', title: 'Visitas al museo', options: {collapsible: true, collapsed: false}},
    {name: 'contact', title: 'Contactos del museo', options: {collapsible: true, collapsed: false}},
    {name: 'restaurant', title: 'Detalles del restaurante', options: {collapsible: true, collapsed: false}},
    {name: 'shop', title: 'Tienda de souvenirs', options: {collapsible: true, collapsed: false}},
    {name: 'lodging', title: 'Hospedaje', options: {collapsible: true, collapsed: false}},
    {name: 'location', title: 'Ubicación', options: {collapsible: true, collapsed: false}},
  ],
  fields: [
    pageInstructionsField('Visitar y contactarnos'),
    defineField({
      name: 'email',
      title: 'Correo de información general',
      type: 'string',
      fieldset: 'contact',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'educationEmail',
      title: 'Correo de educación',
      description: 'Para preguntas sobre visitas educativas y materiales educativos',
      type: 'string',
      fieldset: 'contact',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'phone',
      title: 'WhatsApp del museo',
      description: 'Con código de país, por ejemplo: +51 912 345 678',
      type: 'string',
      fieldset: 'contact',
      validation: phoneValidation,
    }),
    defineField({
      name: 'facebookUrl',
      title: 'Página de Facebook',
      type: 'url',
      fieldset: 'contact',
    }),
    defineField({
      name: 'restaurantUrl',
      title: 'Página de Facebook del restaurante',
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
      name: 'restaurantPhone',
      title: 'WhatsApp / teléfono del restaurante',
      description: 'Con código de país, por ejemplo: +51 912 345 678',
      type: 'string',
      fieldset: 'restaurant',
      validation: phoneValidation,
    }),
    defineField({
      name: 'shopName',
      title: 'Nombre',
      type: 'internationalizedArrayString',
      fieldset: 'shop',
    }),
    defineField({
      name: 'shopPhone',
      title: 'WhatsApp / teléfono de la tienda',
      description: 'Con código de país, por ejemplo: +51 912 345 678',
      type: 'string',
      fieldset: 'shop',
      validation: phoneValidation,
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
      name: 'admissionPrices',
      title: 'Precios de entrada',
      type: 'array',
      fieldset: 'admission',
      of: [
        defineArrayMember({
          name: 'admissionPrice',
          title: 'Precio',
          type: 'object',
          fields: [
            defineField({
              name: 'category',
              title: 'Tipo de entrada',
              description: 'Por ejemplo: Entrada general',
              type: 'internationalizedArrayString',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
            defineField({
              name: 'price',
              title: 'Precio en soles',
              description: 'Solo el número, por ejemplo: 5',
              type: 'number',
              validation: (Rule) => Rule.required().min(0),
            }),
          ],
          preview: {
            select: {category: 'category', price: 'price'},
            prepare: ({category, price}) => ({
              title: spanishValue(category),
              subtitle: typeof price === 'number' ? `S/ ${price.toFixed(2)}` : undefined,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'groupVisits',
      title: 'Visitas de grupos',
      description: 'Por ejemplo: cómo reservar una visita para un grupo de estudiantes',
      type: 'internationalizedArrayText',
      fieldset: 'admission',
    }),
    defineField({
      name: 'freeEntry',
      title: 'Fechas de ingreso libre',
      description: 'Por ejemplo: dónde encontrar las actividades gratuitas para la comunidad',
      type: 'internationalizedArrayText',
      fieldset: 'admission',
    }),
    defineField({
      name: 'team',
      title: 'Organigrama',
      description: 'Las personas a cargo del museo',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'teamMember',
          title: 'Persona',
          type: 'object',
          fields: [
            defineField({
              name: 'role',
              title: 'Cargo',
              description: 'Por ejemplo: Directora promotora',
              type: 'internationalizedArrayString',
              validation: (Rule) => Rule.custom(requireSpanish),
            }),
            defineField({
              name: 'name',
              title: 'Nombre',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {role: 'role', name: 'name'},
            prepare: ({role, name}) => ({title: name, subtitle: spanishValue(role)}),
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
    defineField({
      name: 'directionsMap',
      title: 'Mapa dibujado de cómo llegar',
      description: 'Se muestra debajo de "Cómo llegar"',
      type: 'image',
      fieldset: 'location',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Visitar y contactarnos'}),
  },
})
