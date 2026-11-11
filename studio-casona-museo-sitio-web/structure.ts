import type {ComponentType} from 'react'
import type {StructureBuilder, StructureResolver} from 'sanity/structure'
import {BookIcon} from '@sanity/icons/Book'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CogIcon} from '@sanity/icons/Cog'
import {CubeIcon} from '@sanity/icons/Cube'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {PinIcon} from '@sanity/icons/Pin'
import {ThListIcon} from '@sanity/icons/ThList'
import {UsageManual} from './manual'

// Singletons open straight into their one document, whose ID is the type name.
const singletonItem = (
  S: StructureBuilder,
  type: string,
  title: string,
  icon: ComponentType,
) =>
  S.listItem()
    .title(title)
    .id(type)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title))

const collectionItem = (
  S: StructureBuilder,
  type: string,
  title: string,
  icon: ComponentType,
) => S.documentTypeListItem(type).title(title).icon(icon)

// Page titles match the nav bar labels in sitio/src/messages/es.json.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      // A read-only manual, not a document: nothing to edit, publish or delete.
      S.listItem()
        .title('Instrucciones de uso')
        .id('instrucciones')
        .icon(HelpCircleIcon)
        .child(S.component(UsageManual).id('instrucciones').title('Instrucciones de uso')),
      singletonItem(S, 'siteSettings', 'Configuración del sitio', CogIcon),
      S.divider().title('Editar las páginas'),
      singletonItem(S, 'homePage', 'Quiénes somos', HomeIcon),
      singletonItem(S, 'resourcesPage', 'Recursos educativos', BookIcon),
      singletonItem(S, 'visitPage', 'Visitar y contactarnos', PinIcon),
      S.divider().title('Subir contenido'),
      collectionItem(S, 'noticia', 'Noticias y eventos', CalendarIcon),
      collectionItem(S, 'educationalMaterial', 'Recursos educativos', BookIcon),
      collectionItem(S, 'workshop', 'Talleres', ThListIcon),
      collectionItem(S, 'artifact', 'Artefactos', CubeIcon),
      S.divider().title('Reorganizar las exhibiciones'),
      collectionItem(S, 'exhibition', 'Exhibiciones', ImagesIcon),
    ])
