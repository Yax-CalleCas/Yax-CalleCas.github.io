# Portafolio — Yaxon Paul Calle Castillo

Portafolio estático de desarrollo de software, en español/inglés, con tema claro/oscuro y CV generado desde los mismos datos que la web.

```
data/cv.es.json, cv.en.json   contenido del portafolio y CV
data/visits.json             tráfico del repositorio (lo actualiza el workflow)
src/components/              secciones, gráfico de barras y páginas de proyecto
src/i18n/                    textos de interfaz y del diagrama por idioma
src/lib/                     validación (zod) y chips de tecnología
src/pages/                   /, /en/, /cv/, /en/cv/, /proyectos/<id>/, /en/projects/<id>/
public/                      estilos, JS, fuentes e imágenes
scripts/generate-pdfs.mjs    generación de PDF A4
scripts/update-visits.mjs    visitas del repositorio desde la API de GitHub
.github/workflows/pages.yml  controles de calidad y publicación
```

## Arquitectura

```mermaid
flowchart LR
  CV[JSON ES/EN] --> Astro[Astro]
  Astro --> HTML[HTML estático ES/EN]
  HTML --> PDF[Playwright: PDF A4 ES/EN]
  HTML --> Pages[GitHub Pages]
  PDF --> Pages
  Pages --> Browser[Navegador]
```

## Ver en local

```bash
npm ci
npx playwright install chromium
npm run dev
```

Requiere **Node.js 22** (22.23.4 o posterior, el mínimo de Astro 7), la misma versión que usa Actions. El archivo `.nvmrc` la declara.

## Generar web y CV

Edita los JSON de `data/`. El build valida su esquema y paridad estructural por idioma; Astro genera el contenido como HTML estático. Playwright imprime las páginas del CV para producir ambos PDF.

```sh
npm run build:all
npm run preview
```

Usa `build:all` para publicar: `build` por sí solo no genera PDF. Los resultados están en `dist/`; los PDF en `dist/assets/`. Estos archivos generados no se versionan.

## Contenido del portafolio

- **`persona`**: nombre, título, stack, frases del hero y ubicación.
- **`contacto`**: email, teléfono, WhatsApp, LinkedIn y GitHub.
- **`perfil`** y **`ficha`**: texto de "Sobre mí" y datos breves.
- **`proyectos`**: proyectos personales y académicos. Cada uno indica `estado` (`personal` o `academico`), `tipo`, descripción, `logros` técnicos (los puntos que se muestran en la tarjeta), `nota`, `repo` opcional y `tecnologias`.
- **`experiencia`**: cargos con fechas `AAAA-MM`, logros y tecnologías. Un cargo sin `fin` es el actual.
- **`tecnologias`**, **`competencias`**, **`educacion`**, **`formacion`** e **`idiomas`**: secciones de la portada.
- **`cvDoc`**: texto del CV de una página (`/cv/` y PDF). Sus fechas deben coincidir con `experiencia`.

Los nombres de tecnologías y de certificaciones deben ser **idénticos en ES/EN**: el build compara la estructura de ambos idiomas y falla si no coinciden.

## Franja de tecnologías y chips

`data/franja.json` define la franja bajo el hero. El build falla si un nombre no está en `tecnologias` de `cv.es.json`, si un logo no existe en `public/assets/logos/` o si un glifo no existe en el sprite. Los logos deben ser isotipos cuadrados.

Los chips de experiencia y proyectos se resuelven en este orden: logo de la franja, glifo de la franja, ícono del CV. Una tecnología sin ícono hace fallar el build (nunca se muestra un ícono roto).

## Páginas de proyecto

Cada proyecto con el campo `caso` genera `/proyectos/<id>/` y `/en/projects/<id>/` con:

- **Cómo funciona**: el flujo del negocio (no el stack) en pasos numerados.
- **Problema → Solución**: la decisión que resolvió el problema.
- **Decisiones técnicas**: por qué se eligió cada cosa, en una lista de definiciones.
- **Mi trabajo**: los logros de la tarjeta.
- **Panel ilustrativo** (`panel`): tres cifras y una serie diaria. Son **datos de ejemplo** y así se declara en la página.

La tarjeta de la portada enlaza a esa página; si el proyecto no tiene `caso`, enlaza a `repo`.

## Panel de visitas

El sitio mide visitas reales con **GoatCounter** (sin cookies, sin datos personales). Hay dos piezas:

1. **Contador en el navegador**: `src/lib/analytics.ts` inyecta el script de GoatCounter solo si existe `PUBLIC_GOATCOUNTER_CODE` y no es desarrollo. No cuenta el CV en PDF.
2. **Panel**: `scripts/update-visits.mjs` pide a la API de GoatCounter los totales y la serie diaria, y los guarda en `data/visits.json`. El build solo lee ese archivo.

Configuración (una vez):

1. Crea una cuenta en [goatcounter.com](https://www.goatcounter.com) y anota tu código (`https://<codigo>.goatcounter.com`).
2. En **Settings → API**, genera un token con permiso de lectura.
3. En GitHub, **Settings → Secrets and variables → Actions**:
   - **Variable** `GOATCOUNTER_CODE` con tu código.
   - **Secret** `GOATCOUNTER_TOKEN` con el token.
4. Haz un push o ejecuta el workflow a mano. El panel se llena en la siguiente ejecución.

Sin esas credenciales el sitio funciona igual y el panel muestra su estado vacío; nunca cifras inventadas.

## CV de una página

La página `/cv/` y su PDF salen del bloque `cvDoc`: titular, perfil, experiencia, proyectos, educación, certificaciones y habilidades. Es un texto aparte del portafolio porque está redactado para caber en una hoja.

- zod comprueba que cada periodo de `cvDoc` coincida con un cargo de `experiencia`.
- Las fechas se escriben como `AAAA-MM` y se muestran como "Ago 2026 – Actualidad" o "Feb – Nov 2025" (EN: "Present").
- El PDF debe ocupar **una página A4** con letra de al menos **10 pt**. Si un cambio de texto lo pasa a dos páginas, reduce márgenes (`@page` en `public/css/cv.css`) o espaciado antes que la letra.

## CI/CD

```mermaid
flowchart LR
  A[Push o PR] --> B[Instalar dependencias]
  B --> C[Astro y PDF ES/EN]
  C --> D[HTML y enlaces]
  D --> E[Lighthouse]
  E --> F{main y controles correctos}
  F -->|Sí| G[Artefacto validado]
  G --> H[GitHub Pages]
```

El workflow valida cada push a `main`, los PR hacia `main` y ejecuciones manuales. Solo publica desde `main`, usando `actions/deploy-pages` y el mismo artefacto que pasó las comprobaciones.

- **HTML:** preset `html-validate:recommended`. Solo se exceptúan formato de elementos vacíos, espacios finales y longitud editorial del título.
- **Enlaces:** lychee revisa archivos internos y anclas en modo offline, y después enlaces externos con reintentos. LinkedIn y WhatsApp quedan excluidos por sus bloqueos a verificadores y requieren revisión manual.
- **Lighthouse CI:** tres mediciones de cada una de las cuatro páginas (portada y CV, en ES y EN), con el perfil móvil; mínimo **90** en rendimiento, accesibilidad, buenas prácticas y SEO.

Controles locales después de `build:all`:

```sh
npm run check:html
npm run check:lighthouse
```

Lighthouse necesita Chrome instalado; define `CHROME_PATH` si no lo encuentra automáticamente (sirve el Chromium de Playwright).

## Publicar en GitHub Pages

1. El repositorio debe llamarse **`Yax-CalleCas.github.io`** para servirse en la raíz (`https://yax-callecas.github.io/`). Si cambias de nombre, actualiza `site` en `astro.config.mjs`.
2. En **Settings → Pages → Source**, selecciona **GitHub Actions**.
3. Haz push a `main`: el workflow valida, genera los PDF y publica.
4. Revisa en producción `/`, `/en/`, `/cv/`, `/en/cv/` y ambas descargas.

## Dependencias de desarrollo

El sitio usa **Astro 7** y Node 22. `npm audit` no reporta vulnerabilidades. No uses `npm audit fix --force`: propone cambios de versión mayor sin control.
