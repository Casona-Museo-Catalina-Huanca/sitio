import {noticia} from './noticia'
import {exhibition} from './exhibition'
import {artifact} from './artifact'
import {educationalMaterial} from './educationalMaterial'
import {siteSettings} from './siteSettings'
import {homePage} from './homePage'
import {visitPage} from './visitPage'
import {resourcesPage} from './resourcesPage'
import {workshop} from './workshop'
import {withTranslationTab} from './translationTab'

export const schemaTypes = [
  siteSettings,
  homePage,
  visitPage,
  resourcesPage,
  noticia,
  exhibition,
  artifact,
  educationalMaterial,
  workshop,
].map(withTranslationTab)

// Page-level documents that exist exactly once. Each is stored with its type name as
// its document ID, listed by hand in structure.ts, and can't be created, duplicated
// or deleted.
export const SINGLETON_TYPES = new Set(['siteSettings', 'homePage', 'visitPage', 'resourcesPage'])
