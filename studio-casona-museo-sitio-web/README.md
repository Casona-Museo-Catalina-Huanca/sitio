# Propósito - *Purpose*

El sistema de manejar contenido (CMS) de la Casona Museo Catalina Huanca, hecho con Sanity Studio. Aquí el museo edita las exhibiciones, noticias, recursos y demás contenido del sitio web, y ve los cambios en vivo antes de publicarlos.

*The Content Management System (CMS) of the Casona Museo Catalina Huanca, built with Sanity Studio. Here the museum edits the exhibitions, news, resources and other website content, and previews changes live before publishing them.*

# Estructura - *Structure*

- `schemaTypes/` — los tipos de documentos y campos. *Document types and fields.*
- `structure.ts` — el menú del Studio. *The Studio menu.*
- `presentation/` — la vista previa en vivo del sitio web. *The live website preview.*
- `manual.tsx` — el manual de uso para el museo. *The usage manual for the museum.*

# Esquema - *Schema*

Los campos que se muestran al público son traducibles (`internationalizedArray*`), con el español obligatorio. Las páginas fijas (`siteSettings`, `homePage`, `visitPage`, `resourcesPage`) son documentos únicos.

*Public-facing fields are translatable (`internationalizedArray*`), with Spanish required. The fixed pages (`siteSettings`, `homePage`, `visitPage`, `resourcesPage`) are singleton documents.*

## Exhibiciones - *Exhibitions*

- `exhibition` — una exhibición con nombre, descripción, foto de portada, artefactos, secciones opcionales y un PDF opcional sobre la obra. Su URL es el nombre en español. *An exhibition with a name, description, cover photo, artifacts, optional sections and an optional PDF about the work. Its URL is the Spanish name.*
- `artifact` — un artefacto con fotos, descripción, audio opcional y las secciones de exhibición donde aparece. Puede ocultar su nombre en el sitio. *An artifact with photos, description, optional audio and the exhibition sections it appears in. It can hide its name on the site.*

## Recursos - *Resources*

- `workshop` — un taller con tema, duración, público, mediación, actividad y resultado. *A workshop with a topic, duration, audience, mediation, activity and result.*
- `educationalMaterial` — un recurso educativo con descripción, archivos para descargar y nivel educativo (inicial, primaria o secundaria). *An educational resource with a description, downloadable files and education level (preschool, primary or secondary).*

## Noticias - *News*

- `noticia` — una noticia con título, fecha de publicación, fecha del evento opcional, imagen y descripción con formato. *A news item with a title, publication date, optional event date, image and formatted description.*

# Comandos - *Commands*

```bash
npm install
npm run dev      # localhost:3333
npm run build
npm run deploy
```
