import {defineField} from 'sanity'

export const youtubeField = (name: string, title: string) =>
  defineField({
    name,
    title,
    description:
      'El enlace del video en YouTube. Para copiarlo: abra el video en YouTube, haga clic en "Compartir" y después en "Copiar".',
    type: 'url',
    validation: (Rule) =>
      Rule.custom((value: string | undefined) =>
        !value || /(youtube\.com|youtu\.be)\//.test(value)
          ? true
          : 'Este enlace no es de YouTube. Copie el enlace desde el botón "Compartir" del video.',
      ),
  })
