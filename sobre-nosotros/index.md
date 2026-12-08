---
title: "La farmacia · Farmacia Mar del Plata en Triana"
breadcrumb: La farmacia
description: "Conoce Farmacia Mar del Plata: una farmacia de barrio entre Triana y Los Remedios (Sevilla), abierta los 365 días de 9:00 a 22:00 y valorada con un 5,0 en Google."
kicker: La farmacia
heading: "Una botica de barrio <em>con horario de ciudad</em>"
lead: "Entre Triana y Los Remedios, con la puerta abierta de 9 de la mañana a 10 de la noche. Todos los días."
---
{%- assign p = site.pharmacy -%}

<div class="facade-wrap" style="max-width:520px;margin:0 0 2.5rem">
{% include facade.html %}
</div>

## Quiénes somos

Somos la **{{ p.name }}**, en la {{ p.street }} ({{ p.postal_code }} {{ p.city }}). Un equipo de farmacéuticos y técnicos que entiende la farmacia como siempre se ha entendido en los barrios de Sevilla: un sitio cercano, donde te conocen, te escuchan y te explican las cosas con calma.

Nuestros vecinos nos valoran con un **{{ p.google_rating }} sobre 5 en Google** ({{ p.google_reviews_count }} reseñas), y es lo que más nos enorgullece.

## Por qué abrimos 13 horas, 365 días

Porque la salud no entiende de calendarios. Un domingo por la tarde con fiebre, un festivo en el que se acaba la leche del bebé o una tarde de Feria con ampollas en los pies. Por eso hemos ampliado el horario: **de lunes a domingo, de 9:00 a 22:00, festivos incluidos**, sin cerrar a mediodía.

## Cómo trabajamos

- **Consejo antes que venta.** Si algo no te hace falta, te lo diremos.
- **Seguimiento.** Te ayudamos a entender tu tratamiento y a tomarlo bien.
- **Accesibles.** Entrada accesible en silla de ruedas y atención sin prisas.
- **Un espacio para todo el mundo.** Somos una farmacia inclusiva y amigable con la comunidad LGTBIQ+.
- **Medio ambiente.** Punto SIGRE para tus medicamentos caducados.

## Zonas a las que damos servicio

Nos visitan vecinos de {{ p.nearby | join: ", " }} y de todo el entorno de la calle López de Gómara.

{% include cta-visit.html %}
