# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This is the website for Casona Museo Catalina Huanca (Junín, Perú). It is a two-package repo, developed independently:

- `sitio/` — public-facing Next.js site (App Router, TypeScript). This is the main deliverable.
- `studio-casona-museo-sitio-web/` — Sanity Studio, the CMS used to author content (news posts, exhibitions, educational materials) that `sitio` reads.

The two packages have separate `package.json`/`node_modules` and are run as separate dev servers; there is no shared build tooling or workspace config tying them together.

The site is localized: Spanish is the default/primary language (unprefixed URLs, e.g. `/noticias`), English is a secondary, partially-translated overlay (prefixed under `/en`, e.g. `/en/noticias`) that falls back to Spanish wherever a translation hasn't been filled in yet. The codebase itself is written in English, with variable names, comments, and documentation in English.

## Commands

### sitio (Next.js site)
Run from `sitio/`:
- `npm install` — install deps
- `npm run dev` — start dev server (default `next dev`, http://localhost:3000)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint (flat config, `eslint-config-next` core-web-vitals + typescript rules)

There is no test script/framework configured in this package.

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
The Sanity Studio schema is the source of truth for content shape. Content types live in `studio-casona-museo-sitio-web/schemaTypes/` (`noticia.ts`, `exhibition.ts`, `educationalMaterial.ts`) and are aggregated in `schemaTypes/index.ts`, registered in `sanity.config.ts` (project `wonimoi5`, dataset `production`).

`sitio` fetches content directly from Sanity's API using `next-sanity`, with **no shared types or codegen between the two packages** — page components hand-write GROQ queries and consume the results as loosely-typed `SanityDocument[]`. When a schema field is added/renamed in the Studio, the corresponding query/page in `sitio` must be updated manually. See `sitio/src/app/[locale]/noticias/page.tsx` for the current reference pattern:
- Sanity client + image URL builder: `sitio/src/sanity/client.ts` (reads `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET` from `sitio/.env.local`).
- Query defined inline per-page with `defineQuery` (e.g. `*[_type == "noticia" && defined(title)] | order(publishedAt desc){...}`), fetched via `client.fetch(...)` in an async Server Component, with `{ next: { revalidate: 30 } }` for ISR.
- Portable Text fields (`description`/`body`/`content` in the schemas) are rendered with `<PortableText value={...} />`.
- Sanity images are resolved through `urlFor(...)` and rendered via `next/image`.

The `noticia` type is a news/blog post that can optionally announce an event: `publishedAt` (required, defaults to now) is the post date, and `eventDate` (optional) is set only when the post is about an event. `noticias/page.tsx` shows news and events together in a single feed sorted by `publishedAt` and grouped by month; event posts get an "Evento" badge and show their event date instead of the publish date. The old `/eventos` URLs redirect to `/noticias` via `redirects()` in `sitio/next.config.ts`.

Of the route pages, only `noticias` is wired up to Sanity end-to-end; `exhibiciones`, `recursos`, and `visitar` are static placeholder stubs pending the same treatment (there's a corresponding `exhibition` schema already defined in the Studio, unused so far by any page).

Translatable Sanity fields follow a sibling-field pattern, not separate documents per language: each translatable field (`title`, `description`/`body`/`content`) has an optional English counterpart suffixed `En` (`titleEn`, `descriptionEn`, `bodyEn`, `contentEn`), grouped in the Studio under a collapsed "English translation" fieldset. The Spanish field is always required and is the source of truth; the `En` field is optional and only used when non-empty. When consuming these fields in `sitio`, use `pickLocalized(locale, base, translated)` from `sitio/src/sanity/localized.ts` rather than reading the `En` field directly, so the Spanish-fallback rule stays consistent across pages (see `noticias/page.tsx` for the reference usage, including fetching both `title`/`titleEn` in the GROQ query).

### Routing & navigation
App Router pages live under `sitio/src/app/[locale]/`: `page.tsx` (home), `noticias/`, `exhibiciones/`, `recursos/`, `visitar/`, plus the locale-aware `layout.tsx`. The nav menu is hand-maintained as a `menuItems` array built from translations in `sitio/src/app/[locale]/layout.tsx` and passed into `Header` (`sitio/src/components/header.tsx`) — adding a route means updating both the new page directory, this array, and the message files (see Internationalization below).

### Internationalization
Locale routing is handled by **next-intl**, configured in `sitio/src/i18n/routing.ts` (`locales: ["es", "en"]`, `defaultLocale: "es"`, `localePrefix: "as-needed"` — this is what keeps Spanish unprefixed while English lives under `/en`). Locale detection/redirection happens in `sitio/src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts` — don't reintroduce a `middleware.ts` file, it won't run). `next.config.ts` is wrapped with `createNextIntlPlugin()` so the framework picks up `sitio/src/i18n/request.ts`.

- **UI strings**: live in `sitio/src/messages/es.json` and `en.json`, same key structure in both. The `en.json` values are largely `"TODO: translate — ..."` placeholders (infrastructure was built ahead of the actual English copy) — replace them in place, don't restructure the keys without also updating every `getTranslations`/`useTranslations` call site that references them.
- **Server components** read strings via `getTranslations(namespace)` (async); **client components** (`header.tsx`, `language-switcher.tsx`) use `useTranslations(namespace)` via `NextIntlClientProvider`, which wraps both `<Header>` and `{children}` in the root layout.
- **Navigation**: always import `Link`/`usePathname`/`useRouter` from `sitio/src/i18n/navigation.ts`, never from `next/link`/`next/navigation` directly — the wrapped versions auto-prefix hrefs with the active locale and strip the locale segment when reading the current path (this is what makes `header.tsx`'s active-link check work unchanged across both locales).
- **Language switcher**: `sitio/src/components/language-switcher.tsx`, rendered inside `Header`, swaps locale while preserving the current path.
- **Sanity content translation**: see the field-level fallback pattern described above.

### Types
There is no per-component `.d.ts` convention yet — all custom prop types are ambient global interfaces declared in `sitio/src/types/globals.d.ts` (e.g. `HeaderProps`, `MenuItem`) and consumed directly in components with no import (see `header.tsx`). The `@/*` path alias resolves to the `sitio/` project root (`tsconfig.json`).

### Styling
UI is built with `react-bootstrap` components and Bootstrap utility classes, not Tailwind, despite Tailwind being present in the toolchain. `sitio/src/app/globals.scss` imports Bootstrap's SCSS source and overrides its theme color variables (`$primary`, `$secondary`, `$light`, `$dark`, etc.) plus adds a custom `primary2` theme color merged into `$theme-colors` — this is where brand colors are defined, not as CSS custom properties. The Tailwind import and `@theme inline`/`--background`/`--foreground` block are leftover create-next-app scaffolding, only used for the light/dark background/foreground CSS variables.

Headers on information pages are always h5, and text is always div. Never use larger headers except for the main site title. Always left-align text, never center it. Use Bootstrap utility classes for spacing, alignment, and typography rather than custom CSS.

Text is never bold (no `fw-bold`, `<strong>`, or `<b>`). Headers are always uppercase. Text must always contrast with its background: dark text on a light background, or light text on a dark background.
