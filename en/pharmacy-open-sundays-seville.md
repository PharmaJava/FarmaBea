---
ref: holidays
title: "Pharmacy open on Sundays and bank holidays in Seville (Triana)"
permalink: /en/pharmacy-open-sundays-seville/
breadcrumb: Open on holidays
description: "Looking for a pharmacy open today, Sunday or bank holiday, in Seville? Farmacia Mar del Plata in Triana is open 365 days a year from 9 am to 10 pm."
kicker: Open 365 days
heading: "Pharmacy open on Sundays and bank holidays in <em>Triana, Seville</em>"
lead: "No need to look for the duty pharmacy: from 9 am to 10 pm we are open every day of the year, Sundays and bank holidays included."
---
{%- assign p = site.pharmacy -%}

<div class="callout"><strong>{{ p.name }} opening hours</strong>
Monday to Sunday, bank holidays included: <strong>9:00 to 22:00</strong>, no lunch break.<br>
📍 {{ p.street }}, {{ p.postal_code }} {{ p.city }} · ☎ <a href="tel:{{ p.phone | remove: ' ' }}">{{ p.phone }}</a></div>

## Which pharmacy is open today in Triana?

If you are in **Triana, Los Remedios, Barrio León or El Tardón** and need a pharmacy on a Sunday or bank holiday, our doors are open with the usual hours. You can check live whether we are open right now on the [home page]({{ '/en/' | relative_url }}).

## Bank holidays we are open

We open on **all** national, regional and local holidays in Seville, including:

<ul>
{%- for f in site.data.festivos %}
  <li><strong>{{ f.date | date: "%d/%m/%Y" }}</strong> · {{ f.name_en }} · 9:00–22:00</li>
{%- endfor %}
</ul>

We are also open during **Holy Week (Semana Santa)** and the **April Fair (Feria de Abril)**, when plasters, sun cream and something for sore feet are most needed.

## Outside our hours

Between 10 pm and 9 am, check the nearest **duty pharmacy (farmacia de guardia)** on the Seville College of Pharmacists website. In an emergency, call **112**.

## Visiting Seville?

We are used to helping visitors. Bring the box of your usual medicine or the name of the active ingredient and we will find the Spanish equivalent. Some medicines that are sold over the counter in your country may need a prescription in Spain; we will explain your options.

{% include cta-visit.html %}
