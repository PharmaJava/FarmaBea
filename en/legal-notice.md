---
ref: legal
title: Legal notice
permalink: /en/legal-notice/
description: Legal notice for the Farmacia Mar del Plata website (Seville).
noindex: true
sitemap: false
---
{%- assign p = site.pharmacy -%}

In accordance with Spanish Law 34/2002 on Information Society Services (LSSI-CE), the owner of this website is:

- **Owner:** {{ p.legal_name | default: "[Owner's name]" }}
- **Tax ID (NIF):** {{ p.cif | default: "[NIF]" }}
- **Premises:** {{ p.name }}, {{ p.street }}, {{ p.postal_code }} {{ p.city }}, Spain
- **Phone:** {{ p.phone }}
- **Professional body:** {{ p.colegio | default: "Real e Ilustre Colegio Oficial de Farmacéuticos de Sevilla" }}{% if p.colegiado != "" %}, registration no. {{ p.colegiado }}{% endif %}
- **Health authorisation:** {{ p.autorizacion | default: "[Junta de Andalucía authorisation no.]" }}

This website is for information purposes only. Blog articles are for general information and **do not replace** advice from a healthcare professional. The Spanish version of this notice prevails in case of discrepancy.
