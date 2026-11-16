import {Card, Stack, Text} from '@sanity/ui'
import {defineField} from 'sanity'

// Only what the form itself doesn't say: field labels and descriptions already explain each field.
const BASE_STEPS = [
  'Solo el español es obligatorio.',
  'Sus cambios aparecen en la página web cuando hace clic en "Publicar", abajo a la derecha. Lo que escribe se guarda solo.',
]

// A read-only box of instructions shown at the top of a document form. It never stores a value.
export function instructionsField(extraSteps: string[] = []) {
  const steps = [...extraSteps, ...BASE_STEPS]
  return defineField({
    name: 'instructions',
    type: 'string',
    readOnly: true,
    components: {field: () => <InstructionsBox steps={steps} />},
  })
}

export const pageInstructionsField = () =>
  instructionsField([
    'Para editar viendo la página, haga clic en "Presentation", arriba, y luego en el texto que quiere cambiar.',
  ])

function InstructionsBox({steps}: {steps: string[]}) {
  return (
    <Card tone="primary" padding={4} radius={2} border>
      <Stack gap={3}>
        {steps.map((step) => (
          <Text key={step} size={2}>
            {step}
          </Text>
        ))}
      </Stack>
    </Card>
  )
}
