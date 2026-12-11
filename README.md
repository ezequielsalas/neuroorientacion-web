# Sitio Web — Neuro Orientación

Sitio web estático, colorido, responsivo y optimizado para SEO de **Neuro Orientación** (Centro Terapéutico y Psicológico Infantil y Familiar, liderado por **Luz Elaine Herrera**).

## Estructura del proyecto

- `index.html`: Página principal con HTML5 semántico, meta tags Open Graph/Twitter y datos estructurados **Schema.org JSON-LD** (`MedicalBusiness`, `Person`, `OfferCatalog`, `FAQPage`).
- `css/styles.css`: Sistema de diseño basado en los colores del logotipo oficial (Cyan, Azul Royal y Magenta) complementados con tonos infantiles cálidos, divisores orgánicos y animaciones táctiles en las opciones.
- `js/config.js`: Configuración centralizada de datos de contacto (Instagram, WhatsApp, teléfono, dirección y horarios).
- `js/main.js`: Interactividad (indicador deslizante en navegación y pestañas, filtro animado de evaluaciones, modal de detalle, explorador de masaje infantil, acordeón de FAQ y generador de mensaje de solicitud de cita).
- `assets/images/`:
  - `logo-neuro-orientacion.png` — Logotipo oficial.
  - `favicon.png` — Ícono para pestaña del navegador y accesos directos móviles.
  - `hero-neuro.svg`, `terapia-infantil.svg`, `estimulacion-temprana.svg`, `masaje-infantil.svg` — Ilustraciones editoriales temporales en la paleta de la marca (fáciles de reemplazar por fotos reales del centro).
- `robots.txt`, `sitemap.xml`, `manifest.webmanifest`: Archivos técnicos de SEO y PWA.

## Cómo actualizar tus datos de contacto

Abre `js/config.js` y completa:
- `whatsappNumber`: Número internacional sin espacios ni signos (ej. `"18095551234"`). Al agregarlo, el botón del formulario enviará el mensaje directamente por WhatsApp.
- `phoneDisplay`, `email`, `address` y `schedule`.

## Cómo cambiar las imágenes por fotos reales

Solo coloca tus fotos dentro de `assets/images/` y actualiza la ruta `src` en `index.html` (por ejemplo, cambia `assets/images/hero-neuro.svg` por `assets/images/hero-neuro.jpg`). También puedes agregar una foto profesional de Luz Elaine Herrera en la sección `#perfil`.

## Vista previa local

Puedes abrir `index.html` directamente en tu navegador o iniciar un servidor local:

```bash
python3 -m http.server 8080
```

Luego visita `http://localhost:8080`.

## Checklist antes de publicar en producción

1. Actualizar el dominio real (`https://neuroorientacion.com`) en `index.html` (`canonical`, `og:url`, JSON-LD), `robots.txt` y `sitemap.xml`.
2. Confirmar los datos de contacto en `js/config.js`.
3. Validar con la profesional la vigencia de la tarifa de **Primera consulta**, los periodos de las modalidades de estimulación temprana y las condiciones de grupos mayores de 10 en masaje infantil.
