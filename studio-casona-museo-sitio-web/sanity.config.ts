import {defineConfig, defineLocaleResourceBundle, isDev} from 'sanity'
import {structureTool} from 'sanity/structure'
import {presentationTool} from 'sanity/presentation'
import {visionTool} from '@sanity/vision'
import {esESLocale} from '@sanity/locale-es-es'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {schemaTypes, SINGLETON_TYPES} from './schemaTypes'
import {BASE_LANGUAGE, blockContent, LANGUAGES, text} from './schemaTypes/localized'
import {structure} from './structure'
import {resolve} from './presentation/resolve'

// Document actions that make sense for a singleton (no duplicate or delete).
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Casona Museo sitio web',

  projectId: 'wonimoi5',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    // Live preview of the site (sitio) next to the editor, with click-to-edit overlays.
    presentationTool({
      resolve,
      previewUrl: {
        origin: process.env.SANITY_STUDIO_PREVIEW_ORIGIN || 'http://localhost:3000',
        previewMode: {
          enable: '/api/draft-mode/enable',
        },
      },
    }),
    // GROQ query tool for development only; hidden from the client in the deployed Studio.
    ...(isDev ? [visionTool()] : []),
    esESLocale(),
    internationalizedArray({
      languages: LANGUAGES,
      defaultLanguages: [BASE_LANGUAGE],
      fieldTypes: ['string', text, blockContent],
      languageDisplay: 'titleOnly',
    }),
  ],

  i18n: {
    bundles: [
      // Shorter label for the form tab that shows every field (Sanity's own is "Todos los campos").
      defineLocaleResourceBundle({
        locale: 'es-ES',
        namespace: 'studio',
        resources: {'inputs.object.field-group-tabs.all-fields-title': 'Todos'},
      }),
    ],
  },

  // Releases (scheduling batches of changes) aren't used, so hide the tab.
  releases: {enabled: false},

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
