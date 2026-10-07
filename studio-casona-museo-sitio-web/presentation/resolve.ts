import {defineDocuments, defineLocations, type PresentationPluginOptions} from 'sanity/presentation'

// Spanish pages are unprefixed; English and Wanka limay live under /en and /wl.
const localizedRoutes = (path: string) => [path, `/en${path === '/' ? '' : path}`, `/wl${path === '/' ? '' : path}`]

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
    noticia: defineLocations({
      locations: [{title: 'Noticias', href: '/noticias'}],
    }),
    educationalMaterial: defineLocations({
      locations: [{title: 'Recursos', href: '/recursos'}],
    }),
  },
}
