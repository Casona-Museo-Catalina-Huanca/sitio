# CLAUDE.md

Website for Casona Museo Catalina Huanca (Junín, Perú). Two independent packages with separate `package.json`/`node_modules` and dev servers:

- `sitio/` — public Next.js site (App Router, TypeScript), hosted on Cloudflare Workers via `@opennextjs/cloudflare`.
- `studio-casona-museo-sitio-web/` — Sanity Studio (project `wonimoi5`, dataset `production`) where the client edits content.

Code, comments and docs are in English. Text the client sees in the Studio is in simple Spanish, using usted.

## Commands

`sitio/`: `npm run dev` (localhost:3000), `npm run build`, `npm run lint`, `npm run preview` (OpenNext Worker on localhost:8787), `npm run deploy` (normally done by Cloudflare's Git build on push to `main`).

`studio-casona-museo-sitio-web/`: `npm run dev` (localhost:3333), `npm run build`, `npm run deploy`. Format with its Prettier config.

Neither package has tests.

### Dependency rules (sitio)
- After adding or upgrading dependencies, regenerate the lockfile with `npx npm@10.9.2 install`. Why: Cloudflare runs `npm ci` with npm 10.9.2, and npm 11 leaves platform-specific optional packages out of the lockfile (`Missing: ... from lock file`).
- The `overrides` pin of wrangler's esbuild to 0.28.2 stays until wrangler, Sanity's CLI and OpenNext agree on one esbuild. Why: npm hoists only one esbuild binary, so wrangler's install fails with `Expected "x" but got "y"`.
- The `overrides` pin of `@swc/core` to 1.16.2 stays until a newer SWC is shown to build on Cloudflare. Why: from 1.16.12 SWC unpacks its binary into a cache folder that Cloudflare's build machines fail to validate (`ERR_SWC_NATIVE_CACHE`), so `next.config.ts` can't load.

## Page structure

Pages live in `sitio/src/app/[locale]/`. Spanish is unprefixed; English is under `/en`, Wanka limay under `/wl`.

| Route | File | Sanity documents |
| --- | --- | --- |
| `/` | `(home)/page.tsx` (+ `loading.tsx`) | `homePage` |
| `/exhibiciones` | `exhibiciones/page.tsx` | `exhibition`, `artifact` |
| `/exhibiciones/[slug]` | `exhibiciones/[slug]/page.tsx` | `exhibition`, `artifact` |
| `/recursos` | `recursos/page.tsx` | `resourcesPage`, `workshop`, `educationalMaterial` |
| `/noticias` | `noticias/page.tsx` | `noticia` |
| `/visitar` | `visitar/page.tsx` | `visitPage` |

`layout.tsx` holds the header, footer (reads `visitPage`) and metadata (reads `siteSettings`). `/eventos` redirects to `/noticias` in `next.config.ts`.

Adding a page means updating: the page directory, `menuItems` in `layout.tsx`, all three message files, and `presentation/resolve.ts` in the Studio.

## Rules

### Content
- Anything the client might want to change lives in Sanity. Message files (`sitio/src/messages/{es,en,wl}.json`, same keys in all three) hold only interface text tied to code. `wl.json` values are hand-written; `"TODO: ..."` marks one still to translate.
- The Studio schema (`schemaTypes/`) is the source of truth. There are no shared types: when a field changes, update the hand-written GROQ query and the type in `sitio/src/types/globals.d.ts`.
- Fetch page content with `sanityFetch` from `sitio/src/sanity/live.ts`, never `client.fetch` (it bypasses draft mode and live updates). Cast results to a type in `globals.d.ts`.
- Translatable fields are `internationalizedArray*` types. Resolve them in GROQ with `localized(field)` and pass a `{ locale }` param. Required ones use `Rule.custom(requireSpanish)`; Studio previews use `spanishValue(...)`.
- Filter weak references before dereferencing: `artifacts[defined(@->title[language == "es"][0].value)]->{...}`. A filter after `artifacts[]->` leaves nulls.
- Exhibition URLs are the slugified Spanish title. `slugify` in `sitio/src/sanity/exhibitions.ts` and `presentation/resolve.ts` must stay identical.
- In draft mode strings carry stega markers: wrap any Sanity string used in a comparison, lookup key or built URL in `stegaClean(...)`, and fetch anything that ends up in `<head>` with `stega: false`.
- Pages must render sensibly when a singleton doesn't exist yet.

### Studio
- Singletons have `_id` equal to their type name and are listed in `SINGLETON_TYPES` (`schemaTypes/index.ts`).
- New singletons and collections must be added by hand to `structure.ts`. Import icons individually (`import {UploadIcon} from '@sanity/icons/Upload'`).
- Update the usage manual (`manual.tsx`) when the structure or fields change.
- Workshop categories must match in three places: the Studio's `category` list, `WORKSHOP_CATEGORY_COLORS` in `recursos/page.tsx`, and `RecursosPage.workshop.categories` in the message files.
- The "Saltar a" box is `JumpLinks` (`sitio/src/components/jump-links.tsx`), used on Recursos, Exhibiciones and exhibition pages. Recursos links come from `JUMP_SECTIONS` in `recursos/page.tsx`; a new section needs an id, an entry there and a `jumpLinks` label.

### Routing & i18n
- next-intl: config in `sitio/src/i18n/`, routing in `sitio/src/proxy.ts`. Don't add a `middleware.ts`; Next.js 16 ignores it.
- `localeDetection` stays off. Why: the `NEXT_LOCALE` cookie is blocked in the Studio's cross-site Presentation iframe, which made Spanish unselectable there.
- Import `Link`/`usePathname` from `sitio/src/i18n/navigation.ts`, never from `next/link`/`next/navigation`.
- Server components use `getTranslations`; client components use `useTranslations`.

### Types
- Custom types are ambient interfaces in `sitio/src/types/globals.d.ts` and `studio-casona-museo-sitio-web/types/globals.d.ts`, used without imports. Reference package types with `import("...")`.

### Styling
- Use `react-bootstrap` and Bootstrap utility classes only. Brand colors are Bootstrap SCSS variables in `sitio/src/app/globals.scss`.
- Headers on information pages are `h5`; only the main site title and the exhibition page's centered title (`h2` with the `h1` class) are larger. Section headings use `SectionHeading` and subsection headings `SubsectionHeading` (`sitio/src/components/headings.tsx`).
- Headers and titles are uppercased with the `text-uppercase` class; message strings stay in normal case.
- Text is a `div`, left-aligned, never centered, never bold (no `fw-bold`, `<strong>`, `<b>`).
- Text always contrasts with its background.
