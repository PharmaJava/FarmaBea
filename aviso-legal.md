---
ref: legal
title: Aviso legal
permalink: /aviso-legal/
description: Aviso legal de la web de Farmacia Mar del Plata (Sevilla).
noindex: true
sitemap: false
---
{%- assign p = site.pharmacy -%}

En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos del titular de este sitio web:

- **Titular:** {{ p.legal_name | default: "[Nombre del titular]" }}
- **NIF:** {{ p.cif | default: "[NIF]" }}
- **Establecimiento:** {{ p.name }}, {{ p.street }}, {{ p.postal_code }} {{ p.city }}
- **Teléfono:** {{ p.phone_display }}
{%- if p.email != "" %}
- **Email:** {{ p.email }}
{%- endif %}
- **Colegio profesional:** {{ p.colegio | default: "Real e Ilustre Colegio Oficial de Farmacéuticos de Sevilla" }}{% if p.colegiado != "" %}, n.º de colegiado {{ p.colegiado }}{% endif %}
- **Título profesional:** Licenciado/a o Graduado/a en Farmacia, expedido en España
- **Autorización sanitaria:** {{ p.autorizacion | default: "[n.º de autorización de la Consejería de Salud de la Junta de Andalucía]" }}

## Objeto

Esta web tiene carácter informativo sobre los servicios de la oficina de farmacia. Los contenidos del blog son divulgativos y **no sustituyen** la consulta con un profesional sanitario.

## Propiedad intelectual

Los textos, diseño, ilustraciones y código de esta web pertenecen a su titular o se usan con licencia. Las tipografías Fraunces y Hanken Grotesk se distribuyen con licencia SIL Open Font License.

## Responsabilidad

El titular no se hace responsable del uso que se haga de la información publicada ni de los contenidos de sitios externos enlazados.

## Legislación aplicable

Este aviso se rige por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales de Sevilla, salvo que la normativa de consumidores disponga otra cosa.
