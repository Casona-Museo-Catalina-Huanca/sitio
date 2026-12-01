# Propósito - *Purpose*

Este proyecto se desarrolló por Rachel Wilson por parte de la Casona Museo Catalina Huanca, situada en Pilcomayo, Huancayo, Junín. La Casona Museo Catalina Huanca es un espacio de encuentro, aprendizaje y revaloración de la identidad cultural wanka, que conecta el patrimonio arqueológico con las tradiciones, los saberes ancestrales y las expresiones artísticas del Valle del Mantaro. Este sitio web les ayuda a difundir su mensaje, ofrecer al pueblo y la comunidad recursos educativos de forma gratis, y dar más visibilidad al Museo Catalina Huanca. Todas las exhibiciones en línea son disponsibles en español e inglés. Las fotos y descripciones de todas las exhibiciones son cortesía de Rowan Glass.

*This project was developed by Rachel Wilson on behalf of the Casona Museo Catalina Huanca, located in Pilcomayo, Huancayo, Junín. The Casona Museo Catalina Huanca is a space for meeting, learning and revaluing the Wanka cultural identity, connecting the archaeological heritage with the traditions, ancestral knowledge and artistic expressions of the Mantaro Valley. This website helps the museum share its message, provide free educational resources to the public and the local community, and increase the visibility of the Catalina Huanca Museum. All online exhibitions are available in both Spanish and English. The photographs and descriptions for all the exhibitions are courtesy of Rowan Glass.*

# Arquitectura - *Architecture*

Hay tres componentes:

1. el sitio con Next.js
2. el CMS con Sanity y para servir las imágenes
3. Cloudflare como servidor

*There are three components:*

1. *the website with Next.js*
2. *the CMS with Sanity and for serving images*
3. *Cloudflare for hosting*

# /sitio
Este es el principal repositorio del sitio web para la Casona Museo Catalina Huanca en Junín, Perú. Entra a `./sitio` para ver el código.

*This is the main repository of the website for the Casona Museo Catalina Huanca in Junín, Perú. Enter the `./sitio` folder to see the code.*

## Ejecución del sitio web localmente
Primero asegúrate de tener Node.js y npm instalados.

*First make sure you have Node.js and npm installed.*

Para ejecutar el sitio web localmente: 

*To run the website locally:*

```bash
cd sitio
npm install
npm run dev
```

## /studio-casona-museo-sitio-web

Este es el sistema de manejar contenido (CMS) implementado con Sanity.
*This is the Content Management System (CMS) built with Sanity.*

Para iniciar el CMS localmente:
*To start the CMS locally:*

```bash
cd studio-casona-museo-sitio-web
npm run dev
```
