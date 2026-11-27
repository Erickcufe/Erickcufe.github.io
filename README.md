# erickcufe.github.io

Sitio académico de Erick Cuevas-Fernández, hecho con [Quarto](https://quarto.org) y publicado con GitHub Pages desde la carpeta `docs/` de la rama `master`.

## Mapa del sitio

| Página | Archivo fuente | URL |
|---|---|---|
| Inicio | `index.qmd` | `/` |
| Sobre mí | `about.qmd` | `/about.html` |
| Investigación | `research.qmd` | `/research.html` |
| Publicaciones | `publications.qmd` | `/publications.html` |
| Software y paquetes de R | `software.qmd` (código en vivo) | `/software.html` |
| Docencia y divulgación | `teaching.qmd` (`/talks.html` redirige aquí) | `/teaching.html` |
| CV descargable | `cv.qmd` + `files/*.pdf` | `/cv.html` |
| Contacto | `contact.qmd` | `/contact.html` |

Cada página tiene el texto en español (`::: {.lang-es}`) y en inglés (`::: {.lang-en}`). El botón **EN/ES** de la barra cambia de idioma y recuerda la elección; `?lang=en` en la URL abre la versión en inglés.

## Estructura

```
_quarto.yml            configuración del sitio (barra, tema claro/oscuro, salida en docs/)
styles/                custom.scss, dark.scss, lang-head.html, lang-toggle.html
images/                perfil.jpg (foto de perfil), favicon.svg, fotos de charlas
files/                 CV en PDF (se regeneran con publicar.R)
cv/                    proyecto aparte del CV: cv-es.qmd, cv-en.qmd, cv.css
publicar.R             reconstruye el CV y el sitio
docs/                  sitio generado (no editar a mano)
_freeze/               resultados guardados del código en vivo (sí se sube)
```

## Editar contenido

- **Correo:** está en `index.qmd`, `contact.qmd`, `cv/cv-es.qmd` y `cv/cv-en.qmd` (busca `e.cuevas@ininbio.com`).
- **Foto:** reemplaza `images/perfil.jpg` (cuadrada, ~800 px).
- **Publicaciones:** `publications.qmd` y la sección «Publicaciones» de los dos CV.
- **Traducción de la barra:** diccionario `NAV` en `styles/lang-toggle.html`.

## Renderizar y publicar

```r
source("publicar.R")   # CV -> files/*.pdf, sitio -> docs/
```

```bash
git add -A
git commit -m "Sitio en Quarto"
git push origin master
```

La primera vez, en GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `master`, carpeta `/docs` → Save.**
