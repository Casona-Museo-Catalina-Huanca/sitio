import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {esESLocale} from '@sanity/locale-es-es'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {schemaTypes, SINGLETON_TYPES} from './schemaTypes'
import {BASE_LANGUAGE, blockContent, LANGUAGES} from './schemaTypes/localized'
import {structure} from './structure'

// Document actions that make sense for a singleton (no duplicate or delete).
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Casona Museo sitio web',

  projectId: 'wonimoi5',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    visionTool(),
    esESLocale(),
    internationalizedArray({
      languages: LANGUAGES,
      defaultLanguages: [BASE_LANGUAGE],
      fieldTypes: ['string', 'text', blockContent],
      languageDisplay: 'titleOnly',
    }),
  ],

  schema: {
    types: schemaTypes,
    // Singletons can't be created from the "new document" menu.
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETON_TYPES.has(schemaType)),
  },

  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
        : input,
  },
})
