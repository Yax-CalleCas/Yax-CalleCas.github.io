# Logos de la franja de tecnologías

Todos son isotipos cuadrados del mismo tamaño (el build rechaza logotipos anchos). Los logos se sirven desde el propio sitio (`public/assets/logos/`, sin CDN). La lista y la validación están en `data/franja.json` y `src/lib/techchips.ts`. El build falla si falta un archivo, un glifo o la fuente/licencia de algún ítem.

| Tecnología | Recurso | Fuente | Licencia / condiciones |
|---|---|---|---|
| PostgreSQL | `postgresql.svg` | Devicon 2.18.0, `original` | MIT |
| Git | `git.svg` | Devicon 2.18.0, `original` | MIT |
| Java | glifo `code` del sprite | Glifo propio | Propio |
| Spring Boot, Spring Security | glifos `api` y `shield` | Glifos propios en el verde de Spring | Propios |
| Angular, React | glifo `code` | Glifo propio; el nombre del producto va al lado | Propio |
| Kotlin, Android | glifo `phone` | Glifo propio | Propio |
| GitHub | glifo `github` | Glifo propio (isotipo de GitHub en el sprite) | Propio |

Los logos de Devicon están bajo licencia MIT: Copyright (c) 2015 konpa, incluida en
https://github.com/devicons/devicon/blob/v2.18.0/LICENSE. Las marcas siguen
perteneciendo a sus dueños.

## Criterio de marcas

No se usan logos oficiales de marcas cuyas condiciones no cubran este uso (por ejemplo, los íconos de Microsoft o el logotipo de texto de Odoo). En esos casos se emplea un glifo genérico propio y el nombre del producto escrito al lado. Si incorporas un logo oficial nuevo, agrega su archivo a `public/assets/logos/`, declara `fuente` y `licencia` en `data/franja.json` y documenta aquí las condiciones.
