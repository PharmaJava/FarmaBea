---
ref: holidays
title: "Farmacia abierta domingos y festivos en Sevilla (Triana)"
permalink: /farmacia-abierta-domingos-festivos-sevilla/
breadcrumb: Abierta en festivos
description: "¿Buscas una farmacia abierta hoy domingo o festivo en Sevilla? Farmacia Mar del Plata, en Triana, abre los 365 días de 9:00 a 22:00. Sin turnos ni guardias."
kicker: Abierta los 365 días
heading: "Farmacia abierta domingos y festivos en <em>Triana, Sevilla</em>"
lead: "No hace falta buscar la farmacia de guardia: de 9:00 a 22:00 estamos abiertos todos los días del año, también domingos y festivos."
---
{%- assign p = site.pharmacy -%}

<div class="callout"><strong>Horario de {{ p.name }}</strong>
Lunes a domingo, festivos incluidos: <strong>de {{ p.opening.open }} a {{ p.opening.close }}</strong>, sin cerrar a mediodía.<br>
📍 {{ p.street }}, {{ p.postal_code }} {{ p.city }} · ☎ <a href="tel:{{ p.phone | remove: ' ' }}">{{ p.phone_display }}</a></div>

## ¿Qué farmacia está abierta hoy en Triana?

Si estás en **Triana, Los Remedios, Barrio León o el Tardón** y necesitas una farmacia un domingo o un festivo, nuestra puerta está abierta con el mismo horario de siempre. Puedes comprobar en directo si estamos abiertos ahora mismo en la [página de inicio]({{ '/#horario' | relative_url }}).

## Festivos en los que abrimos

Abrimos **todos** los festivos nacionales, autonómicos y locales de Sevilla, incluidos los próximos:

<ul>
{%- for f in site.data.festivos %}
  <li><strong>{{ f.date | date: "%d/%m/%Y" }}</strong> · {{ f.name }} · {{ p.opening.open }}–{{ p.opening.close }}</li>
{%- endfor %}
</ul>

También abrimos en **Semana Santa** y en la **Feria de Abril**, cuando más falta hacen tiritas, protector solar o algo para los pies.

## ¿Y fuera de nuestro horario?

De 22:00 a 9:00 te recomendamos consultar la **farmacia de guardia** más cercana en la web del Colegio Oficial de Farmacéuticos de Sevilla. Si la situación es urgente, llama al **112**.

## Qué puedes hacer en domingo o festivo

- Recoger tu **receta electrónica** con la tarjeta sanitaria.
- Pedir **consejo farmacéutico** ante fiebre, diarrea, alergias, picaduras o quemaduras solares.
- Tomarte la **tensión arterial** sin cita.
- Comprar **leche infantil**, pañales y productos para el bebé.
- Reservar por teléfono un producto y **recogerlo** en la farmacia.

{% include cta-visit.html %}
