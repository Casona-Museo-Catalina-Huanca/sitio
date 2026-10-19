import {useState} from 'react'
import {Card, Stack, Text} from '@sanity/ui'
import {TranslateIcon} from '@sanity/icons/Translate'
import type {DocumentDefinition, FieldDefinition, ObjectInputProps, ObjectMember} from 'sanity'
import {hasContent, hasSpanish, type LocalizedItem} from './localized'

// A tab at the top of every document form for the Wanka limay translator. It shows only
// the fields that have Spanish text but no Wanka limay translation yet.
const TRANSLATION_GROUP = 'translation'
const TRANSLATION_LANGUAGE = 'wl'

type SchemaNode = {type?: string; of?: SchemaNode[]; fields?: SchemaNode[]}

// Whether a schema field is translatable, or holds translatable fields (e.g. an array of
// carousel slides with captions).
function isTranslatable(node: SchemaNode): boolean {
  return (
    Boolean(node.type?.startsWith('internationalizedArray')) ||
    Boolean(node.of?.some(isTranslatable)) ||
    Boolean(node.fields?.some(isTranslatable))
  )
}

const isLocalizedArray = (value: unknown): value is LocalizedItem[] =>
  Array.isArray(value) && value.some((item) => typeof item?.language === 'string')

// Whether a field's value, or anything nested in it, has Spanish text but no Wanka limay.
function needsTranslation(value: unknown): boolean {
  if (isLocalizedArray(value)) {
    return (
      hasSpanish(value) &&
      !value.some((item) => item.language === TRANSLATION_LANGUAGE && hasContent(item.value))
    )
  }
  if (Array.isArray(value)) return value.some(needsTranslation)
  if (value && typeof value === 'object') return Object.values(value).some(needsTranslation)
  return false
}

function fieldsNeedingTranslation(document: Record<string, unknown> | undefined) {
  return new Set(
    Object.entries(document ?? {})
      .filter(([, value]) => needsTranslation(value))
      .map(([name]) => name),
  )
}

// Keeps only the listed fields, including inside fieldsets.
function filterMembers(members: ObjectMember[], shown: Set<string>): ObjectMember[] {
  return members.flatMap((member): ObjectMember[] => {
    if (member.kind === 'field') return shown.has(member.name) ? [member] : []
    if (member.kind === 'fieldSet') {
      const fields = member.fieldSet.members.filter(
        (field) => field.kind !== 'field' || shown.has(field.name),
      )
      return fields.some((field) => field.kind === 'field')
        ? [{...member, fieldSet: {...member.fieldSet, members: fields}}]
        : []
    }
    return [member]
  })
}

function TranslationFilterInput(props: ObjectInputProps) {
  const onTranslationTab = props.groups.some(
    (group) => group.selected && group.name === TRANSLATION_GROUP,
  )

  // Which fields to show is decided when the tab opens, not on every keystroke, so a field
  // doesn't disappear while the translator is still typing in it.
  const [shown, setShown] = useState<Set<string> | null>(null)
  if (onTranslationTab && !shown) setShown(fieldsNeedingTranslation(props.value))
  if (!onTranslationTab && shown) setShown(null)

  if (!onTranslationTab || !shown) return props.renderDefault(props)

  return (
    <Stack gap={5}>
      <Card tone={shown.size > 0 ? 'primary' : 'positive'} padding={4} radius={2} border>
        <Text size={2}>
          {shown.size > 0
            ? 'Aquí solo aparecen los textos que todavía no tienen traducción al Wanka limay. Escriba la traducción en el espacio "Wanka limay" de cada uno. Cuando termine, haga clic en "Publicar".'
            : 'Todo lo que está escrito en español ya tiene traducción al Wanka limay.'}
        </Text>
      </Card>
      {props.renderDefault({...props, members: filterMembers(props.members, shown)})}
    </Stack>
  )
}

// Adds the translation tab to a document type and puts every translatable field in it.
export function withTranslationTab<T extends DocumentDefinition>(type: T): T {
  return {
    ...type,
    groups: [
      ...(type.groups ?? []),
      {name: TRANSLATION_GROUP, title: 'Falta traducir al Wanka limay', icon: TranslateIcon},
    ],
    fields: type.fields.map((field): FieldDefinition =>
      isTranslatable(field as SchemaNode) ? {...field, group: TRANSLATION_GROUP} : field,
    ),
    components: {...type.components, input: TranslationFilterInput},
  }
}
