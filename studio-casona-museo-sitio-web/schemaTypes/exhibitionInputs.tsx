import {useCallback, useEffect, useState} from 'react'
import {Box, Checkbox, Flex, Select, Spinner, Stack, Text} from '@sanity/ui'
import {
  getPublishedId,
  set,
  unset,
  useClient,
  useFormValue,
  type ArrayOfPrimitivesInputProps,
} from 'sanity'
import {spanishValue} from './localized'

const API_VERSION = '2025-02-19'

// Every exhibition with whether it lists this artifact. Drafts and published copies come
// back as separate rows; the draft is what the client sees, so it wins when both exist.
const EXHIBITIONS_QUERY = `*[_type == "exhibition"]{_id, title, "included": $artifactId in artifacts[]._ref, "subsections": subsections[]{_key, title}}`

// The checkboxes store nothing on the artifact: the exhibition stays the one place that holds the
// list and its order. Both the draft and the published copy are patched, so the client doesn't have
// to go and publish the exhibition too. The subsection selects store the chosen subsection's _key in
// this field, at most one per exhibition.
export function ArtifactExhibitionsInput({value, onChange}: ArrayOfPrimitivesInputProps) {
  const client = useClient({apiVersion: API_VERSION})
  const artifactId = getPublishedId(String(useFormValue(['_id']) ?? ''))
  const [options, setOptions] = useState<ExhibitionOption[] | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const subsectionKeys = (value ?? []).map(String)

  const load = useCallback(
    () =>
      client
        .fetch<ExhibitionRow[]>(EXHIBITIONS_QUERY, {artifactId}, {perspective: 'raw'})
        .then((rows) => {
          const byId = new Map<string, ExhibitionOption>()
          for (const row of rows) {
            const id = getPublishedId(row._id)
            const isDraft = row._id !== id
            const existing = byId.get(id)
            if (existing && !isDraft) {
              existing.documentIds.push(row._id)
              continue
            }
            byId.set(id, {
              id,
              title: spanishValue(row.title) || 'Exhibición sin nombre',
              included: row.included,
              subsections: (row.subsections ?? []).map((subsection) => ({
                key: subsection._key,
                title: spanishValue(subsection.title) || 'Sección sin nombre',
              })),
              documentIds: [row._id, ...(existing?.documentIds ?? [])],
            })
          }
          setOptions([...byId.values()].sort((a, b) => a.title.localeCompare(b.title, 'es')))
        }),
    [client, artifactId],
  )

  useEffect(() => {
    load()
    const subscription = client
      .listen('*[_type == "exhibition"]', {}, {visibility: 'query', includeResult: false})
      .subscribe(() => load())
    return () => subscription.unsubscribe()
  }, [client, load])

  // Replaces whatever subsection of this exhibition was chosen; an empty key just clears it.
  const setSubsection = (option: ExhibitionOption, key: string) => {
    const optionKeys = option.subsections.map((subsection) => subsection.key)
    const next = [...subsectionKeys.filter((k) => !optionKeys.includes(k)), ...(key ? [key] : [])]
    onChange(next.length > 0 ? set(next) : unset())
  }

  const toggle = async (option: ExhibitionOption) => {
    setSaving(option.id)
    const transaction = client.transaction()
    for (const documentId of option.documentIds) {
      if (option.included) {
        transaction.patch(documentId, (patch) =>
          patch.unset([`artifacts[_ref == "${artifactId}"]`]),
        )
      } else {
        transaction.patch(documentId, (patch) =>
          patch
            .setIfMissing({artifacts: []})
            .unset([`artifacts[_ref == "${artifactId}"]`])
            .append('artifacts', [
              {
                _type: 'reference',
                _ref: artifactId,
                _weak: true,
                _key: crypto.randomUUID().replace(/-/g, '').slice(0, 12),
              },
            ]),
        )
      }
    }
    try {
      await transaction.commit({visibility: 'sync'})
      if (option.included) setSubsection(option, '')
      await load()
    } finally {
      setSaving(null)
    }
  }

  if (!options) return <Spinner muted />
  if (options.length === 0) {
    return (
      <Text size={1} muted>
        Todavía no hay exhibiciones. Puede crearlas en "Exhibiciones", en la lista de la izquierda.
      </Text>
    )
  }

  return (
    <Stack gap={3}>
      {options.map((option) => (
        <Stack key={option.id} gap={2}>
          <Flex as="label" align="center" gap={3}>
            <Checkbox
              checked={option.included}
              disabled={saving !== null}
              onChange={() => toggle(option)}
            />
            <Text size={2}>{option.title}</Text>
            {saving === option.id && <Spinner muted />}
          </Flex>
          {option.included && option.subsections.length > 0 && (
            <Box paddingLeft={5}>
              <Select
                aria-label={`Sección en ${option.title}`}
                value={
                  option.subsections.find((subsection) => subsectionKeys.includes(subsection.key))
                    ?.key ?? ''
                }
                onChange={(event) => setSubsection(option, event.currentTarget.value)}
              >
                <option value="">Sin sección</option>
                {option.subsections.map((subsection) => (
                  <option key={subsection.key} value={subsection.key}>
                    {subsection.title}
                  </option>
                ))}
              </Select>
            </Box>
          )}
        </Stack>
      ))}
    </Stack>
  )
}
