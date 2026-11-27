# publicar.R — reconstruye el CV y el sitio. Ejecutar desde la raíz del proyecto:
#   source("publicar.R")
# Requisitos (una sola vez):
#   - Quarto >= 1.4 instalado (https://quarto.org/docs/get-started/)
#   - install.packages(c("quarto", "pagedown", "remotes", "leaflet"))
#   - Paquetes que se ejecutan en vivo en software.qmd:
#     remotes::install_github(c("Erickcufe/seekerBio", "Erickcufe/hgdp",
#                               "Erickcufe/starwarssay", "ComunidadBioInfo/mxearthquakes"))
#   - Google Chrome o Chromium (pagedown lo usa para imprimir el CV a PDF)

# 1. CV académico (español e inglés): HTML con Quarto -> PDF con Chrome
quarto::quarto_render("cv")
for (idioma in c("es", "en")) {
  pagedown::chrome_print(
    input  = file.path("cv", paste0("cv-", idioma, ".html")),
    output = file.path("files", paste0("CV_Erick_Cuevas-Fernandez_", toupper(idioma), ".pdf"))
  )
}

# 2. Sitio web -> carpeta docs/
quarto::quarto_render()

# 3. Evita que GitHub Pages procese el sitio con Jekyll
file.create(file.path("docs", ".nojekyll"))

message("Listo. Revisa docs/index.html y luego haz commit y push (ver README.md).")
