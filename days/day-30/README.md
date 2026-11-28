---
title: yello
date: 2026-11-28
type: website
---

A portfolio site for **yello**, an anonymous artist working in New York. Three tabs: **net** (documentation of the yellow net installations from day 29, nets over the sidewalk that anyone can clip work onto with yellow binder clips), **graffiti** (photographs of street work), and **info**.

**Tools:** plain HTML, CSS and JS. No fonts, analytics, CDNs or embeds, the same rule as spikked: a Content-Security-Policy in the page makes the browser refuse anything from another host, and links carry no referrer. Until photos arrive, each net piece shows a drawn sketch of a net with clipped papers, generated from its id.

## Adding work

1. Put photos in `media/net/` or `media/graffiti/`.
2. Add a line for each in `site/works.js` (examples are in the comments there).

## Staying anonymous

- **Strip photo metadata first.** Phone photos carry GPS coordinates, the phone model and the exact time. Graffiti photos with GPS are evidence of where and when.
- Places: borough or "new york" only. Dates: month or year only.
- Check every frame for faces, tattoos, hands, reflections, your phone or a recognisable bag.
- This page lives in the 30 days repo, so on GitHub it sits under the account that owns that repo. For full anonymity, yello's real site should be hosted from a separate account with no link back.
