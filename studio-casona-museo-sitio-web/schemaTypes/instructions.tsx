import {Card, Flex, Stack, Text} from '@sanity/ui'
import {defineField, getPublishedId, useEditState, useFormValue} from 'sanity'
import {hasSpanish} from './localized'

type LocalizedItems = {language?: string; value?: unknown}[] | undefined

// A read-only box of step-by-step instructions shown at the top of a document form.
// It never stores a value; it only replaces the field's rendering. New or unfinished
// documents get the full steps; once a document is published with a Spanish title
// (read from `titleField`) and description, it gets the shorter EDIT_STEPS instead.
export function instructionsField(title: string, steps: string[], titleField = 'title') {
  function Instructions() {
    const id = getPublishedId(String(useFormValue(['_id']) ?? ''))
    const type = String(useFormValue(['_type']) ?? '')
    const {published} = useEditState(id, type)
    const titleValue = useFormValue([titleField]) as LocalizedItems
    const description = useFormValue(['description']) as LocalizedItems

    const isComplete = Boolean(published) && hasSpanish(titleValue) && hasSpanish(description)
    return isComplete ? (
      <InstructionsBox title="Cómo hacer cambios" steps={EDIT_STEPS} />
    ) : (
      <InstructionsBox title={title} steps={steps} />
    )
  }

  return defineField({
    name: 'instructions',
    type: 'string',
    readOnly: true,
    components: {field: Instructions},
  })
}

// Shorter instructions for the page singletons, written as paragraphs rather than steps.
export function pageInstructionsField(pageName: string) {
  const paragraphs = [
    `Aquí puede cambiar los textos y las descripciones de la página "${pageName}" del sitio web.`,
    'Si desea subir un recurso educativo, una exhibición o una noticia nueva, vaya a la sección que corresponde bajo "Subir contenido", en la lista de la izquierda.',
    'Si prefiere editar la página de forma visual, haga clic en "Presentation", en la parte de arriba de la pantalla, para ver el sitio y editarlo desde allí. Solo tiene que hacer clic en el texto que quiere cambiar y lo llevará al lugar donde puede editarlo.',
  ]
  return defineField({
    name: 'instructions',
    type: 'string',
    readOnly: true,
    components: {
      field: () => (
        <InstructionsBox title="Cómo editar esta página" steps={paragraphs} numbered={false} />
      ),
    },
  })
}

function InstructionsBox({
  title,
  steps,
  numbered = true,
}: {
  title: string
  steps: string[]
  numbered?: boolean
}) {
  return (
    <Card tone="primary" padding={4} radius={2} border>
      <Stack gap={4}>
        <Text size={2} weight="semibold">
          {title}
        </Text>
        {steps.map((step, index) => (
          <Flex key={step} gap={2}>
            {numbered && <Text size={2}>{index + 1}.</Text>}
            <Text size={2}>{step}</Text>
          </Flex>
        ))}
      </Stack>
    </Card>
  )
}

// Shared first and last steps, so every content type explains them the same way.
export const FIND_NEW_BUTTON =
  'Para empezar uno nuevo: en la lista de la izquierda, haga clic en el más (+) que está arriba de la lista. Se abre un formulario vacío como este.'

export const PUBLISH_STEP =
  'Cuando termine, haga clic en el botón verde "Publicar", abajo a la derecha. Hasta que haga clic en "Publicar", nada aparece en la página web. No se preocupe si se cierra la ventana: lo que escribe se guarda solo.'

export const LANGUAGES_NOTE =
  'Solo el español es obligatorio. Puede dejar vacíos el inglés y el Wanka limay.'

// Shown instead of a type's own steps once a document is published and filled in.
const EDIT_STEPS = [
  'Esto ya está publicado en la página web. Para cambiar algo, haga clic en el texto que quiere cambiar y escriba.',
  'Cuando termine, haga clic en el botón verde "Publicar", abajo a la derecha. Sus cambios no aparecen en la página web hasta que haga clic en "Publicar". Lo que escribe se guarda solo.',
  FIND_NEW_BUTTON,
]
