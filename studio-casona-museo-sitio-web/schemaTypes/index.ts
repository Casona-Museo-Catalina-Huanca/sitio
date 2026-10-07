import {noticia} from './noticia'
import {exhibition} from './exhibition'
import {educationalMaterial} from './educationalMaterial'
import {siteSettings} from './siteSettings'
import {homePage} from './homePage'
import {visitPage} from './visitPage'
import {resourcesPage} from './resourcesPage'

export const schemaTypes = [
  siteSettings,
  homePage,
  visitPage,
  resourcesPage,
  noticia,
  exhibition,
  educationalMaterial,
]

// Page-level documents that exist exactly once. Each is stored with its type name as
// its document ID, pinned at the top of the Studio sidebar, and can't be created,
// duplicated or deleted.
export const SINGLETON_TYPES = new Set(['siteSettings', 'homePage', 'visitPage', 'resourcesPage'])
