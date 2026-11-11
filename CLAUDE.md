# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This is the website for Casona Museo Catalina Huanca (Junín, Perú). It is a two-package repo, developed independently:

- `sitio/` — public-facing Next.js site (App Router, TypeScript). This is the main deliverable.
- `studio-casona-museo-sitio-web/` — Sanity Studio, the CMS used to author content (news posts, exhibitions, educational materials) that `sitio` reads.

The two packages have separate `package.json`/`node_modules` and are run as separate dev servers; there is no shared build tooling or workspace config tying them together.

The site is localized: Spanish is the default/primary language (unprefixed URLs, e.g. `/noticias`). English (`/en/...`) and Wanka limay (`/wl/...`) are partially-translated overlays that fall back to Spanish wherever a translation hasn't been filled in yet. Wanka limay translations are always written by hand. The codebase itself is written in English, with variable names, comments, and documentation in English.

## Commands

### sitio (Next.js site)
Run from `sitio/`:
- `npm install` — install deps
- `npm run dev` — start dev server (default `next dev`, http://localhost:3000)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint (flat config, `eslint-config-next` core-web-vitals + typescript rules)
- `npm run preview` — build with the OpenNext adapter and run the Worker locally on Cloudflare's runtime (http://localhost:8787)
- `npm run deploy` — build with OpenNext and deploy to Cloudflare Workers (normally done by Cloudflare's Git-connected build on push to `main`)

There is no test script/framework configured in this package.

The site is hosted on Cloudflare Workers via `@opennextjs/cloudflare` (config in `sitio/wrangler.jsonc` and `sitio/open-next.config.ts`). After adding or upgrading dependencies in `sitio`, regenerate the lockfile with `npx npm@10.9.2 install`. Why: Cloudflare's build runs `npm ci` with npm 10.9.2, and npm 11 leaves platform-specific optional packages (e.g. `@rolldown/binding-*`) out of the lockfile, so the Cloudflare install fails with `Missing: ... from lock file`.

The `overrides` entry in `sitio/package.json` pins wrangler's esbuild to Sanity's version (0.28.2). Why: wrangler, Sanity's CLI and OpenNext each pin a different esbuild, and npm hoists only one esbuild platform binary, so without the override wrangler's esbuild install fails with `Expected "x" but got "y"`. Keep it unless those versions line up again.

The `overrides` entry also pins `@swc/core` (loaded by next-intl's plugin when `next.config.ts` loads) to 1.16.2. Why: from 1.16.12, SWC ships its native binary compressed and unpacks it into a cache folder it validates strictly, and Cloudflare's build machines fail that check for both `~/.cache` and `/tmp` (`ERR_SWC_NATIVE_CACHE`, "cache root has a parent writable by another user"), so the build can't load next.config. Setting `SWC_NATIVE_BINDING_CACHE` doesn't help there. Before raising this pin, check that the new SWC version builds on Cloudflare.

### studio-casona-museo-sitio-web (Sanity Studio)
Run from `studio-casona-museo-sitio-web/`:
- `npm install` — install deps
- `npm run dev` — start Studio locally (`sanity dev`)
- `npm run build` — build the Studio (`sanity build`)
- `npm run deploy` — deploy the Studio (`sanity deploy`)
- `npm run deploy-graphql` — deploy the GraphQL API (`sanity graphql deploy`)

No test script is configured here either.

## Architecture

### Content flow: Studio schema → GROQ query → page
The Sanity Studio schema is the source of truth for content shape. Content types live in `studio-casona-museo-sitio-web/schemaTypes/` and are aggregated in `schemaTypes/index.ts`, registered in `sanity.config.ts` (project `wonimoi5`, dataset `production`). Schema titles and descriptions are in Spanish, since that is what the client sees in the Studio.

### What lives in Sanity vs. message files
All content the client may want to edit lives in Sanity; the message files only hold interface text tied to the code (nav labels, page/section headings, badges, the language switcher). Rule of thumb: if the client would ever think "I need to update that", it goes in Sanity.

- **Collections**: `noticia`, `exhibition`, `artifact`, `educationalMaterial`, `workshop`. A `workshop` has a name, a required `category` (Tema: `arte`, `plantas`, `vestimenta`, `arquitectura` or `objetos`, shown as a noticias-style tag next to the title in a different theme color per category, with the labels under `RecursosPage.workshop.categories` in the message files; keep the Studio list, `WORKSHOP_CATEGORY_COLORS` in `recursos/page.tsx` and the messages in step), plus five optional subsections, `duration` (Tiempo, a plain number of minutes, not translatable; the site adds the word via the `RecursosPage.workshop.minutes` message), `audience` (Público), `mediation` (Mediación), `activity` (Actividad) and `result` (Resultado), shown on the recursos page as collapsible white boxes (`sitio/src/components/workshop-box.tsx`, only the first one open by default, with a header bar, number included, that is white with dark text while closed and dark with light text while open, the tag at its right (wrapping below the title when the screen is too narrow for both), and a right-aligned chevron that points up while closed and down while open) grouped by category in the order of `WORKSHOP_CATEGORY_COLORS` (workshops without a known category last), oldest first (`_createdAt`) within each group, and numbered in that display order, with the number in a dark square in the top left corner and each subsection as a "Label: text" line, with the labels in the message files. An `exhibition` (name, description, optional cover image) holds an ordered `artifacts` array of weak references to `artifact` documents (name, image, description, and an optional `audio` file, one recording for all languages, played by `sitio/src/components/audio-player.tsx` below the artifact's description); that array is the only place the membership and order are stored. Exhibitions have no slug field: `sitio` builds each exhibition's URL by slugifying its Spanish title (lowercase, accents stripped, non-alphanumerics as `-`), so renaming an exhibition changes its URL. The artifact form's "Exhibiciones" checkboxes (`ArtifactExhibitionsInput` in `schemaTypes/exhibitionInputs.tsx`) store nothing on the artifact; each one patches the draft and published copies of that exhibition to append or remove the artifact. Weak references can point at unpublished or deleted artifacts, so filter the references before dereferencing, e.g. `artifacts[defined(@->title[language == "es"][0].value)]->{...}`; a filter written after `artifacts[]->` runs on each artifact separately and leaves nulls in the list.
- **Singletons** (one document each, `_id` equal to the type name, listed in `SINGLETON_TYPES` in `schemaTypes/index.ts`): `siteSettings` (SEO description), `homePage` (carousel slides + four fixed text sections, `welcome`, `mission`, `vision` and `about`, each its own field so the client can't add, remove or reorder them, plus a `legend` PDF file shown below `about` with download/open links), `visitPage` (hours, admission prices with group-visit and free-entry notes, address, directions with an optional drawn map, contacts for the museum, restaurant, souvenir shop and lodging, and the museum's team), `resourcesPage` (carousel slides, `workshopsIntro` text shown above the workshops, and `intro` text, titled "Descripción de los recursos descargables" in the Studio, shown above the downloadable `educationalMaterial` list grouped by grade level). The photo carousel field is shared: `carouselField()` in `schemaTypes/carousel.ts` in the Studio, and `CAROUSEL_PROJECTION`/`toCarouselSlides` in `sitio/src/sanity/carousel.ts` with the `PhotoCarousel` component in `sitio`. `structure.ts` hand-builds the Studio sidebar: an "Instrucciones de uso" item at the top that opens a read-only usage manual for the client (a custom pane in `manual.tsx`, not a document; update its text when the Studio's structure or fields change), `siteSettings` as a "Configuración del sitio" item right below it, an "Editar las páginas" titled divider over the page singletons (titled to match the nav bar), and a "Subir contenido" titled divider over the collections, each with an icon imported individually (e.g. `import {UploadIcon} from '@sanity/icons/Upload'`; the barrel `@sanity/icons` import is deprecated). A new singleton or collection must be added there by hand. `sanity.config.ts` removes them from the "new document" menu and strips the duplicate/delete actions. Pages query them with `*[_id == "<type>"][0]{...}` and must render sensibly when the document doesn't exist yet.

`sitio` fetches content directly from Sanity's API using `next-sanity`, with **no shared types or codegen between the two packages** — page components hand-write GROQ queries and consume the results as loosely-typed `SanityDocument[]`. When a schema field is added/renamed in the Studio, the corresponding query/page in `sitio` must be updated manually. See `sitio/src/app/[locale]/noticias/page.tsx` for the current reference pattern:
- Sanity client + image URL builder: `sitio/src/sanity/client.ts` (reads `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET` from `sitio/.env.local`).
- Query defined inline per-page with `defineQuery` (e.g. `*[_type == "noticia" && defined(title[language == "es"][0].value)] | order(publishedAt desc){...}`), fetched via `sanityFetch({ query, params })` from `sitio/src/sanity/live.ts` in an async Server Component. `sanityFetch` returns `{ data }`, so results are cast to the page's type. `<SanityLive />` in the layout keeps pages fresh, so there's no `revalidate` timer. Don't use `client.fetch` for page content: it bypasses draft mode and live updates.
- Portable Text fields (`description`/`body`/`content` in the schemas) are rendered with `<PortableText value={...} />`.
- Sanity images are resolved through `urlFor(...)` and rendered via `next/image`.

The `noticia` type is a news/blog post that can optionally announce an event: `publishedAt` (required, defaults to now) is the post date, and `eventDate` (optional) is set only when the post is about an event. `noticias/page.tsx` shows news and events together in a single feed sorted and grouped by month on each post's `eventDate` if it has one, otherwise its `publishedAt`; event posts get an "Evento" badge and show their event date instead of the publish date. The old `/eventos` URLs redirect to `/noticias` via `redirects()` in `sitio/next.config.ts`.

### Live preview (Presentation tool)
The Studio's Presentation tool (`presentationTool` in `sanity.config.ts`, document locations in `studio-casona-museo-sitio-web/presentation/resolve.ts`) shows `sitio` in an iframe with click-to-edit overlays. It enables Next.js draft mode via `sitio/src/app/api/draft-mode/enable/route.ts`, which needs `SANITY_API_READ_TOKEN` (a Viewer token) in `sitio/.env.local`. The preview origin defaults to `http://localhost:3000` (override with `SANITY_STUDIO_PREVIEW_ORIGIN`), and the Studio URL used by the overlays defaults to `http://localhost:3333` (override with `NEXT_PUBLIC_SANITY_STUDIO_URL`). In draft mode, string fields carry invisible stega markers: wrap any Sanity string used in a comparison, lookup key or built URL (`tel:`, `mailto:`) in `stegaClean(...)`, and fetch anything that ends up in `<head>` with `stega: false`. When a new page reads a singleton or collection, add it to `resolve.ts`.

The home, `noticias`, `recursos`, `visitar` and `exhibiciones` pages read from Sanity. `exhibiciones/page.tsx` lists exhibitions and `exhibiciones/[slug]/page.tsx` shows one with its artifacts, both as `ImageTextBox`es (`sitio/src/components/image-text-box.tsx`: a white box with the whole photo across its full width at its original proportions, never cropped, and the title and description below). An exhibition's list photo is its optional `coverImage`, else its first artifact with an image. The slug is matched by slugifying every exhibition's Spanish title (`slugify` in `sitio/src/sanity/exhibitions.ts`, copied in the Studio's `presentation/resolve.ts`; keep the two in step).
Translatable Sanity fields use `sanity-plugin-internationalized-array` (v5): each translatable field is one field of type `internationalizedArrayString`, `internationalizedArrayText` or `internationalizedArrayBlockContent`, stored as an array of `{ language, value }` items for `es`, `en` and `wl`. Languages and the shared `blockContent` rich-text type (normal paragraphs, lists, italics and links only, matching the styling rules below) are defined in `schemaTypes/localized.ts`. Spanish is the source of truth; required fields use `Rule.custom(requireSpanish)`, and Studio previews read the Spanish value via `spanishValue(...)`. In `sitio`, resolve these fields inside the GROQ query with `localized(field)` from `sitio/src/sanity/localized.ts` (e.g. `"title": ${localized("title")}`) and fetch with a `{ locale }` param; it returns the active locale's value, falling back to Spanish.

Every document type is wrapped with `withTranslationTab` (`schemaTypes/translationTab.tsx`, applied in `schemaTypes/index.ts`), which adds a "Falta traducir al Wanka limay" field group containing every translatable field (including arrays/objects that hold one) and a form input that, on that tab, shows only fields with Spanish text but no Wanka limay. The list is frozen when the tab opens so fields don't disappear while the translator types. New translatable fields join the tab automatically.

### Routing & navigation
App Router pages live under `sitio/src/app/[locale]/`: `(home)/page.tsx` (home; in a route group so its `loading.tsx` applies to the home page only), `noticias/`, `exhibiciones/`, `recursos/`, `visitar/`, plus the locale-aware `layout.tsx`. The nav menu is hand-maintained as a `menuItems` array built from translations in `sitio/src/app/[locale]/layout.tsx` and passed into `Header` (`sitio/src/components/header.tsx`) — adding a route means updating both the new page directory, this array, and the message files (see Internationalization below).

### Internationalization
Locale routing is handled by **next-intl**, configured in `sitio/src/i18n/routing.ts` (`locales: ["es", "wl", "en"]`, `defaultLocale: "es"`, `localePrefix: "as-needed"` — this is what keeps Spanish unprefixed while the others live under `/wl` and `/en`). Locale routing/redirection happens in `sitio/src/proxy.ts`. Browser-language detection is turned off (`localeDetection: false`), so unprefixed URLs are always Spanish: the `NEXT_LOCALE` cookie it relies on is blocked inside the Studio's cross-site Presentation iframe, which made Spanish unselectable there (Next.js 16 renamed `middleware.ts` to `proxy.ts` — don't reintroduce a `middleware.ts` file, it won't run). `next.config.ts` is wrapped with `createNextIntlPlugin()` so the framework picks up `sitio/src/i18n/request.ts`.

- **UI strings**: live in `sitio/src/messages/es.json`, `en.json` and `wl.json`, same key structure in all three. Most `wl.json` values are `"TODO: ..."` placeholders awaiting a hand translation — replace them in place, don't restructure the keys without also updating every `getTranslations`/`useTranslations` call site that references them. Editable content does not belong here (see "What lives in Sanity vs. message files").
- **Server components** read strings via `getTranslations(namespace)` (async); **client components** (`header.tsx`, `language-switcher.tsx`) use `useTranslations(namespace)` via `NextIntlClientProvider`, which wraps both `<Header>` and `{children}` in the root layout.
- **Navigation**: always import `Link`/`usePathname`/`useRouter` from `sitio/src/i18n/navigation.ts`, never from `next/link`/`next/navigation` directly — the wrapped versions auto-prefix hrefs with the active locale and strip the locale segment when reading the current path (this is what makes `header.tsx`'s active-link check work unchanged across both locales).
- **Language switcher**: `sitio/src/components/language-switcher.tsx`, rendered inside `Header`, swaps locale while preserving the current path.
- **Sanity content translation**: see the field-level fallback pattern described above.

### Types
There is no per-component `.d.ts` convention yet — all custom prop types are ambient global interfaces declared in `sitio/src/types/globals.d.ts` (e.g. `HeaderProps`, `MenuItem`) and consumed directly in components with no import (see `header.tsx`). The `@/*` path alias resolves to the `sitio/` project root (`tsconfig.json`). The Studio follows the same convention in `studio-casona-museo-sitio-web/types/globals.d.ts`.

### Styling
UI is built with `react-bootstrap` components and Bootstrap utility classes, not Tailwind, despite Tailwind being present in the toolchain. `sitio/src/app/globals.scss` imports Bootstrap's SCSS source and overrides its theme color variables (`$primary`, `$secondary`, `$light`, `$dark`, etc.) plus adds a custom `primary2` theme color merged into `$theme-colors` — this is where brand colors are defined, not as CSS custom properties. The Tailwind import and `@theme inline`/`--background`/`--foreground` block are leftover create-next-app scaffolding, only used for the light/dark background/foreground CSS variables.

Headers on information pages are always h5, and text is always div. Never use larger headers except for the main site title. Always left-align text, never center it. Use Bootstrap utility classes for spacing, alignment, and typography rather than custom CSS.

Text is never bold (no `fw-bold`, `<strong>`, or `<b>`). Headers are always uppercase. Text must always contrast with its background: dark text on a light background, or light text on a dark background.
