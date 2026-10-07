import type {StructureResolver} from 'sanity/structure'
import {SINGLETON_TYPES} from './schemaTypes'

// Singletons open straight into their one document; everything else gets the default list.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      ...S.documentTypeListItems()
        .filter((item) => SINGLETON_TYPES.has(item.getId() ?? ''))
        .map((item) => {
          const type = item.getId() ?? ''
          return S.listItem()
            .title(item.getTitle() ?? type)
            .id(type)
            .child(S.document().schemaType(type).documentId(type))
        }),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !SINGLETON_TYPES.has(item.getId() ?? '')),
    ])
