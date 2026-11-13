import {defineArrayMember, defineField} from 'sanity'
import {spanishValue} from './localized'

// Photo carousel shared by the page singletons that show one at the top (Quiénes somos, Recursos educativos).
export const carouselField = () =>
  defineField({
    name: 'carousel',
    title: 'Carrusel de fotos',
    description:
      'Cada diapositiva muestra una o más fotos lado a lado. Añada un elemento para agregar una nueva diapositiva. Puede reorganizar las diapositivas arrastrándolas y soltándolas.',
    type: 'array',
    of: [
      defineArrayMember({
        name: 'carouselSlide',
        title: 'Diapositiva',
        type: 'object',
        fields: [
          defineField({
            name: 'images',
            title: 'Fotos',
            description: 'Suba una o más fotos para esta diapositiva. Se mostrarán lado a lado.',
            type: 'array',
            of: [
              defineArrayMember({
                type: 'image',
                options: {hotspot: true},
                // An added photo item with nothing uploaded breaks the carousel on the site, so it blocks publishing.
                validation: (Rule) =>
                  Rule.custom((value) =>
                    value?.asset
                      ? true
                      : 'Falta subir la foto. Suba una foto o borre este elemento.',
                  ),
              }),
            ],
            validation: (Rule) =>
              Rule.required()
                .min(1)
                .max(3)
                .error(
                  'Cada diapositiva necesita entre 1 y 3 fotos. Suba una foto o borre esta diapositiva.',
                ),
          }),
          defineField({
            name: 'caption',
            title: 'Leyenda (opcional)',
            description: 'Se muestra debajo de la(s) foto(s).',
            type: 'internationalizedArrayString',
          }),
        ],
        preview: {
          select: {caption: 'caption', media: 'images.0'},
          prepare: ({caption, media}) => ({
            title: spanishValue(caption) ?? 'Foto sin leyenda',
            media,
          }),
        },
      }),
    ],
    // Repeats the per-slide checks at the top of the field, so an empty slide is flagged even while the list is collapsed.
    validation: (Rule) =>
      Rule.custom((slides?: CarouselSlideValue[]) =>
        (slides ?? []).every(
          (slide) => slide.images?.length && slide.images.every((image) => image.asset),
        )
          ? true
          : 'Hay una diapositiva sin foto. Suba una foto o borre esa diapositiva.',
      ),
  })
