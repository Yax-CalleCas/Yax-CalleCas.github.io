# Validación

Última actualización: 30 de noviembre de 2026.

## Estado

| Hito | Estado |
| --- | --- |
| Contenido | Personalizado con los datos de Yaxon Paul Calle Castillo (datos de `CV_Yaxon_Paul_Calle_Castillo_ATS.docx`). |
| Build | Astro con Node 22: cuatro rutas (`/`, `/en/`, `/cv/`, `/en/cv/`) y dos PDF A4 de una página. |
| HTML | `html-validate:recommended` sobre las cuatro rutas. |
| Enlaces | lychee en modo offline para archivos y anclas, y enlaces externos con reintentos. |
| Lighthouse | Umbral bloqueante de 90 en rendimiento, accesibilidad, buenas prácticas y SEO (perfil móvil, tres mediciones por ruta). |
| Publicación | GitHub Pages desde `main` con `actions/deploy-pages`. |

## Contenido

- El portafolio y el CV salen de `data/cv.es.json` y `data/cv.en.json`; ambos deben tener la misma estructura (el build falla si no).
- Los nombres de tecnologías y certificaciones son idénticos en ES/EN para que las listas coincidan.
- Los proyectos son personales y académicos; no hay páginas de caso de estudio ni diagramas de cliente.
- El CV en PDF se genera desde `/cv/` y `/en/cv/` con Playwright y debe ocupar una página A4.

## Alcance y pendientes

- Las pruebas locales se realizaron con Chromium; no se afirma cobertura de Safari o Firefox.
- Las pruebas funcionales no certifican compatibilidad con todos los sistemas ATS; el CV usa HTML de una columna sin tablas y PDF etiquetado.
- LinkedIn y WhatsApp están excluidos del verificador automático por sus bloqueos a bots y requieren comprobación manual.

## Evidencia visual

Las capturas de revisión se guardan localmente en `.lighthouseci/`, fuera de la carpeta publicada. No se versionan.
