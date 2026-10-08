# sitio
Este es el principal repositorio del sitio web para la Casona Museo Catalina Huanca en Junín, Perú. Entra a `./sitio` para ver el código.

This is the main repository of the website for the Casona Museo Catalina Huanca in Junín, Perú. Enter the `./sitio` folder to see the code.

## Ejecución del sitio web localmente
Para ejecutar el sitio web localmente, primero asegúrate de tener Node.js y npm instalados. Luego, navega al directorio del proyecto y ejecuta los siguientes comandos:
To run the website locally, first make sure you have Node.js and npm installed. Then, navigate to the project directory and run the following commands: 

```bash
cd sitio
npm install
npm run dev
```

## Agregar o actualizar dependencias
Después de agregar o actualizar paquetes en `sitio`, regenera el lockfile con npm 10.9.2 antes de hacer push.
After adding or upgrading packages in `sitio`, regenerate the lockfile with npm 10.9.2 before pushing.

**Por qué:** Cloudflare instala las dependencias con `npm ci` usando npm 10.9.2. npm 11 omite del `package-lock.json` algunos paquetes específicos de cada plataforma (por ejemplo `@rolldown/binding-linux-x64-gnu`), y `npm ci` en Cloudflare falla con errores `Missing: ... from lock file`.
**Why:** Cloudflare installs dependencies with `npm ci` using npm 10.9.2. npm 11 leaves some platform-specific packages (e.g. `@rolldown/binding-linux-x64-gnu`) out of `package-lock.json`, so `npm ci` on Cloudflare fails with `Missing: ... from lock file` errors.

```bash
cd sitio
npx npm@10.9.2 install
```

## CMS con Sanity

Para iniciar el CMS localmente:
To start the CMS locally:

```bash
cd studio-casona-museo-sitio-web
npm run dev
```
