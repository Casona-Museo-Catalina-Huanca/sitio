# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This is the website for Casona Museo Catalina Huanca (Junín, Perú). It is a two-package repo, developed independently:

- `sitio/` — public-facing Next.js site (App Router, TypeScript). This is the main deliverable.
- `studio-casona-museo-sitio-web/` — Sanity Studio, the CMS used to author content (events, exhibitions, educational materials) that `sitio` reads.

The two packages have separate `package.json`/`node_modules` and are run as separate dev servers; there is no shared build tooling or workspace config tying them together.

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
The Sanity Studio schema is the source of truth for content shape. Content types live in `studio-casona-museo-sitio-web/schemaTypes/` (`event.ts`, `exhibition.ts`, `educationalMaterial.ts`) and are aggregated in `schemaTypes/index.ts`, registered in `sanity.config.ts` (project `wonimoi5`, dataset `production`).

`sitio` fetches content directly from Sanity's API using `next-sanity`, with **no shared types or codegen between the two packages** — page components hand-write GROQ queries and consume the results as loosely-typed `SanityDocument[]`. When a schema field is added/renamed in the Studio, the corresponding query/page in `sitio` must be updated manually. See `sitio/src/app/eventos/page.tsx` for the current reference pattern:
- Sanity client + image URL builder: `sitio/src/sanity/client.ts` (reads `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET` from `sitio/.env.local`).
- Query defined inline per-page with `defineQuery` (e.g. `*[_type == "event" && defined(title)] | order(date desc){...}`), fetched via `client.fetch(...)` in an async Server Component, with `{ next: { revalidate: 30 } }` for ISR.
- Portable Text fields (`description`/`body`/`content` in the schemas) are rendered with `<PortableText value={...} />`.
- Sanity images are resolved through `urlFor(...)` and rendered via `next/image`.

Of the route pages, only `eventos` is wired up to Sanity end-to-end; `exhibiciones`, `recursos`, and `visitar` are static placeholder stubs pending the same treatment (there's a corresponding `exhibition` schema already defined in the Studio, unused so far by any page).

### Routing & navigation
App Router pages under `sitio/src/app/`: `page.tsx` (home), `eventos/`, `exhibiciones/`, `recursos/`, `visitar/`. The nav menu is hand-maintained as a `menuItems` array in `sitio/src/app/layout.tsx` and passed into `Header` (`sitio/src/components/header.tsx`) — adding a route means updating both the new page directory and this array.

### Types
There is no per-component `.d.ts` convention yet — all custom prop types are ambient global interfaces declared in `sitio/src/types/globals.d.ts` (e.g. `HeaderProps`, `MenuItem`) and consumed directly in components with no import (see `header.tsx`). The `@/*` path alias resolves to the `sitio/` project root (`tsconfig.json`).

### Styling
UI is built with `react-bootstrap` components and Bootstrap utility classes, not Tailwind, despite Tailwind being present in the toolchain. `sitio/src/app/globals.scss` imports Bootstrap's SCSS source and overrides its theme color variables (`$primary`, `$secondary`, `$light`, `$dark`, etc.) plus adds a custom `primary2` theme color merged into `$theme-colors` — this is where brand colors are defined, not as CSS custom properties. The Tailwind import and `@theme inline`/`--background`/`--foreground` block are leftover create-next-app scaffolding, only used for the light/dark background/foreground CSS variables.
