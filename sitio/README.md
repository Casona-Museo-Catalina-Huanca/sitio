# Diseño - *Design*

El sitio web público de la Casona Museo Catalina Huanca, hecho con Next.js (App Router y TypeScript) y estilizado con React Bootstrap. Todo el contenido que el museo puede cambiar viene de Sanity. El sitio está disponible en español, inglés y wanka limay.

*The public website of the Casona Museo Catalina Huanca, built with Next.js (App Router and TypeScript) and styled with React Bootstrap. All content the museum can change comes from Sanity. The site is available in Spanish, English and Wanka limay.*

# Estructura - *Structure*

- `src/app/[locale]/` — las páginas. El español no tiene prefijo; el inglés está bajo `/en` y el wanka limay bajo `/wl`. *The pages. Spanish has no prefix; English is under `/en` and Wanka limay under `/wl`.*
- `src/components/` — los componentes compartidos. *Shared components.*
- `src/messages/` — el texto de la interfaz en los tres idiomas (`es.json`, `en.json`, `wl.json`). *Interface text in all three languages.*
- `src/sanity/` — el cliente de Sanity y las consultas. *The Sanity client and queries.*
- `src/i18n/` — la configuración de los idiomas con next-intl. *Language configuration with next-intl.*
- `src/types/` — los tipos de TypeScript. *TypeScript types.*

# Comandos - *Commands*

```bash
npm install
npm run dev       # localhost:3000
npm run build
npm run lint
npm run preview   # localhost:8787
```

# Publicación - *Deployment*

El sitio se publica en Cloudflare Workers con `@opennextjs/cloudflare`. Cloudflare lo construye y publica automáticamente con cada push a `main`.

*The site is hosted on Cloudflare Workers with `@opennextjs/cloudflare`. Cloudflare builds and deploys it automatically on every push to `main`.*

## Dependencias - *Dependencies*

Cloudflare instala los paquetes con `npm ci` y npm 10.9.2. Después de agregar o actualizar dependencias, regenera el lockfile con la misma versión:

*Cloudflare installs packages with `npm ci` and npm 10.9.2. After adding or upgrading dependencies, regenerate the lockfile with the same version:*

```bash
npx npm@10.9.2 install
```

- `overrides` fija el esbuild de wrangler en 0.28.2 hasta que wrangler, el CLI de Sanity y OpenNext usen la misma versión. *`overrides` pins wrangler's esbuild to 0.28.2 until wrangler, Sanity's CLI and OpenNext agree on one version.*
- `overrides` fija `@swc/core` en 1.16.2, porque las versiones más nuevas no compilan en Cloudflare. *`overrides` pins `@swc/core` to 1.16.2, because newer versions fail to build on Cloudflare.*
