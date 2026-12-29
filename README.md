# Farmacia Mar del Plata · Web

Web de **Farmacia Mar del Plata** (Triana · Los Remedios, Sevilla), hecha con
[Jekyll](https://jekyllrb.com/) y publicada en **GitHub Pages**.

- **Web:** https://pharmajava.github.io/FarmaBea/
- **Horario:** lunes a domingo, festivos incluidos, de 9:00 a 22:00
- **Idiomas:** español (raíz `/`) e inglés (`/en/`)

El concepto: una calle de Triana ilustrada que cambia de día a noche según la hora real
de Sevilla (o la que elijas con el control deslizante), y la web entera cambia con ella.

## Cómo editar lo más habitual

| Quiero cambiar…                         | Archivo                                    |
|-----------------------------------------|--------------------------------------------|
| Nombre, dirección, teléfono, horario     | `_config.yml` → bloque `pharmacy:`         |
| Datos legales (titular, NIF, colegiado)  | `_config.yml` → campos marcados `# TODO`   |
| Servicios                               | `_data/servicios.yml`                      |
| Preguntas frecuentes                    | `_data/faq.yml` (bloques `es:` y `en:`)    |
| Textos de la portada                    | `_data/home.yml` (bloques `es:` y `en:`)   |
| Textos de menú, botones, etc.           | `_data/i18n.yml`                           |
| Festivos (añade los locales de Sevilla)  | `_data/festivos.yml`                       |
| Nota y número de reseñas de Google       | `_config.yml` → `google_rating`, `google_reviews_count` |

Al guardar en `main`, GitHub Pages vuelve a publicar la web en uno o dos minutos.

## Escribir un artículo del blog

Crea un archivo en `_posts/` con el nombre `AAAA-MM-DD-titulo-con-guiones.md`:

```markdown
---
title: "Título con la palabra clave principal"
description: "Resumen de 140–160 caracteres que aparecerá en Google."
category: Temporada      # Temporada, Piel, Mayores, Familia, Bienestar…
icon: drop               # chat, rx, pulse, grid, drop, baby, leaf, bone, paw, recycle, calendar, heart
art: a                   # a (verde), b (azul cobalto), c (almagra), d (albero)
---

Texto del artículo en Markdown. Usa `##` para los apartados (se crea un índice automático).
```

**Consejos SEO para el blog:**

- Una idea por artículo y la palabra clave en el título, en la descripción y en el primer párrafo.
- Menciona la zona con naturalidad (Triana, Los Remedios, Sevilla).
- Enlaza a otros artículos y a `/servicios/`.
- Publica con regularidad (1–2 al mes) y actualiza los artículos de temporada.
  Cuando actualices uno, añade `last_modified_at: AAAA-MM-DD`.

### Artículo en inglés

Las traducciones van en `_posts/en/` (se publican en `/en/blog/…`). Para que el botón de idioma
enlace los dos, pon en ambos el mismo `ref:` (el slug del artículo en español):

```markdown
---
title: "English title"
description: "…"
ref: botiquin-navidad-que-no-puede-faltar   # igual en la versión española
category: Seasonal            # Seasonal, Skin, Seniors, Family…
icon: drop
art: a
---
```

Las páginas en inglés están en `en/` y también se emparejan con su versión española por `ref:`.

## Fotos

Ahora la web usa ilustraciones propias (la calle de Triana, albarelos, azulejos).
Para añadir fotos **propias de la farmacia** (no copies las de Google Maps: son de quien las subió),
guárdalas en `assets/img/fotos/` en formato `.webp` o `.jpg` (máx. ~1600 px de ancho).

## SEO incluido

- Datos estructurados `Pharmacy` (JSON-LD) con dirección, coordenadas, horario (y festivos), servicios y zona de servicio.
- `FAQPage`, `BreadcrumbList` y `BlogPosting` en cada artículo.
- Títulos, descripciones, canonical, Open Graph y Twitter Cards (`jekyll-seo-tag`).
- `sitemap.xml`, `robots.txt`, feed RSS del blog (`/blog/feed.xml`).
- Metaetiquetas geográficas, web rápida (sin librerías externas y con las fuentes alojadas en la propia web) y accesible.
- Página específica *«Farmacia abierta domingos y festivos en Sevilla»*.

### Tareas fuera de la web (muy importantes para el SEO local)

1. **Google Business Profile:** pon el nuevo horario (9–22 h todos los días) y la URL de la web.
   Revisa que el horario de festivos esté marcado como abierto.
2. **Google Search Console:** añade la web, pega el código de verificación en
   `google_site_verification` (en `_config.yml`) y envía `sitemap.xml`.
3. **Bing Webmaster Tools:** igual, con `bing_site_verification`.
4. Mismo **nombre, dirección y teléfono** en todas partes (Google, Facebook, Instagram, directorios).
5. Pide reseñas a los clientes con el enlace de «escribir reseña» (ponlo en `social.google_reviews`).
6. **Dominio propio** (recomendado, p. ej. `farmaciamardelplata.es`): crea el archivo `CNAME`
   con el dominio y cambia `url` y `baseurl` en `_config.yml`. Con dominio propio también funcionará `robots.txt`.

## Portada en 3D

Al bajar por la portada, la cámara recorre la calle y pasa el día entero; después sigue la web normal. Entrar en la farmacia (mostrador y estantería 3D) es opcional: solo ocurre al pulsar "Entrar", y se sale con "Salir", Escape o el botón atrás.

- **Textos del recorrido**: `_data/home.yml` (`journey_*`, `enter_*`, `door_*` e `in_*`), en español e inglés. No hay que compilar nada.
- **Modelo 3D** (edificio, interior, cámara): `tools/3d/src/`. Tras cambiarlo: `cd tools/3d && npm install && npm run build`. Eso regenera `assets/js/farmacia3d.js`, que es lo que se publica.
- **Sin 3D**: con "reducir movimiento", ahorro de datos o sin tarjeta gráfica, se ve la escena ilustrada. Para probarlo: `?3d=no`; para forzar el 3D: `?3d=si`.
- **Versión anterior completa**: rama `copia-antes-3d`.

## Tienda online (preparada, desactivada)

- Activar: `shop.enabled: true` en `_config.yml` y quitar `noindex`/`sitemap: false` de `tienda/index.html`.
- Catálogo en `_data/catalogo.yml` (ya genera marcado `Product`/`Offer`).
- La cesta (`assets/js/shop.js`) guarda los productos en el navegador; falta conectar el pago
  (Stripe, Shopify Buy Button, Snipcart…) o migrar a una plataforma de e-commerce.
- **Requisito legal:** para vender online medicamentos sin receta hay que notificarlo a la
  Consejería de Salud de la Junta de Andalucía y mostrar el logotipo común europeo. Parafarmacia
  (cosmética, etc.) no requiere esa autorización, pero sí cumplir la normativa de comercio electrónico.

## Probar en local

```bash
bundle install
bundle exec jekyll serve
# http://localhost:4000/FarmaBea/
```

Regenerar favicons e imagen para redes sociales: `node tools/generar-imagenes.js` (requiere Playwright).

## Pendiente de completar

- [ ] Datos legales del titular en `_config.yml` (aviso legal).
- [ ] Email, WhatsApp e Instagram/Facebook si los hay.
- [ ] Festivos locales y autonómicos de Sevilla en `_data/festivos.yml`.
- [ ] Revisar la lista de servicios (`_data/servicios.yml`) con los que realmente se ofrecen.
- [ ] Fotos propias de la farmacia y del equipo.
