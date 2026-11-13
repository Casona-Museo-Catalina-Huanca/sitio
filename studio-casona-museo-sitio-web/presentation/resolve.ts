import {defineDocuments, defineLocations, type PresentationPluginOptions} from 'sanity/presentation'
import {BASE_LANGUAGE, LANGUAGES} from '../schemaTypes/localized'

// Exhibition URLs are built from the Spanish title. Keep in step with slugify in sitio/src/sanity/exhibitions.ts.
const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

// Spanish pages are unprefixed; English and Wanka limay live under /en and /wl.
const localizedRoutes = (path: string) => [
  path,
  `/en${path === '/' ? '' : path}`,
  `/wl${path === '/' ? '' : path}`,
]

export const resolve: PresentationPluginOptions['resolve'] = {
  // Which document opens in the editor panel when the preview navigates to a page.
  mainDocuments: defineDocuments([
    {route: localizedRoutes('/'), filter: `_id == "homePage"`},
    {route: localizedRoutes('/visitar'), filter: `_id == "visitPage"`},
    {route: localizedRoutes('/recursos'), filter: `_id == "resourcesPage"`},
  ]),

  // Where each document appears on the site, shown as links at the top of the document form.
  locations: {
    homePage: defineLocations({
      locations: [{title: 'Inicio', href: '/'}],
    }),
    visitPage: defineLocations({
      locations: [{title: 'Visitar', href: '/visitar'}],
    }),
    resourcesPage: defineLocations({
      locations: [{title: 'Recursos', href: '/recursos'}],
    }),
    workshop: defineLocations({
      locations: [{title: 'Recursos', href: '/recursos'}],
    }),
    noticia: defineLocations({
      locations: [{title: 'Noticias', href: '/noticias'}],
    }),
    educationalMaterial: defineLocations({
      locations: [{title: 'Recursos', href: '/recursos'}],
    }),
    // Presentation doesn't return a selected array as an array, so each language entry of the
    // internationalized title is selected by index and the Spanish one is picked from those.
    exhibition: defineLocations({
      select: Object.fromEntries(
        LANGUAGES.flatMap((_, index) => [
          [`language${index}`, `title.${index}.language`],
          [`value${index}`, `title.${index}.value`],
        ]),
      ),
      resolve: (doc) => {
        const index = LANGUAGES.findIndex((_, i) => doc?.[`language${i}`] === BASE_LANGUAGE)
        const value = index === -1 ? undefined : doc?.[`value${index}`]
        const title = typeof value === 'string' && value.trim() ? value : undefined
        return {
          locations: [
            ...(title ? [{title, href: `/exhibiciones/${slugify(title)}`}] : []),
            {title: 'Exhibiciones', href: '/exhibiciones'},
          ],
        }
      },
    }),
  },
}
