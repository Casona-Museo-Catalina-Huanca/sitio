// Ambient types for the Studio, used without an import. Types from other modules are
// referenced with import("...") so this file stays a global declaration file.

// One language's entry in an internationalized array field.
interface LocalizedItem {
  language?: string
  value?: unknown
}

// The parts of a schema field definition that translationTab walks to find
// translatable fields.
interface SchemaNode {
  type?: string
  of?: SchemaNode[]
  fields?: SchemaNode[]
}

// A carousel slide's value, as far as carouselField's validation needs it.
interface CarouselSlideValue {
  images?: {asset?: unknown}[]
}

interface InstructionsBoxProps {
  title: string
  steps: string[]
  numbered?: boolean
}

// One card in the usage manual (manual.tsx).
interface UsageManualSection {
  icon: import('react').ComponentType
  title: string
  // A sentence shown above the items.
  intro?: string
  items: string[]
  // Numbered for steps done in order; bulleted for general information.
  numbered?: boolean
  // Extra tips shown below the items, as plain paragraphs.
  notes?: string[]
}

// One exhibition document (draft or published) as fetched by ArtifactExhibitionsInput.
interface ExhibitionRow {
  _id: string
  title?: LocalizedItem[]
  // Whether this copy of the exhibition lists the artifact being edited.
  included: boolean
  subsections?: {_key: string; title?: LocalizedItem[]}[] | null
}

// One checkbox in ArtifactExhibitionsInput: an exhibition with its draft and published
// copies merged.
interface ExhibitionOption {
  // Published ID of the exhibition.
  id: string
  title: string
  included: boolean
  subsections: {key: string; title: string}[]
  // The draft and/or published document IDs to patch when the checkbox changes.
  documentIds: string[]
}
