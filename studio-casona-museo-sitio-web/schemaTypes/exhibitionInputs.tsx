import {useCallback, useEffect, useState} from 'react'
import {Checkbox, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {getPublishedId, useClient, useFormValue, type StringInputProps} from 'sanity'
import {spanishValue} from './localized'

const API_VERSION = '2025-02-19'

// Every exhibition with whether it lists this artifact. Drafts and published copies come
// back as separate rows; the draft is what the client sees, so it wins when both exist.
const EXHIBITIONS_QUERY = `*[_type == "exhibition"]{_id, title, "included": $artifactId in artifacts[]._ref}`

const toOptions = (rows: ExhibitionRow[]): ExhibitionOption[] => {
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
      documentIds: [row._id, ...(existing?.documentIds ?? [])],
    })
  }
  return [...byId.values()].sort((a, b) => a.title.localeCompare(b.title, 'es'))
}

const randomKey = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12)

// Shown on the artifact form. Stores nothing on the artifact: each checkbox adds the
// artifact to the end of that exhibition's "Artefactos" list, or removes it, so the
// exhibition stays the one place that holds the list and its order. Both the draft and
// the published copy of the exhibition are changed, so the client doesn't have to go
// and publish the exhibition too.
export function ArtifactExhibitionsInput(_props: StringInputProps) {
  const client = useClient({apiVersion: API_VERSION})
  const artifactId = getPublishedId(String(useFormValue(['_id']) ?? ''))
  const [options, setOptions] = useState<ExhibitionOption[] | null>(null)
  const [saving, setSaving] = useState<string | null>(null)

  const load = useCallback(
    () =>
      client
        .fetch<ExhibitionRow[]>(EXHIBITIONS_QUERY, {artifactId}, {perspective: 'raw'})
        .then((rows) => setOptions(toOptions(rows))),
    [client, artifactId],
  )

  useEffect(() => {
    load()
    const subscription = client
      .listen('*[_type == "exhibition"]', {}, {visibility: 'query', includeResult: false})
      .subscribe(() => load())
    return () => subscription.unsubscribe()
  }, [client, load])

  const toggle = async (option: ExhibitionOption) => {
    setSaving(option.id)
    const transaction = client.transaction()
    for (const documentId of option.documentIds) {
      if (option.included) {
        transaction.patch(documentId, (patch) => patch.unset([`artifacts[_ref == "${artifactId}"]`]))
      } else {
        transaction.patch(documentId, (patch) =>
          patch
            .setIfMissing({artifacts: []})
            .unset([`artifacts[_ref == "${artifactId}"]`])
            .append('artifacts', [
              {_type: 'reference', _ref: artifactId, _weak: true, _key: randomKey()},
            ]),
        )
      }
    }
    try {
      await transaction.commit({visibility: 'sync'})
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
        <Flex key={option.id} as="label" align="center" gap={3}>
          <Checkbox
            checked={option.included}
            disabled={saving !== null}
            onChange={() => toggle(option)}
          />
          <Text size={2}>{option.title}</Text>
          {saving === option.id && <Spinner muted />}
        </Flex>
      ))}
    </Stack>
  )
}
